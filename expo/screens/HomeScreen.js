import React, { useCallback } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { useAuth } from '../context/AuthContext';

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const navigation = useNavigation();

  const handleLogout = useCallback(async () => {
    await logout();
  }, [logout]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcome}>Welcome back,</Text>
        <Text style={styles.welcomeName}>{user?.name || 'User'}</Text>
      </View>

      <Text style={styles.subtitle}>
        Choose a service. Media you create is AI-generated and kept separate from identity evidence.
      </Text>

      <View style={styles.grid}>
        <TouchableOpacity
          style={[styles.featureCard, styles.featureKYC]}
          onPress={() => navigation.navigate('KYCConsent')}
        >
          <View style={styles.iconBoxKYC}>
            <Text style={styles.icon}>🆔</Text>
          </View>
          <Text style={styles.featureTitle}>Identity Verification</Text>
          <Text style={styles.featureDesc}>
            Verify your identity through the authorized KYC provider.
          </Text>
          <Text style={styles.featureArrow}>Continue →</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.featureCard, styles.featureStudio]}
          onPress={() => navigation.navigate('StudioHome')}
        >
          <View style={styles.iconBoxStudio}>
            <Text style={styles.icon}>🎬</Text>
          </View>
          <Text style={styles.featureTitle}>AI Media Studio</Text>
          <Text style={styles.featureDesc}>
            Turn an image you own into a short AI-generated video.
          </Text>
          <Text style={styles.featureArrow}>Continue →</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.galleryCard}
          onPress={() => navigation.navigate('Gallery')}
        >
          <Text style={styles.galleryTitle}>🎞️ Media Gallery</Text>
          <Text style={styles.featureArrow}>Open →</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.dividerRow}>
        <View style={styles.divider} />
        <Text style={styles.dividerText}>Account</Text>
        <View style={styles.divider} />
      </View>

      <TouchableOpacity style={styles.profileCard} onPress={() => navigation.navigate('Profile')}>
        <View style={styles.profileRow}>
          <Text style={styles.profileIcon}>👤</Text>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name}</Text>
            <Text style={styles.profileEmail}>{user?.email}</Text>
            <Text style={styles.profileRole}>{user?.role === 'admin' ? 'Administrator' : 'User'}</Text>
          </View>
          <Text style={styles.profileArrow}>→</Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Sign out</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    marginBottom: 16,
  },
  welcome: {
    fontSize: 16,
    color: '#6b7280',
  },
  welcomeName: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1a3c5a',
  },
  subtitle: {
    paddingHorizontal: 20,
    marginBottom: 20,
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 20,
  },
  grid: {
    paddingHorizontal: 20,
    gap: 14,
    marginBottom: 24,
  },
  featureCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    minHeight: 150,
    justifyContent: 'space-between',
  },
  featureKYC: {
    borderLeftWidth: 4,
    borderLeftColor: '#1a3c5a',
  },
  featureStudio: {
    borderLeftWidth: 4,
    borderLeftColor: '#0f766e',
  },
  iconBoxKYC: {
    width: 44,
    height: 44,
    backgroundColor: '#e8eef5',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  iconBoxStudio: {
    width: 44,
    height: 44,
    backgroundColor: '#e0f2f1',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  icon: {
    fontSize: 26,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 6,
  },
  featureDesc: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
    marginBottom: 14,
  },
  featureArrow: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a3c5a',
    alignSelf: 'flex-start',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 12,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#e5e7eb',
  },
  dividerText: {
    paddingHorizontal: 10,
    fontSize: 13,
    color: '#9ca3af',
    fontWeight: '600',
  },
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 20,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 16,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  profileIcon: {
    fontSize: 28,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  profileEmail: {
    fontSize: 14,
    color: '#6b7280',
  },
  profileRole: {
    fontSize: 12,
    color: '#1a3c5a',
    fontWeight: '600',
    marginTop: 2,
  },
  profileArrow: {
    fontSize: 18,
    color: '#9ca3af',
  },
  logoutButton: {
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
  },
  logoutText: {
    color: '#dc2626',
    fontWeight: '600',
    fontSize: 15,
  },
  galleryCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  galleryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
});
