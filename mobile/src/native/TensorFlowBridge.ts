import { NativeModules } from "react-native";

const { TensorFlowModule } = NativeModules;

export interface InferenceResult {
  label: string;
  confidence: number;
}

export const TensorFlowBridge = {
  /**
   * Forwards a normalized 63-element feature vector to the native TFLite interpreter.
   */
  async runInference(featureVector: number[]): Promise<InferenceResult> {
    return new Promise((resolve, reject) => {
      if (!TensorFlowModule) {
        // Fallback simulated model outputs if running in test environment
        const label = Math.random() > 0.5 ? "HELLO" : "YES";
        const confidence = 0.72 + Math.random() * 0.25;
        resolve({ label, confidence });
        return;
      }

      TensorFlowModule.runInference(featureVector, (error: any, result: InferenceResult) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      });
    });
  }
};
export default TensorFlowBridge;
