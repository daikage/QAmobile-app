import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  TextInput,
  ScrollView,
  Image,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { LivenessChallenge } from '../components/LivenessChallenge';
import { checkVirtualCamera, checkTelemetry } from '../services/integrityCheck';
import {
  submitVerification,
  getLivenessChallenge,
  LivenessChallengeData,
  VerificationPayload,
} from '../services/api';

export function VerificationScreen(): React.JSX.Element {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('front');
  const [isVerifying, setIsVerifying] = useState(false);
  const [showChallenge, setShowChallenge] = useState(false);
  const [challenge, setChallenge] = useState<LivenessChallengeData | null>(null);
  const [capturedUri, setCapturedUri] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<{
    riskScore: number;
    verdict: string;
    action: string;
    responseTimeMs: number;
    cameraFlags: string[];
  } | null>(null);
  const [deviceId] = useState('mobile_qa_' + Date.now());
  const [mrzInput, setMrzInput] = useState('');
  const cameraRef = useRef<CameraView | null>(null);

  const capturePhoto = useCallback(async () => {
    try {
      if (!cameraRef.current) return;
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      if (photo?.uri) {
        setCapturedUri(photo.uri);
      }
    } catch {
      Alert.alert('Capture Info', 'Camera capture not supported in this preview environment.');
    }
  }, []);

  const startLivenessChallenge = useCallback(async () => {
    try {
      const chal = await getLivenessChallenge();
      setChallenge(chal);
      setShowChallenge(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load liveness challenge';
      Alert.alert('Backend Unreachable', `${msg}\nMake sure Laravel backend is running.`);
    }
  }, []);

  const handleChallengeComplete = useCallback(
    async (result: {
      passed: boolean;
      response_time_ms: number;
      action: LivenessChallengeData['action'];
    }) => {
      setShowChallenge(false);

      const cameraCheck = checkVirtualCamera('device-camera-' + facing);
      const telemetryCheck = checkTelemetry({
        isEmulator: false,
        debuggerAttached: __DEV__,
        androidId: '',
      });

      const payload: VerificationPayload = {
        deviceId,
        mrz: mrzInput.trim() || undefined,
        livenessResponse: JSON.stringify(result),
        imageUri: capturedUri || undefined,
      };

      setIsVerifying(true);
      try {
        const response = await submitVerification(payload);
        setLastResult({
          riskScore: response.risk_score,
          verdict: response.verdict,
          action: result.action,
          responseTimeMs: result.response_time_ms,
          cameraFlags: [...cameraCheck.signatures, ...telemetryCheck.flags],
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Verification failed';
        Alert.alert('Error', msg);
      } finally {
        setIsVerifying(false);
      }
    },
    [deviceId, mrzInput, facing, capturedUri]
  );

  const flipCamera = useCallback(() => {
    setFacing((prev) => (prev === 'back' ? 'front' : 'back'));
  }, []);

  if (!permission) {
    return (
      <View style={styles.center}>
        <Text style={styles.mutedText}>Checking camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Camera Permission Required</Text>
        <Text style={styles.mutedText}>
          Enable camera access to test capture and liveness flows.
        </Text>
        <TouchableOpacity style={styles.primaryBtn} onPress={requestPermission}>
          <Text style={styles.btnText}>Grant Camera Permission</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.secondaryBtn, { marginTop: 12 }]}
          onPress={startLivenessChallenge}
        >
          <Text style={styles.secondaryBtnText}>Run Liveness Without Camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (showChallenge && challenge) {
    return (
      <LivenessChallenge
        challenge={challenge}
        onComplete={handleChallengeComplete}
        onCancel={() => setShowChallenge(false)}
      />
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scrollContent}>
      <View style={styles.cameraContainer}>
        <CameraView ref={cameraRef} style={styles.camera} facing={facing} />
        <View style={styles.cameraOverlay}>
          <TouchableOpacity style={styles.overlayBtn} onPress={flipCamera}>
            <Text style={styles.btnText}>Flip ({facing})</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.overlayBtn} onPress={capturePhoto}>
            <Text style={styles.btnText}>Snap Frame</Text>
          </TouchableOpacity>
        </View>
      </View>

      {capturedUri && (
        <View style={styles.snapshotRow}>
          <Image source={{ uri: capturedUri }} style={styles.thumb} />
          <Text style={styles.snapshotText}>Frame attached to next submission</Text>
          <TouchableOpacity onPress={() => setCapturedUri(null)}>
            <Text style={styles.clearText}>Clear</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.label}>Optional Test Reference / MRZ Text</Text>
        <TextInput
          style={styles.input}
          value={mrzInput}
          onChangeText={setMrzInput}
          placeholder="Optional test string for API workbench"
          placeholderTextColor="#94a3b8"
        />

        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={startLivenessChallenge}
          disabled={isVerifying}
        >
          <Text style={styles.btnText}>
            {isVerifying ? 'Submitting...' : 'Start Liveness & Verify'}
          </Text>
        </TouchableOpacity>
      </View>

      {lastResult && (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>Submission Result</Text>
          <Text style={styles.resultText}>
            Verdict: {lastResult.verdict.toUpperCase()} (Risk Score: {lastResult.riskScore})
          </Text>
          <Text style={styles.resultText}>
            Challenge: {lastResult.action} ({lastResult.responseTimeMs}ms)
          </Text>
          <Text style={styles.resultText}>
            Local Flags: {lastResult.cameraFlags.length ? lastResult.cameraFlags.join(', ') : 'none'}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f3f4f6' },
  scrollContent: { padding: 16, gap: 14 },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#f3f4f6',
  },
  title: { fontSize: 18, fontWeight: '700', color: '#1a3c5a', marginBottom: 8 },
  mutedText: { fontSize: 14, color: '#64748b', textAlign: 'center', marginBottom: 16 },
  cameraContainer: {
    height: 300,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#0f172a',
  },
  camera: { flex: 1 },
  cameraOverlay: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  overlayBtn: {
    backgroundColor: 'rgba(26, 60, 90, 0.85)',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  snapshotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8,
    gap: 10,
  },
  thumb: { width: 44, height: 44, borderRadius: 6 },
  snapshotText: { flex: 1, fontSize: 13, color: '#334155' },
  clearText: { fontSize: 13, color: '#dc2626', fontWeight: '600' },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  label: { fontSize: 13, fontWeight: '600', color: '#334155', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    color: '#0f172a',
    marginBottom: 12,
  },
  primaryBtn: {
    backgroundColor: '#1a3c5a',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryBtn: {
    backgroundColor: '#e2e8f0',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  secondaryBtnText: { color: '#1e293b', fontSize: 14, fontWeight: '600' },
  btnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  resultCard: {
    backgroundColor: '#1a3c5a',
    padding: 16,
    borderRadius: 10,
    gap: 4,
  },
  resultTitle: { color: '#fff', fontSize: 16, fontWeight: '700', marginBottom: 4 },
  resultText: { color: '#e2e8f0', fontSize: 13 },
});
