import { create } from "zustand";
import { PredictionStatus } from "../shared/types/Prediction";

interface TranslationState {
  currentTranslation: string;
  setCurrentTranslation: (text: string) => void;
  currentConfidence: number;
  setCurrentConfidence: (val: number) => void;
  currentStatus: PredictionStatus;
  setCurrentStatus: (status: PredictionStatus) => void;
  clearTranslation: () => void;
}

export const useTranslationStore = create<TranslationState>((set) => ({
  currentTranslation: "",
  setCurrentTranslation: (text) => set({ currentTranslation: text }),
  currentConfidence: 0.0,
  setCurrentConfidence: (val) => set({ currentConfidence: val }),
  currentStatus: "UNKNOWN",
  setCurrentStatus: (status) => set({ currentStatus: status }),
  clearTranslation: () => set({ currentTranslation: "", currentConfidence: 0, currentStatus: "UNKNOWN" }),
}));
