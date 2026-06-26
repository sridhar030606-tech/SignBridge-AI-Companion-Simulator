import { Landmark } from "../types/Landmark";

/**
 * Normalizes 21 3D landmarks relative to wrist and scales them using
 * the distance between the wrist (index 0) and middle finger tip (index 12).
 * Returns a flat vector of 63 floats (x1, y1, z1, ..., x21, y21, z21).
 */
export function normalizeLandmarks(landmarks: Landmark[]): number[] {
  if (landmarks.length !== 21) {
    throw new Error(`Expected exactly 21 landmarks, received ${landmarks.length}`);
  }

  // 1. Origin translation relative to wrist [0]
  const wrist = landmarks[0];
  const translated = landmarks.map((pt) => ({
    x: pt.x - wrist.x,
    y: pt.y - wrist.y,
    z: pt.z - wrist.z,
  }));

  // 2. Compute wrist-to-middle-finger-tip [12] distance as scaling reference
  const tip = translated[12];
  const scale = Math.sqrt(tip.x * tip.x + tip.y * tip.y + tip.z * tip.z);

  // 3. Scale coordinates
  const normalizedVector: number[] = [];
  const scaleFactor = scale > 0.00001 ? scale : 1.0;

  for (const pt of translated) {
    normalizedVector.push(pt.x / scaleFactor);
    normalizedVector.push(pt.y / scaleFactor);
    normalizedVector.push(pt.z / scaleFactor);
  }

  return normalizedVector;
}
