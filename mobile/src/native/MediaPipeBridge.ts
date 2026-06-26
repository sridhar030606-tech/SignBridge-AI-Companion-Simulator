import { NativeModules } from "react-native";
import { Landmark } from "../shared/types/Landmark";

const { MediaPipeModule } = NativeModules;

export const MediaPipeBridge = {
  /**
   * Invokes native MediaPipe hand landmark extraction.
   * Resolves to an array of 21 3D landmarks.
   */
  async extractLandmarks(frameData: string): Promise<Landmark[]> {
    return new Promise((resolve, reject) => {
      // Stub interface calling native Java Android compiler modules
      if (!MediaPipeModule) {
        // Fallback to simulated landmarks if executing in sandbox emulator
        const mock: Landmark[] = Array.from({ length: 21 }, () => ({
          x: Math.random() * 0.8 + 0.1,
          y: Math.random() * 0.8 + 0.1,
          z: Math.random() * 0.2 - 0.1,
        }));
        resolve(mock);
        return;
      }

      MediaPipeModule.extractLandmarks(frameData, (error: any, result: number[]) => {
        if (error) {
          reject(error);
        } else {
          // Re-structure flat array to Landmark array
          const landmarks: Landmark[] = [];
          for (let i = 0; i < 21; i++) {
            landmarks.push({
              x: result[i * 3],
              y: result[i * 3 + 1],
              z: result[i * 3 + 2],
            });
          }
          resolve(landmarks);
        }
      });
    });
  }
};
export default MediaPipeBridge;
