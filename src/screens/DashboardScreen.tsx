import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Title, Paragraph, Button } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { RootTabParamList } from '../types/navigation';

type NavigationProp = BottomTabNavigationProp<RootTabParamList>;

export default function DashboardScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Title style={styles.header}>{t('app_name')}</Title>
        
        <Card style={styles.card}>
          <Card.Content>
            <Title>{t('document_upload')}</Title>
            <Paragraph>Upload your identity documents for KYC verification</Paragraph>
            <Button
              mode="contained"
              style={styles.button}
              onPress={() => navigation.navigate('DocumentUpload')}
            >
              {t('upload_documents')}
            </Button>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title>{t('verification')}</Title>
            <Paragraph>Track your verification progress in real-time</Paragraph>
            <Button
              mode="outlined"
              style={styles.button}
              onPress={() => navigation.navigate('Verification')}
            >
              {t('verification')}
            </Button>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title>{t('results')}</Title>
            <Paragraph>View your verification results and download report</Paragraph>
            <Button
              mode="outlined"
              style={styles.button}
              onPress={() => navigation.navigate('Results')}
            >
              {t('results')}
            </Button>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title>{t('settings')}</Title>
            <Paragraph>Configure language and app preferences</Paragraph>
            <Button
              mode="outlined"
              style={styles.button}
              onPress={() => navigation.navigate('Settings')}
            >
              {t('settings')}
            </Button>
          </Card.Content>
        </Card>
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
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  card: {
    marginBottom: 16,
    elevation: 4,
  },
  button: {
    marginTop: 12,
  },
});
