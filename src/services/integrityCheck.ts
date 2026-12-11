const VIRTUAL_CAMERA_SIGNATURES = [
  'manycam',
  'obs',
  'snap camera',
  'ip webcam',
  'droidcam',
  'virtual camera',
  'fake camera',
  'emulator',
  'qemu',
  'goldfish',
  'sdk_gphone',
  'android-sdk',
];

export function checkVirtualCamera(deviceLabel: string): {
  flagged: boolean;
  signatures: string[];
} {
  const label = deviceLabel.toLowerCase();
  const found = VIRTUAL_CAMERA_SIGNATURES.filter((sig) => label.includes(sig));
  return {
    flagged: found.length > 0,
    signatures: found,
  };
}

export function checkTelemetry(telemetry: {
  isEmulator?: boolean;
  debuggerAttached?: boolean;
  androidId?: string;
}): { flagged: boolean; flags: string[] } {
  const flags: string[] = [];

  if (telemetry.isEmulator) flags.push('emulator_detected');
  if (telemetry.debuggerAttached) flags.push('debugger_attached');
  if (telemetry.androidId && telemetry.androidId.toLowerCase().includes('sdk')) {
    flags.push('sdk_android_id');
  }

  return { flagged: flags.length > 0, flags };
}
