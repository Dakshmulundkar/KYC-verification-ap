import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Title, Paragraph, Card, Button, List, Chip } from 'react-native-paper';
import { useTranslation } from 'react-i18next';

export default function ResultsScreen() {
  const { t } = useTranslation();
  const [mockResults] = useState({
    verification_id: 'verify_abc123',
    overall_score: 94,
    can_proceed: true,
    completed_at: new Date().toISOString(),
    checks: {
      pan_verification: { confidence: 99, status: 'completed' },
      aadhaar_verification: { confidence: 98, status: 'completed' },
      name_matching: { confidence: 87, status: 'completed' },
      face_recognition: { confidence: 94, status: 'completed' },
      liveness_detection: { confidence: 96, status: 'completed' },
      dob_consistency: { confidence: 100, status: 'completed' },
      pan_aadhaar_link: { confidence: 100, status: 'completed' },
      address_verification: { confidence: 92, status: 'completed' },
      ckyc_check: { confidence: 100, status: 'completed' },
      aml_pep_screening: { confidence: 100, status: 'completed' },
    },
  });

  const handleDownloadReport = () => {
    Alert.alert('Download Report', 'PDF report will be downloaded');
  };

  const handleContinue = () => {
    Alert.alert('Success', 'Proceeding to next step');
  };

  const checksArray = [
    { label: 'PAN Verification', confidence: mockResults.checks.pan_verification.confidence },
    { label: 'Aadhaar Verification', confidence: mockResults.checks.aadhaar_verification.confidence },
    { label: 'Name Matching', confidence: mockResults.checks.name_matching.confidence },
    { label: 'Face Recognition', confidence: mockResults.checks.face_recognition.confidence },
    { label: 'Liveness Detection', confidence: mockResults.checks.liveness_detection.confidence },
    { label: 'DOB Consistency', confidence: mockResults.checks.dob_consistency.confidence },
    { label: 'PAN-Aadhaar Link', confidence: mockResults.checks.pan_aadhaar_link.confidence },
    { label: 'Address Verification', confidence: mockResults.checks.address_verification.confidence },
    { label: 'CKYC Check', confidence: mockResults.checks.ckyc_check.confidence },
    { label: 'AML/PEP Screening', confidence: mockResults.checks.aml_pep_screening.confidence },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Title style={styles.header}>
          {mockResults.can_proceed ? '✅ Verification Complete!' : '⚠️ Verification Needs Attention'}
        </Title>

        <Card style={styles.card}>
          <Card.Content>
            <Title>Final Confidence Score: {mockResults.overall_score}%</Title>
            <View style={styles.statusContainer}>
              <Chip
                icon={mockResults.can_proceed ? 'check-circle' : 'alert-circle'}
                style={[
                  styles.statusChip,
                  { backgroundColor: mockResults.can_proceed ? '#4caf50' : '#ff9800' },
                ]}
                textStyle={{ color: 'white' }}
              >
                {mockResults.can_proceed ? 'APPROVED' : 'NEEDS REVIEW'}
              </Chip>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title>Verification Summary</Title>
            <List.Item
              title="Name"
              description="Rajesh Kumar Sharma"
              left={(props) => <List.Icon {...props} icon="account" />}
            />
            <List.Item
              title="PAN"
              description="ABCDE1234F (Active)"
              left={(props) => <List.Icon {...props} icon="card-account-details" />}
            />
            <List.Item
              title="Aadhaar"
              description="****9012 (Verified)"
              left={(props) => <List.Icon {...props} icon="shield-check" />}
            />
            <List.Item
              title="DOB"
              description="01/01/1990"
              left={(props) => <List.Icon {...props} icon="calendar" />}
            />
            <List.Item
              title="Face Match"
              description="95%"
              left={(props) => <List.Icon {...props} icon="face-recognition" />}
            />
            <List.Item
              title="Risk Score"
              description="Low"
              left={(props) => <List.Icon {...props} icon="security" />}
            />
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title>All Verification Checks</Title>
            {checksArray.map((check, index) => (
              <List.Item
                key={index}
                title={`${index + 1}. ${check.label}`}
                description={`${check.confidence}%`}
                left={(props) => (
                  <List.Icon
                    {...props}
                    icon={check.confidence >= 90 ? 'check-circle' : 'alert-circle'}
                    color={check.confidence >= 90 ? '#4caf50' : '#ff9800'}
                  />
                )}
              />
            ))}
          </Card.Content>
        </Card>

        {mockResults.can_proceed && (
          <Card style={styles.card}>
            <Card.Content>
              <Title>✅ All Checks Passed</Title>
              <Paragraph>
                • Identity verified{'\n'}
                • No fraud indicators{'\n'}
                • Compliant with RBI regulations
              </Paragraph>
            </Card.Content>
          </Card>
        )}

        <View style={styles.actionButtons}>
          <Button
            mode="outlined"
            icon="download"
            onPress={handleDownloadReport}
            style={styles.actionButton}
          >
            {t('download_report')}
          </Button>
          <Button
            mode="contained"
            icon="arrow-right"
            onPress={handleContinue}
            style={styles.actionButton}
          >
            {t('continue')}
          </Button>
        </View>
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
  statusContainer: {
    marginTop: 12,
    alignItems: 'center',
  },
  statusChip: {
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 32,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
});
