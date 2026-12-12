import React, { useCallback, useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView, ScrollView, Linking } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import Button from '../components/Button';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const navigation = useNavigation();
  const [kycSession, setKycSession] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleLogout = useCallback(async () => {
    await logout();
    navigation.replace('Login');
  }, [logout, navigation]);

  useEffect(() => {
    (async () => {
      try {
        const data = await api.kycStatus();
        setKycSession(data.session || null);
      } catch (e) {
        // non-fatal
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const statusLabel = (kycSession?.status || 'not_started')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
        </View>

        <Card style={styles.card}>
          <View style={styles.profileRow}>
            <View style={styles.avatar}>{user?.name?.charAt(0) || 'U'}</View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.name}</Text>
              <Text style={styles.profileEmail}>{user?.email}</Text>
              <Text style={styles.profileRole}>
                {user?.role === 'admin' ? 'Administrator' : 'User'}
              </Text>
            </View>
          </View>
          {user?.role === 'admin' && (
            <View style={styles.adminTag}>
              <Text style={styles.adminText}>Admin dashboard access</Text>
            </View>
          )}
        </Card>

        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>Identity Verification</Text>
          {loading ? (
            <LoadingSpinner message="Loading…" centered={false} />
          ) : kycSession ? (
            <View style={styles.kycRow}>
              <Text style={styles.kycLabel}>Status</Text>
              <Text style={[styles.kycValue, { color: kycStatusColor(kycSession.status) }]}>
                {statusLabel}
              </Text>
              {kycSession.provider_reference_id && (
                <Text style={styles.kycSub}>
                  Reference: {kycSession.provider_reference_id}
                </Text>
              )}
            </View>
          ) : (
            <Text style={styles.kycNone}>No verification session yet.</Text>
          )}
          <Button
            title={
              kycSession?.status === 'pending'
                ? 'Check status'
                : kycSession?.status === 'rejected'
                  ? 'Retry verification'
                  : 'Start verification'
            }
            variant="primary"
            onPress={() =>
              navigation.navigate(
                kycSession?.status === 'pending' || kycSession?.status === 'rejected'
                  ? 'KYCStatus'
                  : 'KYCConsent'
              )
            }
          />
        </Card>

        {user?.role === 'admin' && (
          <TouchableOpacity style={[styles.adminButton, styles.adminButtonActive]} onPress={() => Linking.openURL('http://10.0.2.2:8000/dashboard')}>
            <Text style={[styles.adminButtonText, styles.adminButtonTextActive]}>Open admin dashboard (web)</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Sign out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function kycStatusColor(status) {
  switch (status) {
    case 'approved': return '#10b981';
    case 'rejected': return '#dc2626';
    case 'needs_attention': return '#d97706';
    default: return '#6b7280';
  }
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
    padding: 18,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 10,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1a3c5a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  profileEmail: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  profileRole: {
    fontSize: 12,
    color: '#1a3c5a',
    fontWeight: '600',
    marginTop: 4,
  },
  adminTag: {
    marginTop: 8,
  },
  adminText: {
    fontSize: 12,
    color: '#0f766e',
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 10,
  },
  kycRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderColor: '#f3f4f6',
    marginTop: 8,
  },
  kycLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  kycValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  kycSub: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  kycNone: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
  },
  adminButton: {
    alignItems: 'center',
    marginVertical: 6,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  adminButtonActive: {
    backgroundColor: '#ecfdf5',
    borderColor: '#0f766e',
  },
  adminButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9ca3af',
  },
  adminButtonTextActive: {
    color: '#0f766e',
  },
  logoutButton: {
    alignItems: 'center',
    marginTop: 20,
  },
  logoutText: {
    color: '#dc2626',
    fontWeight: '600',
    fontSize: 15,
  },
});

