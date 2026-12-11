import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';

export type LivenessAction =
  | 'blink'
  | 'smile'
  | 'turn_head_left'
  | 'turn_head_right'
  | 'nod'
  | 'open_mouth'
  | 'raise_eyebrows';

interface LivenessChallengeProps {
  challenge: {
    challengeId: string;
    action: LivenessAction;
    alternatives: string[];
    minResponseMs: number;
    timeoutMs: number;
  };
  onComplete: (result: {
    passed: boolean;
    responseTimeMs: number;
    action: LivenessAction;
  }) => void;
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
}: LivenessChallengeProps): JSX.Element {
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [responseTimeMs, setResponseTimeMs] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startChallenge = useCallback(() => {
    setStarted(true);
    setStartTime(Date.now());
    setError(null);
  }, []);

  const completeChallenge = useCallback((passed: boolean) => {
    if (!startTime) return;
    const endTime = Date.now();
    const rt = endTime - startTime;
    setResponseTimeMs(rt);
    setCompleted(true);

    onComplete({
      passed,
      responseTimeMs: rt,
      action: challenge.action,
    });
  }, [startTime, challenge.action, onComplete]);

  const handlePass = useCallback(() => {
    completeChallenge(true);
  }, [completeChallenge]);

  const handleFail = useCallback(() => {
    completeChallenge(false);
  }, [completeChallenge]);

  const tooFast = responseTimeMs > 0 && responseTimeMs < challenge.minResponseMs;

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }

  if (!started) {
    return (
      <View style={styles.container}>
        <Text style={styles.instruction}>
          Get ready: {ACTION_LABELS[challenge.action]}
        </Text>
        <TouchableOpacity
          style={styles.startButton}
          onPress={startChallenge}
          disabled={completed}
        >
          <Text style={styles.buttonText}>Start Challenge</Text>
        </TouchableOpacity>
        {completed && (
          <View style={styles.resultContainer}>
            <Text style={styles.resultText}>
              Response time: {responseTimeMs}ms
              {tooFast ? ' — Too fast!' : ''}
            </Text>
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#1a3c5a" />
      <Text style={styles.instruction}>{ACTION_LABELS[challenge.action]}</Text>
      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.button} onPress={handlePass}>
          <Text style={styles.buttonText}>Pass</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={handleFail}>
          <Text style={styles.buttonText}>Retry</Text>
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
  instruction: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 24,
    textAlign: 'center',
  },
  startButton: {
    backgroundColor: '#1a3c5a',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  button: {
    backgroundColor: '#1a3c5a',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    flex: 1,
    alignItems: 'center',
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
  errorText: {
    color: '#dc2626',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 12,
  },
});