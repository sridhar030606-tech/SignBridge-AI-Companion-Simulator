import { PredictionStatus } from "../types/Prediction";

/**
 * Maps gesture recognition confidence into strict usability states:
 * - >= 90: ACCEPTED
 * - >= 70 and < 90: SUGGESTION
 * - < 70: UNKNOWN
 */
export function getPredictionStatus(confidence: number): PredictionStatus {
  const score = confidence * 100;
  if (score >= 90) {
    return "ACCEPTED";
  } else if (score >= 70) {
    return "SUGGESTION";
  } else {
    return "UNKNOWN";
  }
}
