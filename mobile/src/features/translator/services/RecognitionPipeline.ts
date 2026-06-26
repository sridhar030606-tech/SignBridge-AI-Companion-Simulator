import { MediaPipeBridge } from "../../../native/MediaPipeBridge";
import { TensorFlowBridge } from "../../../native/TensorFlowBridge";
import { normalizeLandmarks } from "../../../shared/utils/landmarkNormalization";
import { PredictionBuffer } from "../../../shared/utils/predictionBuffer";
import { getPredictionStatus } from "../../../shared/utils/confidenceEngine";
import { useTranslationStore } from "../../../store/translationStore";
import { useCameraStore } from "../../../store/cameraStore";
import { HistoryRepository } from "../../../database/repositories/HistoryRepository";
import { useHistoryStore } from "../../../store/historyStore";

export class RecognitionPipeline {
  private static instance: RecognitionPipeline | null = null;
  private predictionBuffer = new PredictionBuffer();

  private constructor() {}

  public static getInstance(): RecognitionPipeline {
    if (!RecognitionPipeline.instance) {
      RecognitionPipeline.instance = new RecognitionPipeline();
    }
    return RecognitionPipeline.instance;
  }

  /**
   * Processes a camera frame through the entire machine learning pipeline.
   */
  public async processFrame(frameData: string): Promise<void> {
    const start = Date.now();
    const cameraStore = useCameraStore.getState();
    const translationStore = useTranslationStore.getState();
    const historyStore = useHistoryStore.getState();

    try {
      // 1. Hand detection & coordinate extraction via MediaPipe
      const landmarks = await MediaPipeBridge.extractLandmarks(frameData);
      
      if (!landmarks || landmarks.length !== 21) {
        cameraStore.setLatencyMs(Date.now() - start);
        return; // No hand detected in frame, skip inference
      }

      // 2. Mathematically normalize coordinates relative to wrist and scale
      const featureVector = normalizeLandmarks(landmarks);

      // 3. TFLite Classifier Inference
      const { label, confidence } = await TensorFlowBridge.runInference(featureVector);

      // 4. Update rolling prediction queue (8 frames majority vote)
      this.predictionBuffer.push(label, confidence);
      const stable = this.predictionBuffer.getStablePrediction();

      // 5. Confidence state checks
      const status = getPredictionStatus(stable.confidence);

      // 6. Push final accepted translations to state & history DB
      if (status === "ACCEPTED" && translationStore.currentTranslation !== stable.label) {
        // Update state
        const sentence = translationStore.currentTranslation 
          ? `${translationStore.currentTranslation} ${stable.label}`
          : stable.label;
          
        translationStore.setCurrentTranslation(sentence);
        translationStore.setCurrentConfidence(stable.confidence);
        translationStore.setCurrentStatus("ACCEPTED");

        // Save to SQLite
        const logged = await HistoryRepository.save(stable.label, stable.confidence);
        historyStore.addRecord(logged);
      } else {
        // Update suggestion/unknown details
        translationStore.setCurrentConfidence(stable.confidence);
        translationStore.setCurrentStatus(status);
      }

      // Update system metrics
      cameraStore.setLatencyMs(Date.now() - start);
    } catch (err) {
      console.error("Frame recognition pipeline execution error:", err);
    }
  }

  public reset(): void {
    this.predictionBuffer.clear();
  }
}
