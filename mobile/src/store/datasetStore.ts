import { create } from "zustand";
import { GestureSample } from "../shared/types/GestureSample";

interface DatasetState {
  currentLabel: string;
  setCurrentLabel: (label: string) => void;
  recordedSamples: GestureSample[];
  setRecordedSamples: (samples: GestureSample[]) => void;
  addSample: (sample: GestureSample) => void;
  clearSamples: () => void;
}

export const useDatasetStore = create<DatasetState>((set) => ({
  currentLabel: "HELLO",
  setCurrentLabel: (label) => set({ currentLabel: label }),
  recordedSamples: [],
  setRecordedSamples: (samples) => set({ recordedSamples: samples }),
  addSample: (sample) =>
    set((state) => ({
      recordedSamples: [sample, ...state.recordedSamples],
    })),
  clearSamples: () => set({ recordedSamples: [] }),
}));
