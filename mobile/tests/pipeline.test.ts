jest.mock("react-native-op-sqlite", () => ({
  open: jest.fn().mockReturnValue({
    execute: jest.fn().mockReturnValue({
      rows: { length: 0, item: () => null },
      insertId: 1,
    }),
  }),
}), { virtual: true });

import { RecognitionPipeline } from "../src/features/translator/services/RecognitionPipeline";
import { useTranslationStore } from "../src/store/translationStore";
import { TensorFlowBridge } from "../src/native/TensorFlowBridge";

describe("RecognitionPipeline Integration Tests", () => {
  beforeEach(() => {
    useTranslationStore.getState().clearTranslation();
    RecognitionPipeline.getInstance().reset();
    jest.spyOn(TensorFlowBridge, "runInference").mockResolvedValue({
      label: "HELLO",
      confidence: 0.95,
    });
  });

  test("Should execute mock end-to-end frames processing", async () => {
    const pipeline = RecognitionPipeline.getInstance();
    
    // Process multiple mock frame data strings to trigger a stable accepted gesture
    for (let i = 0; i < 8; i++) {
      await pipeline.processFrame("mock_frame_data");
    }

    const state = useTranslationStore.getState();
    // Default mock outputs in TensorFlowBridge return "HELLO" or "YES"
    expect(state.currentStatus).toBe("ACCEPTED");
    expect(state.currentTranslation).not.toBe("");
  });
});
