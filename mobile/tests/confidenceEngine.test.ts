import { getPredictionStatus } from "../src/shared/utils/confidenceEngine";

describe("ConfidenceEngine Tests", () => {
  test("Should classify prediction state correctly based on confidence", () => {
    expect(getPredictionStatus(0.95)).toBe("ACCEPTED");
    expect(getPredictionStatus(0.90)).toBe("ACCEPTED");
    expect(getPredictionStatus(0.85)).toBe("SUGGESTION");
    expect(getPredictionStatus(0.70)).toBe("SUGGESTION");
    expect(getPredictionStatus(0.65)).toBe("UNKNOWN");
    expect(getPredictionStatus(0.40)).toBe("UNKNOWN");
  });
});
