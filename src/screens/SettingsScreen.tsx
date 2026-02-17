import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { List, RadioButton, Title, Divider } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const [selectedLanguage, setSelectedLanguage] = useState(i18n.language);

  const languages = [
    { code: 'en', name: t('english') },
    { code: 'hi', name: t('hindi') },
    { code: 'te', name: t('telugu') },
    { code: 'mr', name: t('marathi') },
  ];

  const handleLanguageChange = async (languageCode: string) => {
    setSelectedLanguage(languageCode);
    await AsyncStorage.setItem('language', languageCode);
    i18n.changeLanguage(languageCode);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Title style={styles.sectionTitle}>{t('language')}</Title>
        <Divider />
        
        <RadioButton.Group
          onValueChange={handleLanguageChange}
          value={selectedLanguage}
        >
          {languages.map((lang) => (
            <List.Item
              key={lang.code}
              title={lang.name}
              left={() => (
                <RadioButton value={lang.code} />
              )}
              onPress={() => handleLanguageChange(lang.code)}
            />
          ))}
        </RadioButton.Group>

        <Divider style={styles.divider} />

        <Title style={styles.sectionTitle}>{t('voice_assistant')}</Title>
        <List.Item
          title={t('voice_assistant')}
          description="Enable voice guidance"
          left={(props) => <List.Icon {...props} icon="microphone" />}
        />

        <Divider style={styles.divider} />

        <Title style={styles.sectionTitle}>{t('offline_mode')}</Title>
        <List.Item
          title={t('offline_mode')}
          description="Capture documents offline"
          left={(props) => <List.Icon {...props} icon="cloud-off-outline" />}
        />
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
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginVertical: 12,
  },
  divider: {
    marginVertical: 16,
  },
});
