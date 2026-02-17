import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Button, Card, Title, Paragraph, IconButton } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import * as Speech from 'expo-speech';

interface Props {
  context: string;
  onCommand?: (command: string) => void;
  screenText?: string; // Text currently visible on screen for accessibility
}

export default function VoiceAssistant({ context, onCommand, screenText }: Props) {
  const { t, i18n } = useTranslation();
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const contextInstructions: { [key: string]: string } = {
    dashboard: 'Welcome to KYC Verification. You can say "Upload documents" to start, or "Settings" to change language.',
    document_upload: 'Place your document on a flat surface. Hold phone 6 inches above. Say "Capture photo" when ready, or "Upload PAN" to switch documents.',
    verification: 'Your documents are being verified. This will take about 2 minutes. All checks are automated.',
    results: 'Verification complete. Say "Download report" to get your verification report.',
    settings: 'You can change your language here. Say "English", "Hindi", "Telugu", or "Marathi".',
  };

  const speak = (text: string) => {
    setIsSpeaking(true);
    
    // Map language codes to Speech language codes
    const languageMap: { [key: string]: string } = {
      en: 'en-US',
      hi: 'hi-IN',
      te: 'te-IN',
      mr: 'mr-IN',
    };

    Speech.speak(text, {
      language: languageMap[i18n.language] || 'en-US',
      onDone: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const handleVoiceGuidance = () => {
    const instruction = contextInstructions[context] || 'How can I help you?';
    speak(instruction);
  };

  const handleVoiceCommand = () => {
    // Mock voice command recognition
    setIsListening(true);
    
    // Simulate voice recognition
    setTimeout(() => {
      setIsListening(false);
      
      // Mock recognized commands
      const mockCommands = [
        'Upload PAN',
        'Take selfie',
        'Check quality',
        'What\'s next',
      ];
      
      const randomCommand = mockCommands[Math.floor(Math.random() * mockCommands.length)];
      Alert.alert('Voice Command Recognized', randomCommand);
      
      if (onCommand) {
        onCommand(randomCommand.toLowerCase());
      }
    }, 2000);
  };

  const stopSpeaking = () => {
    Speech.stop();
    setIsSpeaking(false);
  };

  const readScreenText = () => {
    if (screenText) {
      speak(screenText);
    } else {
      speak('No text available to read');
    }
  };

  return (
    <Card style={styles.container}>
      <Card.Content>
        <View style={styles.header}>
          <IconButton icon="microphone" size={32} />
          <Title>Voice Assistant</Title>
        </View>

        <Paragraph style={styles.instruction}>
          {contextInstructions[context] || 'How can I help you?'}
        </Paragraph>

        <View style={styles.buttonContainer}>
          <Button
            mode="contained"
            icon="volume-high"
            onPress={handleVoiceGuidance}
            disabled={isSpeaking}
            style={styles.button}
            accessibilityLabel="Hear instructions"
            accessibilityHint="Reads out the current screen instructions"
          >
            {isSpeaking ? 'Speaking...' : 'Hear Instructions'}
          </Button>

          {isSpeaking && (
            <Button
              mode="outlined"
              icon="stop"
              onPress={stopSpeaking}
              style={styles.button}
              accessibilityLabel="Stop speaking"
              accessibilityHint="Stops the voice assistant from speaking"
            >
              Stop
            </Button>
          )}

          <Button
            mode="contained"
            icon="microphone"
            onPress={handleVoiceCommand}
            disabled={isListening}
            style={styles.button}
            accessibilityLabel="Voice command"
            accessibilityHint="Tap and speak a command like Upload PAN or Take selfie"
          >
            {isListening ? 'Listening...' : 'Tap & Speak'}
          </Button>

          <Button
            mode="outlined"
            icon="text-to-speech"
            onPress={readScreenText}
            disabled={isSpeaking || !screenText}
            style={styles.button}
            accessibilityLabel="Read screen content"
            accessibilityHint="Reads all text currently visible on the screen"
          >
            Read Screen
          </Button>
        </View>

        <Paragraph style={styles.commands}>
          You can say:{'\n'}
          • "Upload PAN"{'\n'}
          • "Take selfie"{'\n'}
          • "Check quality"{'\n'}
          • "What's next?"
        </Paragraph>

        <Paragraph style={styles.language}>
          Language: {t('language')} ({i18n.language.toUpperCase()})
        </Paragraph>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    margin: 16,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  instruction: {
    fontSize: 16,
    marginBottom: 16,
    fontStyle: 'italic',
  },
  buttonContainer: {
    marginVertical: 12,
  },
  button: {
    marginVertical: 6,
  },
  commands: {
    marginTop: 16,
    fontSize: 14,
    color: '#666',
  },
  language: {
    marginTop: 12,
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
});
