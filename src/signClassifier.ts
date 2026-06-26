/**
 * SignBridge — Browser-side Sign Language Classifier
 * 
 * Loads a TensorFlow.js CNN model trained on Sign Language MNIST
 * and classifies 28×28 grayscale hand images into ASL alphabet letters.
 * 
 * 24 classes: A–Y (excluding J and Z which require motion)
 */

// Label index → letter mapping (matches training script)
const LABEL_MAP: string[] = [];
let idx = 0;
for (let i = 0; i < 26; i++) {
  if (i === 9 || i === 25) continue; // Skip J (9) and Z (25)
  LABEL_MAP[idx] = String.fromCharCode(65 + i);
  idx++;
}

// All supported letters for reference
export const SUPPORTED_LETTERS = LABEL_MAP; // ['A','B','C','D','E','F','G','H','I','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y']

// TF.js model reference
let model: any = null;
let isLoading = false;

/**
 * Load the TensorFlow.js model from the public directory.
 * Call this once when webcam starts.
 */
export async function loadSignModel(): Promise<boolean> {
  if (model) return true;
  if (isLoading) return false;

  isLoading = true;
  try {
    const tf = (window as any).tf;
    if (!tf) {
      console.error("TensorFlow.js not loaded. Add the TF.js script to index.html");
      return false;
    }
    model = await tf.loadLayersModel("/model/model.json");
    console.log("✅ Sign Language CNN model loaded successfully");
    return true;
  } catch (err) {
    console.error("❌ Failed to load sign language model:", err);
    return false;
  } finally {
    isLoading = false;
  }
}

/**
 * Check if the model is loaded and ready for inference.
 */
export function isModelReady(): boolean {
  return model !== null;
}

/**
 * Classify a hand image region from the webcam canvas.
 * 
 * @param videoElement - The video element with the webcam feed
 * @param handBbox - Bounding box of the hand from MediaPipe [xMin, yMin, xMax, yMax] normalized 0-1
 * @returns Letter prediction with confidence, or null if model not ready
 */
export async function classifyHandImage(
  videoElement: HTMLVideoElement,
  handBbox: { xMin: number; yMin: number; xMax: number; yMax: number }
): Promise<{ letter: string; confidence: number; allPredictions: number[] } | null> {
  if (!model) return null;

  const tf = (window as any).tf;
  if (!tf) return null;

  try {
    // Create a temporary canvas to extract the hand region
    const canvas = document.createElement("canvas");
    canvas.width = 28;
    canvas.height = 28;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const vw = videoElement.videoWidth;
    const vh = videoElement.videoHeight;

    // Calculate the crop region in pixel coordinates
    // Add some padding around the bounding box
    const pad = 0.08;
    const x = Math.max(0, (handBbox.xMin - pad) * vw);
    const y = Math.max(0, (handBbox.yMin - pad) * vh);
    const w = Math.min(vw - x, (handBbox.xMax - handBbox.xMin + 2 * pad) * vw);
    const h = Math.min(vh - y, (handBbox.yMax - handBbox.yMin + 2 * pad) * vh);

    // Draw the cropped hand region, resized to 28x28
    ctx.drawImage(videoElement, x, y, w, h, 0, 0, 28, 28);

    // Convert to grayscale
    const imageData = ctx.getImageData(0, 0, 28, 28);
    const grayscale = new Float32Array(28 * 28);
    for (let i = 0; i < 28 * 28; i++) {
      const r = imageData.data[i * 4];
      const g = imageData.data[i * 4 + 1];
      const b = imageData.data[i * 4 + 2];
      // Standard luminance formula
      grayscale[i] = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0;
    }

    // Create tensor: [1, 28, 28, 1]
    const inputTensor = tf.tensor4d(grayscale, [1, 28, 28, 1]);

    // Run inference
    const predictions = model.predict(inputTensor) as any;
    const probabilities: number[] = await predictions.data();

    // Clean up tensors
    inputTensor.dispose();
    predictions.dispose();

    // Find top prediction
    let maxIdx = 0;
    let maxProb = 0;
    for (let i = 0; i < probabilities.length; i++) {
      if (probabilities[i] > maxProb) {
        maxProb = probabilities[i];
        maxIdx = i;
      }
    }

    return {
      letter: LABEL_MAP[maxIdx] || "?",
      confidence: maxProb,
      allPredictions: Array.from(probabilities),
    };
  } catch (err) {
    console.error("Classification error:", err);
    return null;
  }
}

/**
 * Calculate the bounding box of a hand from MediaPipe landmarks.
 * Returns normalized coordinates [0-1].
 */
export function getHandBoundingBox(
  landmarks: { x: number; y: number; z: number }[] | [number, number, number][]
): { xMin: number; yMin: number; xMax: number; yMax: number } {
  let xMin = 1, yMin = 1, xMax = 0, yMax = 0;

  for (const lm of landmarks) {
    const x = Array.isArray(lm) ? lm[0] : lm.x;
    const y = Array.isArray(lm) ? lm[1] : lm.y;
    if (x < xMin) xMin = x;
    if (x > xMax) xMax = x;
    if (y < yMin) yMin = y;
    if (y > yMax) yMax = y;
  }

  return { xMin, yMin, xMax, yMax };
}

/**
 * Get letter description for the vocabulary tab.
 */
export function getLetterDescription(letter: string): string {
  const descriptions: Record<string, string> = {
    A: "Fist with thumb resting alongside, pointing up",
    B: "Flat palm, 4 fingers straight up, thumb folded across",
    C: "Fingers curved in a C/crescent shape",
    D: "Index up, others form O with thumb",
    E: "All fingers bent, tips touching palm",
    F: "Index + thumb circle, 3 fingers extended",
    G: "Index and thumb extended sideways",
    H: "Index + middle extended horizontally",
    I: "Pinky extended, all others in fist",
    K: "Index up, middle diagonal, thumb between",
    L: "Index up, thumb sideways — L shape",
    M: "Three fingers folded over thumb",
    N: "Two fingers folded over thumb",
    O: "All fingertips touch thumb — O circle",
    P: "Like K but pointing downward",
    Q: "Like G but pointing downward",
    R: "Index and middle crossed, extended up",
    S: "Closed fist, thumb over curled fingers",
    T: "Thumb tucked between index and middle",
    U: "Index + middle straight up together",
    V: "Index + middle spread — peace/V sign",
    W: "Index, middle, ring spread — W shape",
    X: "Index finger hooked/bent at DIP",
    Y: "Thumb + pinky extended, others curled",
  };
  return descriptions[letter] || "ASL alphabet letter";
}
