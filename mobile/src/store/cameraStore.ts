import { create } from "zustand";

interface CameraState {
  isActive: boolean;
  setIsActive: (val: boolean) => void;
  hasPermission: boolean;
  setHasPermission: (val: boolean) => void;
  fps: number;
  setFps: (val: number) => void;
  latencyMs: number;
  setLatencyMs: (val: number) => void;
}

export const useCameraStore = create<CameraState>((set) => ({
  isActive: false,
  setIsActive: (val) => set({ isActive: val }),
  hasPermission: false,
  setHasPermission: (val) => set({ hasPermission: val }),
  fps: 30,
  setFps: (val) => set({ fps: val }),
  latencyMs: 32,
  setLatencyMs: (val) => set({ latencyMs: val }),
}));
