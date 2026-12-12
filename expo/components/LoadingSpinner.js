import React from 'react';
import { StyleSheet, View, ActivityIndicator, Text } from 'react-native';

export default function LoadingSpinner({ message = 'Loading...', centered = true }) {
  return (
    <View style={centered ? styles.centered : styles.inline}>
      <ActivityIndicator size="large" color="#1a3c5a" />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 20,
  },
  message: {
    color: '#6b7280',
    fontSize: 15,
  },
});
