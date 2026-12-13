import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, SafeAreaView, Switch } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { api } from '../api';
import Button from '../components/Button';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';

export default function KYCConsentScreen() {
  const navigation = useNavigation();
  const [consentGiven, setConsentGiven] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [session, setSession] = useState(null);
  const [error, setError] = useState(null);

  const startSession = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const data = await api.kycSession(true);
      setSession(data.session);
      navigation.navigate('KYCStatus', {
        session: data.session,
        sdkToken: data.sdk_token,
      });
    } catch (e) {
      setError(e.message || 'Unable to start verification. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Identity Verification</Text>
          <Text style={styles.subtitle}>
            Before you begin, please read and consent to the verification process.
          </Text>
        </View>

        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>What happens next</Text>
          <Text style={styles.body}>
            You will be redirected to our authorized verification provider's secure flow. The provider
            will check your identity documents and perform a liveness check. This app does not handle
            or store your identity documents.
          </Text>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Your consent</Text>
          <Text style={styles.body}>
            I confirm that the identity information I provide is accurate and belongs to me. I
            authorize the verification provider to verify my identity for the purpose of account
            verification. Generated AI media is kept separate and is never used as identity evidence.
          </Text>

          <View style={styles.consentRow}>
            <Switch
              value={consentGiven}
              onValueChange={setConsentGiven}
              trackColor={{ false: '#cccccc', true: '#1a3c5a' }}
              ios_backgroundColor="#e5e5e5"
            />
            <Text style={styles.consentText}>
              I consent to identity verification and confirm the information is mine.
            </Text>
          </View>
        </Card>

        {Boolean(error) && <Text style={styles.error}>{error}</Text>}

        {session ? (
          <View style={styles.sessionBox}>
            <Text style={styles.sessionTitle}>Session ready</Text>
            <Text style={styles.sessionSub}>
              Provider: <Text style={styles.sessionValue}>Sumsub</Text>
            </Text>
            <Text style={styles.sessionSub}>
              Status: <Text style={styles.sessionValue}>{session.status}</Text>
            </Text>
          </View>
        ) : null}

        <Button
          title="Start verification"
          disabled={!consentGiven || submitting}
          loading={submitting}
          variant="primary"
          onPress={startSession}
        />

        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back to home</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 16,
    minHeight: '100%',
  },
  header: {
    marginBottom: 10,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1a3c5a',
  },
  subtitle: {
    fontSize: 15,
    color: '#6b7280',
    marginTop: 8,
    lineHeight: 22,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 10,
  },
  body: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 22,
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 14,
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  consentText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
    lineHeight: 20,
  },
  error: {
    color: '#ef4444',
    fontSize: 13,
    marginBottom: 10,
    textAlign: 'center',
  },
  sessionBox: {
    backgroundColor: '#e8eef5',
    borderRadius: 10,
    padding: 14,
    marginTop: 10,
  },
  sessionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1a3c5a',
    marginBottom: 6,
  },
  sessionSub: {
    fontSize: 13,
    color: '#374151',
    marginBottom: 4,
  },
  sessionValue: {
    fontWeight: '700',
  },
  backButton: {
    alignItems: 'center',
    marginTop: 16,
  },
  backText: {
    color: '#1a3c5a',
    fontWeight: '600',
    fontSize: 14,
  },
});
