import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Title, Paragraph, Card, ProgressBar, List, Button } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import * as Speech from 'expo-speech';
import axios from 'axios';

const BACKEND_URL = 'http://localhost:3000';

export default function VerificationProgressScreen() {
  const { t, i18n } = useTranslation();
  const [verificationId, setVerificationId] = useState<string | null>(null);
  const [verificationData, setVerificationData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Auto-voice screen text when entering
    speakScreenText();
  }, []);

  useEffect(() => {
    if (verificationId) {
      const interval = setInterval(pollVerificationStatus, 2000);
      return () => clearInterval(interval);
    }
  }, [verificationId]);

  useEffect(() => {
    // Voice updates when verification data changes
    if (verificationData) {
      speakScreenText();
    }
  }, [verificationData]);

  const speakScreenText = () => {
    const languageMap: { [key: string]: string } = {
      en: 'en-US',
      hi: 'hi-IN',
      te: 'te-IN',
      mr: 'mr-IN',
    };
    
    let text = 'Verification Progress Screen. ';
    
    if (!verificationId) {
      text += 'Press start verification button to begin AI verification of your documents.';
    } else if (!verificationData) {
      text += 'Loading verification data. Please wait.';
    } else {
      const checks = verificationData.checks || {};
      const checksArray = [
        checks.pan_verification, checks.aadhaar_verification, checks.name_matching,
        checks.face_recognition, checks.liveness_detection, checks.dob_consistency,
        checks.pan_aadhaar_link, checks.address_verification, checks.ckyc_check,
        checks.aml_pep_screening
      ];
      const completedChecks = checksArray.filter(c => c?.status === 'completed').length;
      
      text += `Overall confidence: ${verificationData.overall_score} percent. `;
      text += `${completedChecks} of 10 checks complete. `;
      
      if (verificationData.status === 'completed') {
        text += verificationData.can_proceed 
          ? 'All checks passed. Identity verified successfully.' 
          : 'Some checks need attention. Please review the details.';
      }
    }
    
    Speech.speak(text, {
      language: languageMap[i18n.language] || 'en-US',
    });
  };

  const startVerification = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${BACKEND_URL}/api/verification/start`, {
        user_id: 'user_123',
      });
      setVerificationId(response.data.verification_id);
    } catch (error) {
      console.error('Start verification error:', error);
    } finally {
      setLoading(false);
    }
  };

  const pollVerificationStatus = async () => {
    if (!verificationId) return;

    try {
      const response = await axios.get(`${BACKEND_URL}/api/verification/status`, {
        params: { verification_id: verificationId },
      });
      setVerificationData(response.data);
    } catch (error) {
      console.error('Poll status error:', error);
    }
  };

  const getCheckIcon = (confidence: number) => {
    if (confidence >= 90) return 'check-circle';
    if (confidence >= 70) return 'alert-circle';
    return 'close-circle';
  };

  const getCheckColor = (confidence: number) => {
    if (confidence >= 90) return '#4caf50';
    if (confidence >= 70) return '#ff9800';
    return '#f44336';
  };

  if (!verificationId) {
    return (
      <View style={styles.container}>
        <Card style={styles.card}>
          <Card.Content>
            <Title>{t('verification')}</Title>
            <Paragraph>Start AI verification of your uploaded documents</Paragraph>
            <Button
              mode="contained"
              onPress={startVerification}
              loading={loading}
              style={styles.button}
            >
              Start Verification
            </Button>
          </Card.Content>
        </Card>
      </View>
    );
  }

  if (!verificationData) {
    return (
      <View style={styles.container}>
        <Card style={styles.card}>
          <Card.Content>
            <Title>Loading verification...</Title>
            <ProgressBar indeterminate style={styles.progressBar} />
          </Card.Content>
        </Card>
      </View>
    );
  }

  const checks = verificationData.checks || {};
  const checksArray = [
    { key: 'pan_verification', label: 'PAN Verification (NSDL API)', data: checks.pan_verification },
    { key: 'aadhaar_verification', label: 'Aadhaar Verification (UIDAI API)', data: checks.aadhaar_verification },
    { key: 'name_matching', label: 'Name Matching (AI)', data: checks.name_matching },
    { key: 'face_recognition', label: 'Face Recognition (AI)', data: checks.face_recognition },
    { key: 'liveness_detection', label: 'Liveness Detection (AI)', data: checks.liveness_detection },
    { key: 'dob_consistency', label: 'DOB Consistency Check', data: checks.dob_consistency },
    { key: 'pan_aadhaar_link', label: 'PAN-Aadhaar Link (NSDL)', data: checks.pan_aadhaar_link },
    { key: 'address_verification', label: 'Address Normalization (AI)', data: checks.address_verification },
    { key: 'ckyc_check', label: 'CKYC Registry Check', data: checks.ckyc_check },
    { key: 'aml_pep_screening', label: 'AML/PEP Screening', data: checks.aml_pep_screening },
  ];

  const completedChecks = checksArray.filter(c => c.data?.status === 'completed').length;
  const progress = completedChecks / checksArray.length;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Title style={styles.header}>
          {verificationData.status === 'completed' ? '✅ Verification Complete!' : '🔍 AI Verification in Progress...'}
        </Title>

        <Card style={styles.card}>
          <Card.Content>
            <Title>Overall Confidence: {verificationData.overall_score}%</Title>
            <ProgressBar progress={progress} style={styles.progressBar} />
            <Paragraph style={styles.progressText}>
              {completedChecks}/{checksArray.length} Checks Complete
            </Paragraph>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title>Verification Checks</Title>
            {checksArray.map((check, index) => (
              <List.Item
                key={check.key}
                title={`${index + 1}. ${check.label}`}
                description={check.data ? `${check.data.confidence}%` : 'Pending...'}
                left={(props) => (
                  <List.Icon
                    {...props}
                    icon={check.data ? getCheckIcon(check.data.confidence) : 'clock-outline'}
                    color={check.data ? getCheckColor(check.data.confidence) : '#999'}
                  />
                )}
              />
            ))}
          </Card.Content>
        </Card>

        {verificationData.status === 'completed' && (
          <Card style={styles.card}>
            <Card.Content>
              <Title>
                {verificationData.can_proceed ? '✅ All Checks Passed' : '⚠️ Needs Attention'}
              </Title>
              <Paragraph>
                {verificationData.can_proceed
                  ? 'Identity verified successfully. You can proceed with your application.'
                  : 'Some checks need review. Please check the details above.'}
              </Paragraph>
              <Button mode="contained" style={styles.button}>
                View Detailed Report
              </Button>
            </Card.Content>
          </Card>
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
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  card: {
    marginBottom: 16,
    elevation: 4,
  },
  progressBar: {
    marginTop: 12,
    height: 8,
  },
  progressText: {
    marginTop: 8,
    textAlign: 'center',
  },
  button: {
    marginTop: 16,
  },
});
