import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import {
  getApiBaseUrl,
  setApiBaseUrl,
  healthCheck,
  getSessions,
  VerificationResponse,
} from '../services/api';

export function SessionsScreen(): React.JSX.Element {
  const [serverUrl, setServerUrl] = useState(getApiBaseUrl());
  const [healthText, setHealthText] = useState('Not checked');
  const [sessions, setSessions] = useState<VerificationResponse['session'][]>([]);

  const checkBackend = useCallback(async () => {
    setApiBaseUrl(serverUrl);
    try {
      const h = await healthCheck();
      setHealthText(`OK (${h.service} v${h.version})`);
      const list = await getSessions();
      setSessions(list);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Connection failed';
      setHealthText(`Unreachable (${msg})`);
    }
  }, [serverUrl]);

  useEffect(() => {
    checkBackend();
  }, [checkBackend]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.title}>Laravel Backend Connection</Text>
        <Text style={styles.label}>API Base URL (10.0.2.2:8000 for Android Emulator)</Text>
        <TextInput
          style={styles.input}
          value={serverUrl}
          onChangeText={setServerUrl}
          autoCapitalize="none"
        />
        <TouchableOpacity style={styles.btn} onPress={checkBackend}>
          <Text style={styles.btnText}>Save &amp; Test Connection</Text>
        </TouchableOpacity>
        <Text style={styles.statusText}>Status: {healthText}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Recent Verification Sessions ({sessions.length})</Text>
        {sessions.length === 0 ? (
          <Text style={styles.muted}>No sessions recorded yet.</Text>
        ) : (
          sessions.map((s, idx) => (
            <View key={idx} style={styles.item}>
              <Text style={styles.itemTitle}>
                {s.verdict.toUpperCase()} · Score {s.risk_score}
              </Text>
              <Text style={styles.itemSub}>
                Device: {s.device_id} · {s.created_at}
              </Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f3f4f6' },
  content: { padding: 16, gap: 14 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  title: { fontSize: 16, fontWeight: '700', color: '#1a3c5a', marginBottom: 10 },
  label: { fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    marginBottom: 10,
  },
  btn: {
    backgroundColor: '#1a3c5a',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  statusText: { marginTop: 10, fontSize: 13, fontWeight: '600', color: '#334155' },
  muted: { fontSize: 13, color: '#64748b' },
  item: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  itemTitle: { fontSize: 13, fontWeight: '700', color: '#0f172a' },
  itemSub: { fontSize: 12, color: '#64748b', marginTop: 2 },
});
