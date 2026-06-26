import { create } from "zustand";
import { Settings } from "../shared/types/Settings";

interface SettingsState {
  settings: Settings;
  setSettings: (settings: Settings) => void;
  updateTheme: (theme: "light" | "dark") => void;
  updateHighContrast: (highContrast: boolean) => void;
  updateConfidenceThreshold: (threshold: number) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: {
    theme: "light",
    high_contrast: false,
    confidence_threshold: 0.85,
  },
  setSettings: (settings) => set({ settings }),
  updateTheme: (theme) =>
    set((state) => ({
      settings: { ...state.settings, theme },
    })),
  updateHighContrast: (high_contrast) =>
    set((state) => ({
      settings: { ...state.settings, high_contrast },
    })),
  updateConfidenceThreshold: (confidence_threshold) =>
    set((state) => ({
      settings: { ...state.settings, confidence_threshold },
    })),
}));
