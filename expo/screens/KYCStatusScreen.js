import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';

import { api } from '../api';
import Button from '../components/Button';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';

const STATUS_LABELS = {
  pending: 'Pending',
  approved: 'Approved',
  needs_attention: 'Needs attention',
  rejected: 'Rejected',
};
const STATUS_COLORS = {
  pending: '#d97706',
  approved: '#10b981',
  needs_attention: '#d97706',
  rejected: '#dc2626',
};

export default function KYCStatusScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const [session, setSession] = useState(route.params?.session || null);
  const sdkToken = route.params?.sdkToken || null;
  const [polling, setPolling] = useState(false);
  const [error, setError] = useState(null);

  const statusLabel = session?.status ? STATUS_LABELS[session.status] : 'Pending';
  const statusColor = session?.status ? STATUS_COLORS[session.status] : '#d97706';

  const fetchStatus = useCallback(async () => {
    try {
      const data = await api.kycStatus();
      if (data.session) {
        setSession(data.session);
      }
    } catch (e) {
      setError(e.message || 'Unable to load status.');
    } finally {
      setPolling(false);
    }
  }, []);

  useEffect(() => {
    let interval;
    if (session && session.status === 'pending') {
      setPolling(true);
      interval = setInterval(fetchStatus, 5000);
    }
    return () => clearInterval(interval);
  }, [session, fetchStatus]);

  const handlePrimaryAction = () => {
    if (session?.status === 'pending') {
      setPolling(true);
      fetchStatus();
      return;
    }
    if (session?.status === 'rejected' || session?.status === 'needs_attention') {
      navigation.navigate('KYCConsent');
      return;
    }
    navigation.replace('Home');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Verification Status</Text>
        </View>

        <Card style={styles.card}>
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
          </View>
          {session && (
            <>
              <Text style={styles.subLabel}>
                {session.provider_reference_id ? 'Reference: ' : 'Applicant: '}
                {session.provider_reference_id || session.applicant_id || '—'}
              </Text>
              {sdkToken && (
                <Text style={styles.subLabel}>
                  SDK token issued: ready for official Sumsub Mobile SDK launch
                </Text>
              )}
              {session.reviewed_at && (
                <Text style={styles.subLabel}>
                  Reviewed: {new Date(session.reviewed_at).toLocaleString()}
                </Text>
              )}
            </>
          )}
          {Boolean(polling) && <LoadingSpinner message="Checking status…" centered={false} />}
          {Boolean(error) && <Text style={styles.error}>{error}</Text>}
        </Card>

        {session?.status === 'approved' && (
          <View style={styles.successBox}>
            <Text style={styles.successTitle}>✓ Verification approved</Text>
            <Text style={styles.successBody}>
              Your identity has been verified. You can now use all features of the app.
            </Text>
          </View>
        )}

        {session?.status === 'rejected' && (
          <View style={styles.errorBox}>
            <Text style={styles.errorTitle}>Verification was not approved</Text>
            <Text style={styles.errorBody}>
              You may retry or contact support if you believe this is an error.
            </Text>
          </View>
        )}

        <Button
          title={
            session?.status === 'pending'
              ? 'Refresh status'
              : session?.status === 'rejected' || session?.status === 'needs_attention'
                ? 'Retry verification'
                : 'Back to home'
          }
          variant="primary"
          onPress={handlePrimaryAction}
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
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 20,
    fontWeight: '800',
  },
  subLabel: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 4,
  },
  error: {
    color: '#ef4444',
    fontSize: 13,
    marginBottom: 10,
    textAlign: 'center',
  },
  successBox: {
    backgroundColor: '#ecfdf5',
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    marginTop: 10,
  },
  successTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#10b981',
    marginBottom: 6,
  },
  successBody: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 20,
  },
  errorBox: {
    backgroundColor: '#fef2f2',
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: '#fecaca',
    marginTop: 10,
  },
  errorTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#dc2626',
    marginBottom: 6,
  },
  errorBody: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 20,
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
