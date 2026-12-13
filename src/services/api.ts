import { Platform } from 'react-native';

let currentBaseUrl =
  Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://localhost:8000';

export function getApiBaseUrl(): string {
  return currentBaseUrl;
}

export function setApiBaseUrl(url: string): void {
  currentBaseUrl = url.replace(/\/+$/, '');
}

export interface VerificationPayload {
  deviceId: string;
  mrz?: string;
  livenessResponse?: string;
  imageUri?: string;
  sessionId?: string;
}

export interface VerificationResponse {
  status: string;
  risk_score: number;
  verdict: 'pass' | 'review' | 'reject';
  session: {
    device_id: string;
    mrz?: string | null;
    risk_score: number;
    verdict: string;
    created_at: string;
  };
}

export interface LivenessChallengeData {
  challenge_id: string;
  action:
    | 'blink'
    | 'smile'
    | 'turn_head_left'
    | 'turn_head_right'
    | 'nod'
    | 'open_mouth'
    | 'raise_eyebrows';
  alternatives: string[];
  min_response_ms: number;
  timeout_ms: number;
}

export interface FixtureItem {
  name: string;
  path: string;
  size: number;
  created: string;
  download_url: string;
}

export async function submitVerification(
  payload: VerificationPayload
): Promise<VerificationResponse> {
  const formData = new FormData();
  formData.append('device_id', payload.deviceId);

  if (payload.mrz) formData.append('mrz', payload.mrz);
  if (payload.livenessResponse) {
    formData.append('liveness_response', payload.livenessResponse);
  }
  if (payload.sessionId) formData.append('session_id', payload.sessionId);

  if (payload.imageUri && Platform.OS !== 'web') {
    formData.append('image', {
      uri: payload.imageUri,
      type: 'image/jpeg',
      name: 'verification.jpg',
    } as unknown as Blob);
  }

  const response = await fetch(`${currentBaseUrl}/api/verify/submit`, {
    method: 'POST',
    body: formData,
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  return response.json();
}

export async function getLivenessChallenge(): Promise<LivenessChallengeData> {
  const response = await fetch(`${currentBaseUrl}/api/liveness/challenge`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  const data = await response.json();
  return data.challenge;
}

export async function getSessions(): Promise<VerificationResponse['session'][]> {
  const response = await fetch(`${currentBaseUrl}/api/sessions`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  const data = await response.json();
  return data.sessions || [];
}

export async function healthCheck(): Promise<{
  status: string;
  service: string;
  version: string;
  timestamp: string;
}> {
  const response = await fetch(`${currentBaseUrl}/api/health`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  return response.json();
}

export async function getFixtureTemplates(): Promise<Record<string, string>> {
  const response = await fetch(`${currentBaseUrl}/api/fixtures/templates`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  return response.json();
}

export async function generateQaFixture(params: {
  id: string;
  name: string;
  type: 'verification' | 'id_card' | 'drivers_license' | 'passport_id' | 'document';
  dob?: string;
  detail?: string;
  format?: 'svg' | 'png' | 'jpeg';
}): Promise<{
  success: boolean;
  filename: string;
  download_url: string;
  svg?: string;
  note: string;
}> {
  const response = await fetch(`${currentBaseUrl}/api/fixtures/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  return response.json();
}

export async function listQaFixtures(): Promise<FixtureItem[]> {
  const response = await fetch(`${currentBaseUrl}/api/fixtures`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  return response.json();
}
