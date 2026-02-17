import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Button, Title, Card } from 'react-native-paper';

interface Props {
  onLanguageSelected: (language: string) => void;
}

export default function LanguageSelectionScreen({ onLanguageSelected }: Props) {
  const languages = [
    { code: 'en', name: 'English', nativeName: 'English' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिंदी' },
    { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
    { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
  ];

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.title}>Select Language / भाषा चुनें</Title>
          {languages.map((lang) => (
            <Button
              key={lang.code}
              mode="contained"
              style={styles.button}
              onPress={() => onLanguageSelected(lang.code)}
            >
              {lang.nativeName}
            </Button>
          ))}
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  card: {
    width: '100%',
    maxWidth: 400,
    padding: 20,
  },
  title: {
    textAlign: 'center',
    marginBottom: 30,
    fontSize: 24,
  },
  button: {
    marginVertical: 8,
    paddingVertical: 8,
  },
});
