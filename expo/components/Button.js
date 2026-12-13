import React from 'react';
import { StyleSheet, Text, TouchableOpacity, ActivityIndicator } from 'react-native';

export default function Button({
  title,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
  style,
}) {
  const isPrimary = variant === 'primary';
  const base = [
    styles.container,
    isPrimary ? styles.primary : styles.outline,
    disabled && (isPrimary ? styles.disabledPrimary : styles.disabledOutline),
    style,
  ];

  if (loading) {
    return (
      <TouchableOpacity style={[base, styles.loadingContainer]} disabled>
        <ActivityIndicator size="small" color={isPrimary ? '#fff' : '#1a3c5a'} />
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={base} onPress={onPress} disabled={disabled}>
      <Text style={[styles.text, isPrimary ? styles.primaryText : styles.outlineText]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '600',
    fontSize: 15,
  },
  primary: {
    backgroundColor: '#1a3c5a',
  },
  primaryText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#1a3c5a',
  },
  outlineText: {
    color: '#1a3c5a',
    fontWeight: '600',
    fontSize: 15,
  },
  disabledPrimary: {
    opacity: 0.5,
    backgroundColor: '#9fb3c8',
  },
  disabledOutline: {
    opacity: 0.5,
    backgroundColor: 'transparent',
  },
  loadingContainer: {
    opacity: 0.7,
  },
});
