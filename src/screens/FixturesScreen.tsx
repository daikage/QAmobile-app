import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {
  generateQaFixture,
  listQaFixtures,
  FixtureItem,
} from '../services/api';

type FixtureType = 'id_card' | 'drivers_license' | 'passport_id' | 'document' | 'verification';

const TEMPLATE_OPTIONS: { key: FixtureType; label: string }[] = [
  { key: 'id_card', label: 'QA ID Card' },
  { key: 'drivers_license', label: 'QA Driver License' },
  { key: 'passport_id', label: 'QA Passport ID' },
  { key: 'document', label: 'QA Document' },
  { key: 'verification', label: 'QA Card' },
];

export function FixturesScreen(): React.JSX.Element {
  const [type, setType] = useState<FixtureType>('id_card');
  const [fixtureId, setFixtureId] = useState('QA-MOB-000123');
  const [name, setName] = useState('QA Mobile Tester');
  const [detail, setDetail] = useState('QA Sandbox Division');
  const [lastNote, setLastNote] = useState<string | null>(null);
  const [fixtures, setFixtures] = useState<FixtureItem[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const items = await listQaFixtures();
      setFixtures(items);
    } catch {
      // Backend might not be running yet
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await generateQaFixture({
        id: fixtureId,
        name,
        type,
        detail,
        format: 'svg',
      });
      setLastNote(`Generated ${res.filename} (${res.note})`);
      refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate fixture';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.banner}>
        <Text style={styles.bannerText}>
          QA TEST CARD — NOT A VALID DOCUMENT · Generic Non-Country Sandbox Fixtures Only
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Generate Synthetic QA Fixture</Text>
        <View style={styles.chipsRow}>
          {TEMPLATE_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.key}
              style={[styles.chip, type === opt.key && styles.chipActive]}
              onPress={() => setType(opt.key)}
            >
              <Text style={[styles.chipText, type === opt.key && styles.chipTextActive]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Reference ID</Text>
        <TextInput style={styles.input} value={fixtureId} onChangeText={setFixtureId} />

        <Text style={styles.label}>Sample Name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} />

        <Text style={styles.label}>Classes / Division / Category</Text>
        <TextInput style={styles.input} value={detail} onChangeText={setDetail} />

        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={handleGenerate}
          disabled={loading}
        >
          <Text style={styles.btnText}>
            {loading ? 'Generating...' : 'Generate Watermarked Fixture'}
          </Text>
        </TouchableOpacity>

        {lastNote && <Text style={styles.successNote}>{lastNote}</Text>}
      </View>

      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardTitle}>Saved QA Fixtures ({fixtures.length})</Text>
          <TouchableOpacity onPress={refresh}>
            <Text style={styles.linkText}>Refresh</Text>
          </TouchableOpacity>
        </View>
        {fixtures.length === 0 ? (
          <Text style={styles.muted}>No fixtures loaded (check backend connection).</Text>
        ) : (
          fixtures.slice(0, 12).map((item) => (
            <View key={item.name} style={styles.listItem}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemMeta}>
                {item.size} bytes · {item.created}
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
  banner: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
  },
  bannerText: { color: '#991b1b', fontSize: 12, fontWeight: '700', textAlign: 'center' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#1a3c5a', marginBottom: 10 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    backgroundColor: '#e2e8f0',
  },
  chipActive: { backgroundColor: '#1a3c5a' },
  chipText: { fontSize: 12, color: '#334155', fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  label: { fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 9,
    fontSize: 14,
    marginBottom: 10,
  },
  primaryBtn: {
    backgroundColor: '#1a3c5a',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  btnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  successNote: { marginTop: 10, color: '#065f46', fontSize: 12, fontWeight: '600' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  linkText: { color: '#1a3c5a', fontSize: 13, fontWeight: '600' },
  muted: { fontSize: 13, color: '#64748b' },
  listItem: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  itemName: { fontSize: 13, fontWeight: '600', color: '#0f172a' },
  itemMeta: { fontSize: 12, color: '#64748b', marginTop: 2 },
});
