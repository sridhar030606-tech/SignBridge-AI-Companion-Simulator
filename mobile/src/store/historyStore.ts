import { create } from "zustand";
import { Translation } from "../shared/types/Translation";

interface HistoryState {
  historyRecords: Translation[];
  setHistoryRecords: (records: Translation[]) => void;
  addRecord: (record: Translation) => void;
  removeRecord: (id: number) => void;
  clearHistory: () => void;
}

export const useHistoryStore = create<HistoryState>((set) => ({
  historyRecords: [],
  setHistoryRecords: (records) => set({ historyRecords: records }),
  addRecord: (record) =>
    set((state) => ({
      historyRecords: [record, ...state.historyRecords],
    })),
  removeRecord: (id) =>
    set((state) => ({
      historyRecords: state.historyRecords.filter((r) => r.id !== id),
    })),
  clearHistory: () => set({ historyRecords: [] }),
}));
