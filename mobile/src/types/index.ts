/**
 * TypeScript Interfaces for SignBridge Mobile Application
 */

export interface Landmark {
  x: number;
  y: number;
  z: number;
}

export interface TranslationHistoryItem {
  id: number;
  gesture: string;
  translation: string;
  confidence: number;
  created_at: string;
}

export interface GestureSampleItem {
  id: number;
  label: string;
  landmarks: string; // Serialized string of 21 x,y,z landmarks (63 values)
  created_at: string;
}

export interface CalibrationSettings {
  minConfidence: number;
  executionDelegate: "CPU" | "GPU" | "NPU";
  debounceFrames: number;
  hapticEnabled: boolean;
}

export interface SessionItem {
  id: number;
  name: string;
  created_at: string;
}

export interface SystemTelemetry {
  fps: number;
  latencyMs: number;
  cpuTemp: number;
  peakRamMb: number;
}
