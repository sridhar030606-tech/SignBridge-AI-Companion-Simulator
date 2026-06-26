import { normalizeLandmarks } from "../src/shared/utils/landmarkNormalization";
import { Landmark } from "../src/shared/types/Landmark";

describe("LandmarkNormalization Tests", () => {
  test("Should shift coordinates to wrist origin and scale linearly", () => {
    // Mock landmarks where wrist is [0.5, 0.5, 0.0] and middle finger tip is [0.5, 0.9, 0.0]
    const landmarks: Landmark[] = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5, z: 0.0 }));
    // Wrist
    landmarks[0] = { x: 0.5, y: 0.5, z: 0.0 };
    // Middle Tip
    landmarks[12] = { x: 0.5, y: 0.9, z: 0.0 };

    const normalized = normalizeLandmarks(landmarks);
    
    // Wrist joint index [0] in output should be centered at (0,0,0)
    expect(normalized[0]).toBe(0);
    expect(normalized[1]).toBe(0);
    expect(normalized[2]).toBe(0);

    // Scaling factor (distance wrist to middle tip is 0.4)
    // Relative position of middle tip before scaling: x=0, y=0.4, z=0
    // After dividing by 0.4: x=0, y=1, z=0
    expect(normalized[12 * 3]).toBe(0);
    expect(normalized[12 * 3 + 1]).toBe(1);
    expect(normalized[12 * 3 + 2]).toBe(0);
  });
});
