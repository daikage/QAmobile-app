import 'react-native-gesture-handler';
import registerRootComponent from 'expo/src/launch/registerRootComponent';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import { AuthProvider, useAuth } from './context/AuthContext';
import { loadStoredApiBaseUrl, loadStoredToken, setToken } from './api';

import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import HomeScreen from './screens/HomeScreen';
import KYCConsentScreen from './screens/KYCConsentScreen';
import KYCStatusScreen from './screens/KYCStatusScreen';
import StudioHomeScreen from './screens/StudioHomeScreen';
import StudioUploadScreen from './screens/StudioUploadScreen';
import ImageEditorScreen from './screens/ImageEditorScreen';
import StudioStatusScreen from './screens/StudioStatusScreen';
import StudioPreviewScreen from './screens/StudioPreviewScreen';
import GalleryScreen from './screens/GalleryScreen';
import ProfileScreen from './screens/ProfileScreen';

const Stack = createStackNavigator();

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Something went wrong</Text>
          <Text style={styles.errorMessage}>
            {String(this.state.error?.message || this.state.error)}
          </Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => this.setState({ error: null })}
          >
            <Text style={styles.retryText}>Reload screen</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return this.props.children;
  }
}

function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.splash}>
        <StatusBar barStyle="light-content" backgroundColor="#1a3c5a" />
        <ActivityIndicator size="large" color="#ffffff" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'fade',
        }}
      >
        {!user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="KYCConsent" component={KYCConsentScreen} />
            <Stack.Screen name="KYCStatus" component={KYCStatusScreen} />
            <Stack.Screen name="StudioHome" component={StudioHomeScreen} />
            <Stack.Screen name="StudioUpload" component={StudioUploadScreen} />
            <Stack.Screen name="ImageEditor" component={ImageEditorScreen} />
            <Stack.Screen name="StudioStatus" component={StudioStatusScreen} />
            <Stack.Screen name="StudioPreview" component={StudioPreviewScreen} />
            <Stack.Screen name="Gallery" component={GalleryScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        await loadStoredApiBaseUrl();
        const token = await loadStoredToken();
        if (token) setToken(token);
      } catch (e) {
        console.warn('Startup init warning:', e);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  if (!ready) {
    return (
      <View style={styles.splash}>
        <StatusBar barStyle="light-content" backgroundColor="#1a3c5a" />
        <ActivityIndicator size="large" color="#ffffff" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.flex}>
      <SafeAreaProvider>
        <ErrorBoundary>
          <AuthProvider>
            <AppNavigator />
          </AuthProvider>
        </ErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  splash: {
    flex: 1,
    backgroundColor: '#1a3c5a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#dc2626',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: '#374151',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#1a3c5a',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontWeight: '600',
  },
});

registerRootComponent(App);
