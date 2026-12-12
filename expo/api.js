/**
 * API client for KYC & AI Media Studio.
 *
 * Backend base URL. When running on the Android emulator, `localhost` refers
 * to the emulator itself, so use 10.0.2.2 to reach the host machine. Override
 * with the API_BASE_URL environment variable when building with EAS.
 */
const API_BASE_URL =
  process.env.API_BASE_URL || 'http://10.0.2.2:8000/api';

const TOKEN_KEY = 'kyc_ai_media_token';

let authToken = null;

/**
 * Load the persisted token from AsyncStorage.
 */
export async function loadStoredToken() {
  try {
    const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
    const stored = await AsyncStorage.getItem(TOKEN_KEY);
    if (stored) {
      authToken = stored;
    }
  } catch (e) {
    // AsyncStorage unavailable; continue without persisted token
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
  const url = `${API_BASE_URL}${path}`;
  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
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
    const error = new Error(data && data.error ? data.error : 'Request failed');
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  register: (payload) => request('/auth/register', {
    method: 'POST', body: JSON.stringify(payload),
  }),
  login: (payload) => request('/auth/login', {
    method: 'POST', body: JSON.stringify(payload),
  }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),

  kycSession: () => request('/kyc/session', { method: 'POST' }),
  kycStatus: () => request('/kyc/status'),

  videoUpload: (formData) => request('/video/upload', {
    method: 'POST',
    headers: { Accept: 'application/json' }, // no Content-Type; fetch sets multipart boundary
    body: formData,
  }),
  videoCreateJob: (payload) => request('/video/jobs', {
    method: 'POST', body: JSON.stringify(payload),
  }),
  videoJobs: () => request('/video/jobs'),
  videoJob: (id) => request(`/video/jobs/${id}`),
  videoGallery: () => request('/video/gallery'),

  adminUsers: () => request('/admin/users'),
  adminVerifications: (params) => {
    const qs = new URLSearchParams(params || {}).toString();
    return request(`/admin/verifications${qs ? '?' + qs : ''}`);
  },
  adminVideoJobs: (params) => {
    const qs = new URLSearchParams(params || {}).toString();
    return request(`/admin/video-jobs${qs ? '?' + qs : ''}`);
  },
  adminStats: () => request('/admin/stats'),
};

export { API_BASE_URL };
