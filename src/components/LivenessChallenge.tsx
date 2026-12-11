import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { LivenessChallengeData } from '../services/api';

export type LivenessAction = LivenessChallengeData['action'];

interface LivenessChallengeProps {
  challenge: LivenessChallengeData;
  onComplete: (result: {
    passed: boolean;
    response_time_ms: number;
    action: LivenessAction;
  }) => void;
  onCancel?: () => void;
}

const ACTION_LABELS: Record<LivenessAction, string> = {
  blink: 'Blink',
  smile: 'Smile',
  turn_head_left: 'Turn Head Left',
  turn_head_right: 'Turn Head Right',
  nod: 'Nod',
  open_mouth: 'Open Mouth',
  raise_eyebrows: 'Raise Eyebrows',
};

export function LivenessChallenge({
  challenge,
  onComplete,
  onCancel,
}: LivenessChallengeProps): React.JSX.Element {
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [responseTimeMs, setResponseTimeMs] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);

  const startChallenge = useCallback(() => {
    setStarted(true);
    setStartTime(Date.now());
  }, []);

  const completeChallenge = useCallback(
    (passed: boolean) => {
      if (!startTime) return;
      const rt = Date.now() - startTime;
      setResponseTimeMs(rt);
      setCompleted(true);

      onComplete({
        passed,
        response_time_ms: rt,
        action: challenge.action,
      });
    },
    [startTime, challenge.action, onComplete]
  );

  const tooFast =
    responseTimeMs > 0 && responseTimeMs < challenge.min_response_ms;

  if (!started) {
    return (
      <View style={styles.container}>
        <Text style={styles.subtitle}>Liveness Challenge</Text>
        <Text style={styles.instruction}>
          Get ready: {ACTION_LABELS[challenge.action] || challenge.action}
        </Text>
        <TouchableOpacity
          style={styles.startButton}
          onPress={startChallenge}
          disabled={completed}
        >
          <Text style={styles.buttonText}>Start Challenge</Text>
        </TouchableOpacity>
        {onCancel && (
          <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        )}
        {completed && (
          <View style={styles.resultContainer}>
            <Text style={styles.resultText}>
              Response time: {responseTimeMs}ms{tooFast ? ' — Too fast!' : ''}
            </Text>
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#1a3c5a" />
      <Text style={styles.instruction}>
        {ACTION_LABELS[challenge.action] || challenge.action}
      </Text>
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => completeChallenge(true)}
        >
          <Text style={styles.buttonText}>Complete</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.retryButton]}
          onPress={() => completeChallenge(false)}
        >
          <Text style={styles.buttonText}>Retry / Fail</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#f3f4f6',
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748b',
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  instruction: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1f2937',
    marginVertical: 20,
    textAlign: 'center',
  },
  startButton: {
    backgroundColor: '#1a3c5a',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  cancelButton: {
    marginTop: 14,
    padding: 10,
  },
  cancelText: {
    color: '#64748b',
    fontSize: 14,
  },
  buttonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
    width: '100%',
  },
  button: {
    backgroundColor: '#1a3c5a',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    flex: 1,
    alignItems: 'center',
  },
  retryButton: {
    backgroundColor: '#64748b',
  },
  resultContainer: {
    marginTop: 20,
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    alignItems: 'center',
  },
  resultText: {
    fontSize: 14,
    color: '#4b5563',
  },
});
