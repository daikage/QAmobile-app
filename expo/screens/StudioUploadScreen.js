import React, { useState, useCallback, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView, ScrollView, Platform } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';

import Card from '../components/Card';

export default function StudioUploadScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const motionPreset = route.params?.motionPreset || 'gentle';
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      const status = await ImagePicker.getMediaLibraryPermissionsAsync();
      if (status.granted !== true) {
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      }
      if (Platform.OS === 'android') {
        const cam = await ImagePicker.getCameraPermissionsAsync();
        if (cam.granted !== true) {
          await ImagePicker.requestCameraPermissionsAsync();
        }
      }
    })();
  }, []);

  const pickImage = async () => {
    setError(null);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: false,
        aspect: [4, 3],
        quality: 0.8,
      });
      if (!result.canceled && result.assets?.[0]) {
        navigation.navigate('ImageEditor', {
          imageUri: result.assets[0].uri,
          motionPreset,
        });
      }
    } catch (e) {
      setError('Unable to open image picker. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Upload your image</Text>
          <Text style={styles.subtitle}>
            Select an image you own or have permission to animate.
          </Text>
        </View>

        <Card style={styles.card}>
          <TouchableOpacity style={styles.pickArea} onPress={pickImage}>
            <View style={styles.emptyPick}>
              <Text style={styles.pickIcon}>📷</Text>
              <Text style={styles.pickText}>Choose image from library</Text>
            </View>
          </TouchableOpacity>
        </Card>

        {error && <Text style={styles.error}>{error}</Text>}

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
  pickArea: {
    backgroundColor: '#f3f4f6',
    borderWidth: 2,
    borderColor: '#d1d5db',
    borderStyle: 'dashed',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 160,
    marginBottom: 12,
  },
  emptyPick: {
    alignItems: 'center',
    gap: 8,
  },
  pickIcon: {
    fontSize: 36,
  },
  pickText: {
    fontSize: 14,
    color: '#6b7280',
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

