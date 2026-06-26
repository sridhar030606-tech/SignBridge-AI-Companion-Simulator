import { PredictionBuffer } from "../src/shared/utils/predictionBuffer";

describe("PredictionBuffer Tests", () => {
  let buffer: PredictionBuffer;

  beforeEach(() => {
    buffer = new PredictionBuffer();
  });

  test("Should identify the majority class in a rolling buffer of 8", () => {
    // Push majority label "YES" (5 times) and minority "HELLO" (3 times)
    buffer.push("YES", 0.95);
    buffer.push("YES", 0.96);
    buffer.push("HELLO", 0.88);
    buffer.push("YES", 0.92);
    buffer.push("HELLO", 0.85);
    buffer.push("YES", 0.94);
    buffer.push("HELLO", 0.89);
    buffer.push("YES", 0.93);

    const stable = buffer.getStablePrediction();
    expect(stable.label).toBe("YES");
    // Average of 0.95, 0.96, 0.92, 0.94, 0.93 = 0.94
    expect(stable.confidence).toBe(0.94);
  });

  test("Should rotate queue and evict oldest prediction after size 8", () => {
    // Fill queue with 8 "YES" entries
    for (let i = 0; i < 8; i++) {
      buffer.push("YES", 0.9);
    }
    // Push 8 "HELLO" entries
    for (let i = 0; i < 8; i++) {
      buffer.push("HELLO", 0.95);
    }

    const stable = buffer.getStablePrediction();
    expect(stable.label).toBe("HELLO");
    expect(stable.confidence).toBe(0.95);
  });
});
