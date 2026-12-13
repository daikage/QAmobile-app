import { Platform } from 'react-native';

/**
 * API client for KYC & AI Media Studio.
 */
const DEFAULT_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  process.env.API_BASE_URL ||
  (Platform.OS === 'android'
    ? 'http://10.0.2.2:8000/api'
    : 'http://localhost:8000/api');

let apiBaseUrl = DEFAULT_BASE_URL.replace(/\/+$/, '');

const API_URL_KEY = 'kyc_ai_media_api_url';
const TOKEN_KEY = 'kyc_ai_media_token';

export function getApiBaseUrl() {
  return apiBaseUrl;
}

export function setApiBaseUrl(url) {
  apiBaseUrl = String(url || DEFAULT_BASE_URL).replace(/\/+$/, '');
}

export async function loadStoredApiBaseUrl() {
  try {
    const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
    const stored = await AsyncStorage.getItem(API_URL_KEY);
    if (stored) {
      apiBaseUrl = stored.replace(/\/+$/, '');
    }
  } catch (e) {
    // ignore
  }
  return apiBaseUrl;
}

export async function persistApiBaseUrl(url) {
  const clean = String(url || DEFAULT_BASE_URL).trim().replace(/\/+$/, '');
  apiBaseUrl = clean;
  try {
    const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
    await AsyncStorage.setItem(API_URL_KEY, clean);
  } catch (e) {
    // ignore
  }
  return apiBaseUrl;
}

let authToken = null;

export async function loadStoredToken() {
  try {
    const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
    const stored = await AsyncStorage.getItem(TOKEN_KEY);
    if (stored) {
      authToken = stored;
    }
  } catch (e) {
    console.warn('AsyncStorage unavailable', e);
  }
  return authToken;
}

export function setToken(token) {
  authToken = token;
}

export function getToken() {
  return authToken;
}

export async function clearToken() {
  authToken = null;
  try {
    const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
    await AsyncStorage.removeItem(TOKEN_KEY);
  } catch (e) {
    // ignore
  }
}

export async function persistToken(token) {
  authToken = token;
  try {
    const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
    await AsyncStorage.setItem(TOKEN_KEY, token);
  } catch (e) {
    // ignore
  }
}

async function request(path, options = {}) {
  const url = `${apiBaseUrl}${path}`;
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = {
    Accept: 'application/json',
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = { text: await response.text() };
  }

  if (!response.ok) {
    const message =
      (data && (data.error || data.message)) ||
      (data && data.errors ? Object.values(data.errors).flat()[0] : null) ||
      'Request failed';
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  register: (payload) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
  updateProfile: (payload) =>
    request('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  kycSession: (consentConfirmed = true) =>
    request('/kyc/session', {
      method: 'POST',
      body: JSON.stringify({ consent_confirmed: consentConfirmed }),
    }),
  kycStatus: () => request('/kyc/status'),

  videoUpload: (formData) =>
    request('/video/upload', {
      method: 'POST',
      body: formData,
    }),
  videoCreateJob: (payload) =>
    request('/video/jobs', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  videoJobs: () => request('/video/jobs'),
  videoJob: (id) => request(`/video/jobs/${id}`),
  videoGallery: () => request('/video/gallery'),
};

export const API_BASE_URL = DEFAULT_BASE_URL;
