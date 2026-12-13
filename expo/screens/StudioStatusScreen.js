import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';

import { api } from '../api';
import Button from '../components/Button';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';

export default function StudioStatusScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { imageUrl, motionPreset, prompt, consentConfirmed, editScale } = route.params || {};
  const [job, setJob] = useState(null);
  const [polling, setPolling] = useState(false);
  const [error, setError] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const intervalRef = React.useRef(null);

  const startPolling = useCallback((jobId) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(async () => {
      try {
        const data = await api.videoJob(jobId);
        if (data.job) {
          setJob(data.job);
          if (data.job.status === 'completed' || data.job.status === 'failed') {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
            setPolling(false);
            if (data.job.status === 'completed') {
              navigation.navigate('StudioPreview', { job: data.job });
            }
          }
        }
      } catch (e) {
        setError(e.message || 'Failed to check job status.');
      }
    }, 4000);
  }, [navigation]);

  const submitJob = useCallback(async () => {
    if (submitted || !imageUrl) {
      if (!imageUrl) setError('No image to process.');
      return;
    }
    setSubmitted(true);
    setPolling(true);
    try {
      const data = await api.videoCreateJob({
        image_url: imageUrl,
        prompt: prompt || 'Animate the image with natural motion.',
        motion_preset: motionPreset,
        consent_confirmed: consentConfirmed !== false,
      });
      if (data.job) {
        setJob(data.job);
        if (data.job.status === 'completed') {
          setPolling(false);
          navigation.navigate('StudioPreview', { job: data.job });
        } else {
          startPolling(data.job.id);
        }
      }
    } catch (e) {
      setError(e.message || 'Failed to start video generation.');
      setPolling(false);
      setSubmitted(false);
    }
  }, [imageUrl, motionPreset, prompt, consentConfirmed, submitted, startPolling, navigation]);

  useEffect(() => {
    submitJob();
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [submitJob]);

  const statusText = job?.status
    ? job.status.charAt(0).toUpperCase() + job.status.slice(1)
    : 'Processing';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Generating your video</Text>
          <Text style={styles.subtitle}>
            This may take a short while. Your output will be labelled AI-generated.
          </Text>
        </View>

        <Card style={styles.card}>
          <View style={styles.statusRow}>
            <LoadingSpinner message="Processing…" centered={false} />
            <Text style={styles.statusText}>{statusText}</Text>
          </View>
          {job && job.motion_preset && (
            <Text style={styles.subLabel}>
              Motion preset: {job.motion_preset}
            </Text>
          )}
          {editScale !== undefined && (
            <Text style={styles.subLabel}>
              Image position: zoom {Math.round(editScale * 100)}%
            </Text>
          )}
          {Boolean(error) && <Text style={styles.error}>{error}</Text>}
        </Card>

        {job?.status === 'failed' && (
          <View style={styles.retryBox}>
            <Text style={styles.retryTitle}>Generation failed</Text>
            <Text style={styles.retryBody}>
              {job.error_message || 'Unable to generate the video.'}
            </Text>
            <Button
              title="Try again"
              variant="outline"
              onPress={() => navigation.navigate('StudioHome')}
            />
          </View>
        )}

        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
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
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  statusText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1a3c5a',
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
  retryBox: {
    backgroundColor: '#fef2f2',
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: '#fecaca',
    marginTop: 10,
  },
  retryTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#dc2626',
    marginBottom: 6,
  },
  retryBody: {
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
