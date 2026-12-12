import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import Card from '../components/Card';

const PRESETS = [
  { key: 'gentle', label: 'Gentle movement', desc: 'Subtle, natural motion' },
  { key: 'portrait', label: 'Portrait animation', desc: 'Animate faces and expressions' },
  { key: 'cinematic', label: 'Cinematic camera', desc: 'Smooth camera movement' },
];

export default function StudioHomeScreen() {
  const navigation = useNavigation();
  const [selectedPreset, setSelectedPreset] = useState(PRESETS[0].key);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>AI Media Studio</Text>
          <Text style={styles.subtitle}>
            Create short videos from images you own or are authorized to use. All output is labelled AI-generated.
          </Text>
        </View>

        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>1. Choose a motion preset</Text>
          <View style={styles.presetsRow}>
            {PRESETS.map((p) => (
              <TouchableOpacity
                key={p.key}
                style={[styles.preset, selectedPreset === p.key && styles.presetSelected]}
                onPress={() => setSelectedPreset(p.key)}
              >
                <Text style={[styles.presetLabel, selectedPreset === p.key && styles.presetLabelSelected]}>
                  {p.label}
                </Text>
                <Text style={styles.presetDesc}>{p.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <Button
          title="Upload image & continue"
          variant="primary"
          onPress={() => navigation.navigate('StudioUpload', { motionPreset: selectedPreset })}
        />

        <View style={styles.note}>
          <Text style={styles.noteText}>
            ⚠ Only upload images you own or have permission to use. Do not upload identity documents
            or media of other people. Generated videos are creative output, not identity evidence.
          </Text>
        </View>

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
    padding: 18,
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
    marginBottom: 12,
  },
  presetsRow: {
    gap: 10,
  },
  preset: {
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#d1d5db',
    borderRadius: 10,
    padding: 14,
    flex: 1,
  },
  presetSelected: {
    borderColor: '#0f766e',
    backgroundColor: '#ecfdf5',
  },
  presetLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  presetLabelSelected: {
    color: '#0f766e',
  },
  presetDesc: {
    fontSize: 12,
    color: '#6b7280',
  },
  note: {
    marginTop: 4,
  },
  noteText: {
    fontSize: 12,
    color: '#6b7280',
    lineHeight: 18,
    textAlign: 'center',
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
