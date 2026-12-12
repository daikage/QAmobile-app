import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  PanResponder,
  Image,
  Dimensions,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

import { api } from '../api';
import Button from '../components/Button';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const EDITOR_AREA_HEIGHT = 320;
const MIN_SCALE = 0.5;
const MAX_SCALE = 4;
const SCALE_STEP = 0.25;

export default function ImageEditorScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { imageUri, motionPreset } = route.params || {};

  const [scale, setScale] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 5 || Math.abs(gestureState.dy) > 5;
      },
      onPanResponderMove: (_, gestureState) => {
        setOffsetX((prev) => prev + gestureState.dx);
        setOffsetY((prev) => prev + gestureState.dy);
      },
      onPanResponderRelease: (_, gestureState) => {
        setOffsetX((prevX) => {
          const nextX = prevX + gestureState.dx;
          const maxX = ((scale - 1) * SCREEN_WIDTH) / 2;
          return Math.max(-maxX, Math.min(maxX, nextX));
        });
        setOffsetY((prevY) => {
          const nextY = prevY + gestureState.dy;
          const maxY = ((scale - 1) * EDITOR_AREA_HEIGHT) / 2;
          return Math.max(-maxY, Math.min(maxY, nextY));
        });
      },
    })
  ).current;

  const resetPosition = useCallback(() => {
    setScale(1);
    setOffsetX(0);
    setOffsetY(0);
  }, []);

  const zoomIn = useCallback(() => {
    setScale((prevScale) => Math.min(prevScale + SCALE_STEP, MAX_SCALE));
  }, []);

  const zoomOut = useCallback(() => {
    setScale((prevScale) => Math.max(prevScale - SCALE_STEP, MIN_SCALE));
  }, []);

  const confirmAndUpload = useCallback(async () => {
    if (!imageUri) {
      setError('No image to process.');
      return;
    }
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'upload.jpg',
      });
    } catch (e) {
      setError(e.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  }, [imageUri, motionPreset, scale, offsetX, offsetY]);

  useEffect(() => {
    if (scale === 1) {
      setOffsetX(0);
      setOffsetY(0);
    }
  }, [scale]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Position your image</Text>
          <Text style={styles.subtitle}>
            Zoom in/out and drag to position the document or photo. Only upload images you own or have permission to use.
          </Text>
        </View>

        <Card style={styles.card}>
          <View
            style={styles.editorContainer}
            {...panResponder.panHandlers}
          >
            <View
              style={[
                styles.imageWrapper,
                {
                  width: SCREEN_WIDTH * scale,
                  height: EDITOR_AREA_HEIGHT * scale,
                  transform: [
                    { translateX: offsetX },
                    { translateY: offsetY },
                  ],
                },
              ]}
            >
              <Image
                source={{ uri: imageUri }}
                style={styles.editorImage}
                resizeMode="cover"
              />
            </View>
          </View>

          <View style={styles.controlsRow}>
            <Button title="− Zoom out" variant="outline" onPress={zoomOut} />
            <Button title="Reset position" variant="outline" onPress={resetPosition} />
            <Button title="+ Zoom in" variant="primary" onPress={zoomIn} />
          </View>

          <View style={styles.scaleInfo}>
            <Text style={styles.scaleText}>Zoom: {Math.round(scale * 100)}%</Text>
          </View>
        </Card>

        {error && <Text style={styles.error}>{error}</Text>}

        <View style={styles.permissionCard}>
          <TouchableOpacity
            style={[styles.checkbox, styles.checkboxChecked]}
            onPress={() => {}}
          >
            <Text style={styles.checkIcon}>✓</Text>
          </TouchableOpacity>
          <Text style={styles.permissionText}>
            I confirm I own this image or have permission to use it.
          </Text>
        </View>

        <Button
          title="Continue to animation"
          disabled={uploading}
          loading={uploading}
          variant="primary"
          onPress={confirmAndUpload}
        />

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
    padding: 18,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  editorContainer: {
    width: SCREEN_WIDTH,
    height: EDITOR_AREA_HEIGHT,
    backgroundColor: '#e5e7eb',
    borderRadius: 10,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  imageWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  editorImage: {
    width: '100%',
    height: '100%',
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 8,
  },
  scaleInfo: {
    alignItems: 'center',
    marginBottom: 12,
  },
  scaleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a3c5a',
  },
  permissionCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#d1d5db',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  checkboxChecked: {
    borderColor: '#0f766e',
    backgroundColor: '#ecfdf5',
  },
  checkIcon: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f766e',
  },
  permissionText: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 18,
  },
  error: {
    color: '#ef4444',
    fontSize: 13,
    marginBottom: 10,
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


      const data = await api.videoUpload(formData);
      navigation.navigate('StudioStatus', {
        imageUrl: data.image_url,
        motionPreset,
        sourceImagePath: data.image_path,
        editScale: scale,
        editOffsetX: offsetX,
        editOffsetY: offsetY,
      });
    } catch (e) {
      setError(e.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  }, [imageUri, motionPreset, scale, offsetX, offsetY]);

  useEffect(() => {
    if (scale === 1) {
      setOffsetX(0);
      setOffsetY(0);
    }
  }, [scale]);
