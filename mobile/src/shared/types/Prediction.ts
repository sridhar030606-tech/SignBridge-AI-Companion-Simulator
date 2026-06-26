export type PredictionStatus = "ACCEPTED" | "SUGGESTION" | "UNKNOWN";

export interface Prediction {
  label: string;
  confidence: number;
  status: PredictionStatus;
  latencyMs: number;
}
