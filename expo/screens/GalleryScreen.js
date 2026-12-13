import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView, ScrollView, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { api } from '../api';
import Button from '../components/Button';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';

export default function GalleryScreen() {
  const navigation = useNavigation();
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadGallery = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.videoGallery();
      setGallery(data.gallery || []);
    } catch (e) {
      setError(e.message || 'Unable to load gallery.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Media Gallery</Text>
          <Text style={styles.subtitle}>
            Your completed AI-generated videos. All output is labelled AI-generated.
          </Text>
        </View>

        {loading && <LoadingSpinner message="Loading gallery…" centered />}

        {!loading && gallery.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyText}>No videos yet.</Text>
            <Text style={styles.emptySub}>
              Create your first AI-generated video in the AI Media Studio.
            </Text>
            <Button title="Create a video" variant="primary" onPress={() => navigation.navigate('StudioHome')} />
          </View>
        )}

        {!loading && gallery.length > 0 && (
          <View style={styles.grid}>
            {gallery.map((item) => (
              <Card key={item.id} style={styles.card}>
                {item.thumbnail_url || item.output_url ? (
                  <Image
                    source={{ uri: item.thumbnail_url || item.output_url }}
                    style={styles.thumbnail}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.thumbnailPlaceholder}>
                    <Text style={styles.placeholderIcon}>🎬</Text>
                  </View>
                )}
                <View style={styles.cardBody}>
                  <Text style={styles.itemTitle}>AI-generated video</Text>
                  {item.motion_preset && (
                    <Text style={styles.itemPreset}>{item.motion_preset}</Text>
                  )}
                  <Text style={styles.itemDate}>
                    {new Date(item.created_at).toLocaleDateString()}
                  </Text>
                  <Button
                    title="Preview"
                    variant="outline"
                    style={styles.previewButton}
                    onPress={() =>
                      navigation.navigate('StudioPreview', { job: item })
                    }
                  />
                </View>
              </Card>
            ))}
          </View>
        )}

        {Boolean(error) && <Text style={styles.error}>{error}</Text>}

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
    marginBottom: 16,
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
  grid: {
    gap: 14,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    width: '100%',
  },
  thumbnail: {
    width: '100%',
    height: 160,
    backgroundColor: '#e5e7eb',
  },
  thumbnailPlaceholder: {
    width: '100%',
    height: 160,
    backgroundColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderIcon: {
    fontSize: 40,
  },
  cardBody: {
    padding: 14,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  itemPreset: {
    fontSize: 13,
    color: '#0f766e',
    fontWeight: '600',
    marginBottom: 6,
  },
  itemDate: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 10,
  },
  previewButton: {
    alignSelf: 'flex-start',
  },
  error: {
    color: '#ef4444',
    fontSize: 13,
    marginBottom: 10,
    textAlign: 'center',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyIcon: {
    fontSize: 56,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 6,
  },
  emptySub: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 18,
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
