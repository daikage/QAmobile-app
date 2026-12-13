import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, KeyboardAvoidingView, ScrollView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { useAuth } from '../context/AuthContext';
import { getApiBaseUrl, persistApiBaseUrl } from '../api';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';

export default function LoginScreen() {
  const { login, loading } = useAuth();
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [serverUrl, setServerUrl] = useState(getApiBaseUrl());
  const [showServerConfig, setShowServerConfig] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await persistApiBaseUrl(serverUrl);
      await login(email, password);
    } catch (e) {
      setError(e.message || 'Login failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <StatusBarStyled />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.appName}>KYC & AI Media Studio</Text>
          <Text style={styles.appSubtitle}>Sign in to your account</Text>
        </View>

        <Card style={styles.card}>
          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            placeholder="you@example.com"
            autoCapitalize="none"
          />
          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••••"
          />
          {Boolean(error) && <Text style={styles.error}>{error}</Text>}
          <Button
            title="Sign in"
            disabled={submitting}
            loading={submitting}
            onPress={handleLogin}
          />
          <TouchableOpacity
            style={styles.serverToggle}
            onPress={() => setShowServerConfig((v) => !v)}
          >
            <Text style={styles.serverToggleText}>
              {showServerConfig ? 'Hide Server URL' : 'Configure Backend Server URL'}
            </Text>
          </TouchableOpacity>
          {showServerConfig && (
            <Input
              label="Backend API URL (use LAN IP on physical phone)"
              value={serverUrl}
              onChangeText={setServerUrl}
              placeholder="http://192.168.1.100:8000/api"
              autoCapitalize="none"
            />
          )}
        </Card>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account?</Text>
          <TouchableOpacity
            style={styles.link}
            onPress={() => navigation.navigate('Register')}
          >
            <Text style={styles.linkText}>Create an account</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function StatusBarStyled() {
  // Imported inline to avoid extra file; uses expo-status-bar behavior via native
  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  appName: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1a3c5a',
  },
  appSubtitle: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 8,
  },
  card: {
    marginHorizontal: 0,
    marginVertical: 0,
    padding: 24,
    backgroundColor: 'transparent',
    borderWidth: 0,
    elevation: 0,
    shadowOpacity: 0,
  },
  error: {
    color: '#ef4444',
    fontSize: 13,
    marginBottom: 12,
    textAlign: 'center',
  },
  footer: {
    marginTop: 24,
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
  },
  footerText: {
    color: '#6b7280',
    fontSize: 14,
  },
  link: {},
  linkText: {
    color: '#1a3c5a',
    fontWeight: '600',
    fontSize: 14,
  },
  serverToggle: {
    marginTop: 14,
    alignItems: 'center',
  },
  serverToggleText: {
    color: '#6b7280',
    fontSize: 13,
    textDecorationLine: 'underline',
  },
});
