import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Provider as PaperProvider } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import './src/i18n/config';

import DocumentUploadScreen from './src/screens/DocumentUploadScreen';
import VerificationProgressScreen from './src/screens/VerificationProgressScreen';
import ResultsScreen from './src/screens/ResultsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import LanguageSelectionScreen from './src/screens/LanguageSelectionScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  const { t, i18n } = useTranslation();
  const [showLanguageSelection, setShowLanguageSelection] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkFirstLaunch();
  }, []);

  const checkFirstLaunch = async () => {
    try {
      const hasLaunched = await AsyncStorage.getItem('hasLaunched');
      const savedLanguage = await AsyncStorage.getItem('language');
      
      if (!hasLaunched) {
        setShowLanguageSelection(true);
      } else if (savedLanguage) {
        i18n.changeLanguage(savedLanguage);
      }
    } catch (error) {
      console.error('Error checking first launch:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLanguageSelected = async (language: string) => {
    await AsyncStorage.setItem('hasLaunched', 'true');
    await AsyncStorage.setItem('language', language);
    i18n.changeLanguage(language);
    setShowLanguageSelection(false);
  };

  if (isLoading) {
    return null;
  }

  if (showLanguageSelection) {
    return (
      <PaperProvider>
        <LanguageSelectionScreen onLanguageSelected={handleLanguageSelected} />
      </PaperProvider>
    );
  }

  return (
    <PaperProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={{
            headerShown: true,
            tabBarActiveTintColor: '#6200ee',
            tabBarInactiveTintColor: '#666',
          }}
        >
          <Tab.Screen
            name="DocumentUpload"
            component={DocumentUploadScreen}
            options={{ title: t('document_upload') }}
          />
          <Tab.Screen
            name="Verification"
            component={VerificationProgressScreen}
            options={{ title: t('verification') }}
          />
          <Tab.Screen
            name="Results"
            component={ResultsScreen}
            options={{ title: t('results') }}
          />
          <Tab.Screen
            name="Settings"
            component={SettingsScreen}
            options={{ title: t('settings') }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}
