import React, { useEffect, useState } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import { AuthProvider, useAuth } from './context/AuthContext';
import { loadStoredToken, setToken } from './api';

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

function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) return null;

  return (
    <NavigationContainer independent>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'fade',
        }}
      >
        {/* Auth screens — always available */}
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />

        {user ? (
          <>
            {/* App screens — require authentication */}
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
        ) : null}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);

  // Restore persisted token before rendering navigation
  useEffect(() => {
    (async () => {
      const token = await loadStoredToken();
      if (token) setToken(token);
      setReady(true);
    })();
  }, []);

  if (!ready) {
    return (
      <View style={styles.splash}>
        <StatusBar barStyle="light-content" backgroundColor="#1a3c5a" />
      </View>
    );
  }

  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: '#1a3c5a',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
