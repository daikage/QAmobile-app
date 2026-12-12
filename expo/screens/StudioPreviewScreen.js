import React, { useState, useCallback } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView, ScrollView, Platform, Alert } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Video } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';

import { api } from '../api';
import Button from '../components/Button';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';

export default function StudioPreviewScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const job = route.params?.job || {};
  const outputUrl = job.output_url;
  const [playbackStatus, setPlaybackStatus] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const saveToGallery = useCallback(async () => {
    if (!outputUrl) return;
    setSaving(true);
    try {
      if (Platform.OS === 'web') {
        Alert.alert('Save', 'On web, open the link below and save the video manually.');
        return;
      }
      const { status } = await MediaLibrary.getPermissionsAsync();
      if (status !== 'granted') {
        const { status: newStatus } = await MediaLibrary.requestPermissionsAsync();
        if (newStatus !== 'granted') {
          Alert.alert('Permission required', 'Media library access is needed to save the video.');
          setSaving(false);
          return;
        }
      }
      const localPath = `${FileSystem.cacheDirectory}ai_media_${Date.now()}.mp4`;
      const download = await FileSystem.downloadAsync(outputUrl, localPath);
      const asset = await MediaLibrary.createAssetAsync(download.uri);
      await MediaLibrary.createAlbumAsync('KYC & AI Media Studio', asset, false);
      setSaved(true);
      Alert.alert('Saved', 'Video saved to your device gallery.');
    } catch (e) {
      Alert.alert('Save failed', e.message || 'Unable to save video.');
    } finally {
      setSaving(false);
    }
  }, [outputUrl]);

  const onVideoReady = useCallback((status) => {
    setPlaybackStatus(status);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Your AI-generated video</Text>
          <Text style={styles.aiLabel}>✦ AI-generated content • Not identity evidence</Text>
        </View>

        <Card style={styles.card}>
          <View style={styles.videoContainer}>
            {outputUrl ? (
              <Video
                style={styles.video}
                source={{ uri: outputUrl }}
                shouldPlay
                isLooping
                resizeMode="cover"
                onPlaybackStatusUpdate={onVideoReady}
              />
            ) : (
              <LoadingSpinner message="Preparing video…" centered />
            )}
          </View>
          {job.motion_preset && (
            <Text style={styles.subLabel}>Motion preset: {job.motion_preset}</Text>
          )}
          {job.prompt && (
            <Text style={styles.subLabel}>Prompt: {job.prompt}</Text>
          )}
        </Card>

        <View style={styles.actionsRow}>
          <Button
            title={saved ? 'Saved ✓' : 'Save to gallery'}
            disabled={saved || saving}
            loading={saving}
            variant="primary"
            onPress={saveToGallery}
          />
          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => {
              if (outputUrl) {
                // On native, Linking.openURL; kept simple here
                Alert.alert('Video URL', outputUrl);
              }
            }}
          >
            <Text style={styles.linkText}>Copy URL</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.backButton} onPress={() => navigation.replace('Home')}>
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
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1a3c5a',
    textAlign: 'center',
  },
  aiLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0f766e',
    marginTop: 6,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
  },
  videoContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000',
    borderRadius: 10,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  subLabel: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 8,
    textAlign: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  linkButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
  },
  linkText: {
    color: '#1a3c5a',
    fontWeight: '600',
    fontSize: 14,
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
