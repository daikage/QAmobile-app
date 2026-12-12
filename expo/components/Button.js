import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View, ActivityIndicator } from 'react-native';

export default function Button({
  title,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
  style,
}) {
  const base = [
    styles.container,
    variant === 'primary' ? styles.primary : styles.outline,
    disabled && styles.disabled,
  ];
  if (style) base.push(style);

  if (loading) {
    return (
      <TouchableOpacity style={[base, styles.loadingContainer]} disabled>
        <ActivityIndicator size="small" color="#fff" />
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={base} onPress={onPress} disabled={disabled}>
      <Text style={[styles.text, variant === 'primary' ? styles.primaryText : styles.outlineText]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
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
  disabled: {
    opacity: 0.5,
    backgroundColor: variant === 'primary' ? '#9fb3c8' : 'transparent',
  },
  loadingContainer: {
    backgroundColor: '#9fb3c8',
  },
});
