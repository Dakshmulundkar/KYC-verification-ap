import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Image, Alert } from 'react-native';
import { Button, Card, Title, Paragraph, ProgressBar, Chip, Text, IconButton } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { Camera } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as Speech from 'expo-speech';
import axios from 'axios';
import VoiceAssistant from '../components/VoiceAssistant';

const BACKEND_URL = 'http://localhost:3000';

interface DocumentType {
  type: string;
  label: string;
  required: boolean;
}

export default function DocumentUploadScreen() {
  const { t, i18n } = useTranslation();
  const [selectedTab, setSelectedTab] = useState('passport');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [qualityResult, setQualityResult] = useState<any>(null);
  const [ocrResult, setOcrResult] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [documents, setDocuments] = useState<DocumentType[]>([
    { type: 'passport', label: t('passport'), required: true },
    { type: 'driving_license', label: t('driving_license'), required: true },
    { type: 'voter_id', label: t('voter_id'), required: true },
    { type: 'aadhaar_card', label: t('aadhaar_card'), required: true },
    { type: 'pan_card', label: t('pan_card'), required: true },
  ]);
  const [completedDocs, setCompletedDocs] = useState<string[]>([]);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [showVoiceAssistant, setShowVoiceAssistant] = useState(false);

  // Generate screen text for accessibility
  const getScreenText = () => {
    const currentDoc = documents.find(d => d.type === selectedTab);
    let text = `Document Upload Screen. Currently selected: ${currentDoc?.label || 'Unknown'}. `;
    
    if (capturedImage && qualityResult) {
      text += `Document captured. Quality score: ${qualityResult.quality_score} percent. `;
      if (qualityResult.issues.length > 0) {
        text += `Issues found: ${qualityResult.issues.join(', ')}. `;
      }
      if (qualityResult.can_proceed) {
        text += 'Quality is acceptable. ';
      }
      if (ocrResult && Object.keys(ocrResult).length > 0) {
        text += 'Data extracted: ';
        Object.entries(ocrResult).forEach(([key, value]) => {
          text += `${key}: ${value}. `;
        });
      }
    } else {
      text += `Progress: ${completedDocs.length} of ${requiredDocs.length} required documents completed. `;
      if (allRequiredComplete) {
        text += 'All required documents uploaded. ';
      }
    }
    
    return text;
  };

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
    
    // Fetch dynamic document requirements
    fetchDocumentRequirements();
    
    // Auto-voice screen text when entering
    speakScreenText();
  }, []);

  // Auto-voice when screen content changes
  useEffect(() => {
    speakScreenText();
  }, [selectedTab, qualityResult, ocrResult, completedDocs]);

  const speakScreenText = () => {
    const text = getScreenText();
    const languageMap: { [key: string]: string } = {
      en: 'en-US',
      hi: 'hi-IN',
      te: 'te-IN',
      mr: 'mr-IN',
    };
    
    Speech.speak(text, {
      language: languageMap[i18n.language] || 'en-US',
    });
  };

  const fetchDocumentRequirements = async () => {
    try {
      const response = await axios.post(`${BACKEND_URL}/api/documents/requirements`, {
        bank_id: 'hdfc',
        account_type: 'savings',
      });
      
      if (response.data.documents) {
        setDocuments(response.data.documents.map((doc: any) => ({
          type: doc.type,
          label: doc.label,
          required: doc.required,
        })));
      }
    } catch (error) {
      console.error('Fetch requirements error:', error);
    }
  };

  const handleVoiceCommand = (command: string) => {
    if (command.includes('upload pan') || command.includes('pan card')) {
      setSelectedTab('pan_card');
    } else if (command.includes('passport')) {
      setSelectedTab('passport');
    } else if (command.includes('driving') || command.includes('license')) {
      setSelectedTab('driving_license');
    } else if (command.includes('voter')) {
      setSelectedTab('voter_id');
    } else if (command.includes('aadhaar')) {
      setSelectedTab('aadhaar_card');
    } else if (command.includes('take selfie') || command.includes('selfie')) {
      handleCapturePhoto();
    } else if (command.includes('check quality')) {
      if (qualityResult) {
        Alert.alert('Quality Score', `Your document quality is ${qualityResult.quality_score}%`);
      }
    } else if (command.includes('what') && command.includes('next')) {
      const nextDoc = documents.find(d => !completedDocs.includes(d.type));
      if (nextDoc) {
        Alert.alert('Next Document', `Please upload ${nextDoc.label}`);
      } else {
        Alert.alert('Complete', 'All documents uploaded!');
      }
    }
  };

  const handleCapturePhoto = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        setCapturedImage(imageUri);
        await uploadDocument(imageUri, result.assets[0].base64!);
      }
    } catch (error) {
      console.error('Camera error:', error);
      Alert.alert('Error', 'Failed to capture photo');
    }
  };

  const handleUploadFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        setCapturedImage(imageUri);
        await uploadDocument(imageUri, result.assets[0].base64!);
      }
    } catch (error) {
      console.error('Gallery error:', error);
      Alert.alert('Error', 'Failed to upload from gallery');
    }
  };

  const uploadDocument = async (imageUri: string, base64: string) => {
    setUploading(true);
    setAnalyzing(true);
    
    try {
      // Immediately start AI analysis
      const response = await axios.post(`${BACKEND_URL}/api/documents/upload`, {
        user_id: 'user_123',
        document_type: selectedTab,
        image: `data:image/jpeg;base64,${base64}`,
        captured_at: new Date().toISOString(),
      });

      setQualityResult(response.data);
      setOcrResult(response.data.extracted_data);
      
      // Voice the results in selected language
      const languageMap: { [key: string]: string } = {
        en: 'en-US',
        hi: 'hi-IN',
        te: 'te-IN',
        mr: 'mr-IN',
      };
      
      let resultText = `Analysis complete. Quality score: ${response.data.quality_score} percent. `;
      if (response.data.can_proceed) {
        resultText += 'Quality is acceptable. ';
        setCompletedDocs([...completedDocs, selectedTab]);
        Alert.alert('Success', 'Document uploaded successfully!');
      } else {
        resultText += `Issues found: ${response.data.issues.join(', ')}. `;
        Alert.alert('Quality Issue', response.data.issues.join('\n'));
      }
      
      Speech.speak(resultText, {
        language: languageMap[i18n.language] || 'en-US',
      });
      
    } catch (error: any) {
      console.error('Upload error:', error);
      Alert.alert('Error', 'Failed to upload document');
      Speech.speak('Upload failed. Please try again.', {
        language: languageMap[i18n.language] || 'en-US',
      });
    } finally {
      setUploading(false);
      setAnalyzing(false);
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setQualityResult(null);
    setOcrResult(null);
  };

  const handleAccept = () => {
    setCapturedImage(null);
    setQualityResult(null);
    setOcrResult(null);
    // Move to next document
    const currentIndex = documents.findIndex(d => d.type === selectedTab);
    if (currentIndex < documents.length - 1) {
      setSelectedTab(documents[currentIndex + 1].type);
    }
  };

  const progress = completedDocs.length / documents.filter(d => d.required).length;
  const requiredDocs = documents.filter(d => d.required);
  const allRequiredComplete = requiredDocs.every(d => completedDocs.includes(d.type));

  if (hasPermission === null) {
    return <View style={styles.container}><Text>Requesting camera permission...</Text></View>;
  }

  if (hasPermission === false) {
    return <View style={styles.container}><Text>No access to camera</Text></View>;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Title style={styles.header}>{t('upload_documents')}</Title>
          <IconButton
            icon="microphone"
            size={28}
            onPress={() => setShowVoiceAssistant(!showVoiceAssistant)}
            accessibilityLabel="Toggle voice assistant"
            accessibilityHint="Activates voice guidance and commands"
          />
        </View>

        {showVoiceAssistant && (
          <VoiceAssistant 
            context="document_upload" 
            onCommand={handleVoiceCommand}
            screenText={getScreenText()}
          />
        )}

        {/* Document Type Tabs - Vertical */}
        <View style={styles.verticalTabContainer}>
          {documents.map((doc) => (
            <Chip
              key={doc.type}
              selected={selectedTab === doc.type}
              onPress={() => setSelectedTab(doc.type)}
              style={styles.verticalTab}
              icon={completedDocs.includes(doc.type) ? 'check' : undefined}
            >
              {doc.label} {doc.required && '*'}
            </Chip>
          ))}
        </View>

        {/* Progress Tracker */}
        <Card style={styles.card}>
          <Card.Content>
            <Text>{t('documents_completed')}: {completedDocs.length}/{requiredDocs.length} required</Text>
            <ProgressBar progress={progress} style={styles.progressBar} />
            {allRequiredComplete && (
              <Text style={styles.success}>✅ All required documents uploaded!</Text>
            )}
          </Card.Content>
        </Card>

        {/* Camera/Upload Section */}
        {!capturedImage ? (
          <Card style={styles.card}>
            <Card.Content>
              <Title>Capture {documents.find(d => d.type === selectedTab)?.label}</Title>
              <Paragraph>Place document within the frame</Paragraph>
              <Button
                mode="contained"
                icon="camera"
                onPress={handleCapturePhoto}
                style={styles.button}
                loading={uploading || analyzing}
                disabled={uploading || analyzing}
                accessibilityLabel="Capture photo"
                accessibilityHint="Opens camera to take a photo of your document"
              >
                {uploading ? 'Uploading...' : analyzing ? 'Analyzing...' : t('capture_photo')}
              </Button>
              <Button
                mode="outlined"
                icon="image"
                onPress={handleUploadFromGallery}
                style={styles.button}
                accessibilityLabel="Upload from gallery"
                accessibilityHint="Opens photo gallery to select an existing image"
              >
                {t('upload_from_gallery')}
              </Button>
            </Card.Content>
          </Card>
        ) : (
          <>
            {/* Image Preview */}
            <Card style={styles.card}>
              <Card.Content>
                <Title>Document Preview</Title>
                <Image source={{ uri: capturedImage }} style={styles.image} />
              </Card.Content>
            </Card>

            {/* Quality Check Results */}
            {qualityResult && (
              <Card style={styles.card}>
                <Card.Content>
                  <Title>{t('quality_check')}</Title>
                  <Text>Overall Score: {qualityResult.quality_score}%</Text>
                  {qualityResult.issues.map((issue: string, index: number) => (
                    <Text key={index} style={styles.issue}>⚠️ {issue}</Text>
                  ))}
                  {qualityResult.can_proceed && (
                    <Text style={styles.success}>✅ Quality acceptable</Text>
                  )}
                </Card.Content>
              </Card>
            )}

            {/* OCR Results */}
            {ocrResult && Object.keys(ocrResult).length > 0 && (
              <Card style={styles.card}>
                <Card.Content>
                  <Title>Extracted Data</Title>
                  {Object.entries(ocrResult).map(([key, value]) => (
                    <Text key={key}>{key}: {String(value)}</Text>
                  ))}
                </Card.Content>
              </Card>
            )}

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              <Button 
                mode="outlined" 
                onPress={handleRetake} 
                style={styles.actionButton}
                accessibilityLabel="Retake photo"
                accessibilityHint="Discards current photo and allows you to take a new one"
              >
                {t('retake_photo')}
              </Button>
              <Button
                mode="contained"
                onPress={handleAccept}
                style={styles.actionButton}
                disabled={!qualityResult?.can_proceed}
                accessibilityLabel="Accept and continue"
                accessibilityHint={qualityResult?.can_proceed ? "Accepts this document and moves to next" : "Cannot proceed due to quality issues"}
              >
                {t('accept_continue')}
              </Button>
            </View>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  tabContainer: {
    marginBottom: 16,
  },
  tab: {
    marginRight: 8,
  },
  verticalTabContainer: {
    marginBottom: 16,
  },
  verticalTab: {
    marginBottom: 8,
    width: '100%',
  },
  card: {
    marginBottom: 16,
    elevation: 4,
  },
  progressBar: {
    marginTop: 8,
    height: 8,
  },
  button: {
    marginTop: 12,
  },
  image: {
    width: '100%',
    height: 300,
    resizeMode: 'contain',
    marginTop: 12,
  },
  issue: {
    color: '#ff9800',
    marginTop: 4,
  },
  success: {
    color: '#4caf50',
    marginTop: 8,
    fontWeight: 'bold',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
});
