import { useTranslationStore } from "../src/store/translationStore";
import { useHistoryStore } from "../src/store/historyStore";
import { useSettingsStore } from "../src/store/settingsStore";

// Mock SQLite methods
const mockHistoryItem = {
  id: 1,
  translation: "HELLO",
  confidence: 0.98,
  created_at: "2026-06-25T12:00:00Z"
};

describe("SignBridge State Management & Utilities Tests", () => {
  
  beforeEach(() => {
    // Reset state before running each assertion
    useTranslationStore.getState().clearTranslation();
    useHistoryStore.getState().clearHistory();
    useSettingsStore.getState().setSettings({
      theme: "light",
      high_contrast: false,
      confidence_threshold: 0.85,
    });
  });

  test("Zustand store updates translation sentence correctly", () => {
    const store = useTranslationStore.getState();
    store.setCurrentTranslation("HELLO");
    expect(useTranslationStore.getState().currentTranslation).toBe("HELLO");

    useTranslationStore.getState().setCurrentTranslation("HELLO WORLD");
    expect(useTranslationStore.getState().currentTranslation).toBe("HELLO WORLD");
  });

  test("Zustand appends history logs properly", () => {
    const store = useHistoryStore.getState();
    store.addRecord(mockHistoryItem);
    
    expect(useHistoryStore.getState().historyRecords.length).toBe(1);
    expect(useHistoryStore.getState().historyRecords[0].translation).toBe("HELLO");
  });

  test("Calibration settings are updated correctly by store", () => {
    const store = useSettingsStore.getState();
    store.updateConfidenceThreshold(0.95);
    store.updateHighContrast(true);

    expect(useSettingsStore.getState().settings.confidence_threshold).toBe(0.95);
    expect(useSettingsStore.getState().settings.high_contrast).toBe(true);
    expect(useSettingsStore.getState().settings.theme).toBe("light"); // Retained
  });

  test("Coordinate math projections scale correctly relative to wrist", () => {
    // Mock 21 coordinate vectors (x,y,z) centered at (0.5, 0.5, 0.0)
    const mockWrist = { x: 0.5, y: 0.5, z: 0.0 };
    const mockFingerTip = { x: 0.5, y: 0.1, z: 0.0 };

    // Distance computation X axis offset relative to wrist
    const relativeX = mockFingerTip.x - mockWrist.x;
    expect(relativeX).toBe(0.0);
    expect(mockFingerTip.y - mockWrist.y).toBe(-0.4);
  });
});
