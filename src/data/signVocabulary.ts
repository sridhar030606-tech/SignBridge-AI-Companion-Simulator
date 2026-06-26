/**
 * SignBridge – Sign Language MNIST Class Definitions
 *
 * Dataset: https://www.kaggle.com/datasets/datamunge/sign-language-mnist
 * Classes: 24 ASL letters (A–Z excluding J and Z, which require motion)
 *
 * MediaPipe Hands landmark indices:
 *   0=Wrist | 1-4=Thumb(CMC,MCP,IP,Tip) | 5-8=Index(MCP,PIP,DIP,Tip)
 *   9-12=Middle | 13-16=Ring | 17-20=Pinky
 *
 * Classifier uses geometric features (extension ratios + curl + angles),
 * NOT raw coordinates, so it is scale/position/hand-size invariant.
 */

export interface SignClass {
  label: string;          // Single letter or word
  mnistClass: number | null; // MNIST dataset class index (0-23, null for non-alphabet)
  category: "Alphabet" | "Phrases" | "Numbers";
  difficulty: "Easy" | "Medium" | "Hard";
  emoji: string;
  description: string;
  // Geometric feature targets for rule-based classifier:
  // [thumbExt, indexExt, middleExt, ringExt, pinkyExt] 0=curled 1=extended
  fingerStates: [number, number, number, number, number];
  // Additional disambiguation hints
  notes: string;
  // Representative 3D landmark coordinates for 3D skeleton preview
  coordinates: [number, number, number][];
}

// MNIST class mapping: label → index (J=9, Z=25 are excluded → classes 0–23)
// Class 0=A, 1=B, 2=C, 3=D, 4=E, 5=F, 6=G, 7=H, 8=I, 9=K, 10=L
// 11=M, 12=N, 13=O, 14=P, 15=Q, 16=R, 17=S, 18=T, 19=U, 20=V, 21=W, 22=X, 23=Y

export const mnistSignClasses: SignClass[] = [
  // ───────────────────────────────────────────────────────────────────────────
  // ALPHABET A–Z (excluding J, Z) — exactly matching MNIST 24 classes
  // ───────────────────────────────────────────────────────────────────────────
  {
    label: "A", mnistClass: 0, category: "Alphabet", difficulty: "Easy", emoji: "🤜",
    description: "Fist, thumb up along side of index finger",
    fingerStates: [1, 0, 0, 0, 0],
    notes: "Thumb extended sideways; all fingers tightly curled",
    coordinates: [
      [0.50,0.82,0.0],[0.36,0.76,-0.04],[0.28,0.67,-0.08],[0.22,0.57,-0.10],[0.20,0.48,-0.12],
      [0.42,0.54,-0.05],[0.42,0.63,0.0],[0.42,0.70,0.04],[0.42,0.76,0.07],
      [0.48,0.54,-0.05],[0.48,0.63,0.0],[0.48,0.70,0.04],[0.48,0.76,0.07],
      [0.54,0.55,-0.05],[0.54,0.64,0.0],[0.54,0.71,0.04],[0.54,0.77,0.07],
      [0.60,0.57,-0.05],[0.60,0.66,0.0],[0.60,0.73,0.04],[0.60,0.79,0.07],
    ]
  },
  {
    label: "B", mnistClass: 1, category: "Alphabet", difficulty: "Easy", emoji: "✋",
    description: "Flat palm, 4 fingers up, thumb folded across",
    fingerStates: [0, 1, 1, 1, 1],
    notes: "All four fingers extended straight up, thumb tucked across palm",
    coordinates: [
      [0.50,0.85,0.0],[0.44,0.76,-0.05],[0.40,0.68,-0.08],[0.43,0.62,-0.12],[0.46,0.58,-0.15],
      [0.44,0.50,-0.05],[0.44,0.37,-0.12],[0.44,0.26,-0.20],[0.44,0.15,-0.28],
      [0.49,0.48,-0.05],[0.49,0.35,-0.12],[0.49,0.24,-0.20],[0.49,0.13,-0.28],
      [0.54,0.49,-0.05],[0.54,0.36,-0.12],[0.54,0.25,-0.20],[0.54,0.14,-0.28],
      [0.59,0.51,-0.05],[0.59,0.39,-0.12],[0.59,0.28,-0.20],[0.59,0.17,-0.28],
    ]
  },
  {
    label: "C", mnistClass: 2, category: "Alphabet", difficulty: "Medium", emoji: "🌙",
    description: "C-shaped curve, all fingers curved to form crescent",
    fingerStates: [0.5, 0.5, 0.5, 0.5, 0.5],
    notes: "All fingers partially curved, forming a C shape facing right",
    coordinates: [
      [0.50,0.80,0.0],[0.34,0.72,-0.05],[0.26,0.65,-0.10],[0.23,0.58,-0.15],[0.25,0.52,-0.20],
      [0.42,0.48,-0.05],[0.38,0.38,-0.12],[0.38,0.30,-0.20],[0.44,0.26,-0.25],
      [0.48,0.46,-0.05],[0.44,0.36,-0.12],[0.44,0.28,-0.20],[0.50,0.24,-0.25],
      [0.54,0.47,-0.05],[0.50,0.37,-0.12],[0.50,0.29,-0.20],[0.56,0.25,-0.25],
      [0.60,0.50,-0.05],[0.57,0.40,-0.12],[0.57,0.32,-0.20],[0.62,0.28,-0.25],
    ]
  },
  {
    label: "D", mnistClass: 3, category: "Alphabet", difficulty: "Medium", emoji: "☝️",
    description: "Index up, thumb and middle touching forming a circle",
    fingerStates: [0.5, 1, 0, 0, 0],
    notes: "Index fully up, thumb tip touching middle finger to form D shape",
    coordinates: [
      [0.50,0.82,0.0],[0.36,0.74,-0.05],[0.28,0.65,-0.08],[0.26,0.55,-0.10],[0.32,0.48,-0.12],
      [0.42,0.52,-0.05],[0.40,0.40,-0.12],[0.38,0.28,-0.20],[0.37,0.17,-0.28],
      [0.48,0.52,-0.05],[0.48,0.61,0.0],[0.48,0.68,0.04],[0.48,0.73,0.07],
      [0.54,0.54,-0.05],[0.54,0.63,0.0],[0.54,0.70,0.04],[0.54,0.76,0.07],
      [0.60,0.56,-0.05],[0.60,0.65,0.0],[0.60,0.72,0.04],[0.60,0.77,0.07],
    ]
  },
  {
    label: "E", mnistClass: 4, category: "Alphabet", difficulty: "Hard", emoji: "🤚",
    description: "All fingers bent tight, tips touching palm, thumb curled under",
    fingerStates: [0, 0, 0, 0, 0],
    notes: "Distinct from S/A: fingers bent at PIP only, not tightly closed fist",
    coordinates: [
      [0.50,0.82,0.0],[0.38,0.76,-0.04],[0.34,0.70,-0.06],[0.38,0.65,-0.08],[0.42,0.61,-0.10],
      [0.42,0.53,-0.04],[0.40,0.60,0.0],[0.38,0.64,0.03],[0.36,0.66,0.05],
      [0.48,0.52,-0.04],[0.47,0.60,0.0],[0.46,0.64,0.03],[0.45,0.66,0.05],
      [0.54,0.53,-0.04],[0.53,0.61,0.0],[0.52,0.65,0.03],[0.51,0.67,0.05],
      [0.60,0.55,-0.04],[0.59,0.63,0.0],[0.58,0.67,0.03],[0.57,0.69,0.05],
    ]
  },
  {
    label: "F", mnistClass: 5, category: "Alphabet", difficulty: "Medium", emoji: "👌",
    description: "OK sign: index+thumb circle, middle+ring+pinky extended",
    fingerStates: [0.5, 0, 1, 1, 1],
    notes: "Index tip touches thumb tip; other three fingers up",
    coordinates: [
      [0.50,0.82,0.0],[0.36,0.74,-0.05],[0.28,0.66,-0.08],[0.30,0.57,-0.10],[0.36,0.50,-0.12],
      [0.42,0.52,-0.05],[0.40,0.60,0.0],[0.38,0.66,0.03],[0.36,0.52,-0.12],
      [0.48,0.50,-0.05],[0.48,0.38,-0.12],[0.48,0.27,-0.20],[0.48,0.16,-0.28],
      [0.54,0.51,-0.05],[0.54,0.39,-0.12],[0.54,0.28,-0.20],[0.54,0.17,-0.28],
      [0.60,0.53,-0.05],[0.60,0.41,-0.12],[0.60,0.30,-0.20],[0.60,0.19,-0.28],
    ]
  },
  {
    label: "G", mnistClass: 6, category: "Alphabet", difficulty: "Medium", emoji: "👉",
    description: "Index and thumb pointing sideways/forward",
    fingerStates: [0.5, 1, 0, 0, 0],
    notes: "Hand rotated sideways; index and thumb point horizontally",
    coordinates: [
      [0.50,0.70,0.0],[0.38,0.68,-0.04],[0.26,0.65,-0.07],[0.18,0.62,-0.09],[0.10,0.60,-0.11],
      [0.42,0.60,-0.05],[0.30,0.57,-0.10],[0.20,0.55,-0.16],[0.10,0.53,-0.22],
      [0.48,0.62,-0.04],[0.48,0.70,0.0],[0.48,0.76,0.04],[0.48,0.80,0.07],
      [0.54,0.63,-0.04],[0.54,0.71,0.0],[0.54,0.77,0.04],[0.54,0.81,0.07],
      [0.60,0.65,-0.04],[0.60,0.73,0.0],[0.60,0.79,0.04],[0.60,0.83,0.07],
    ]
  },
  {
    label: "H", mnistClass: 7, category: "Alphabet", difficulty: "Medium", emoji: "✌️",
    description: "Index and middle pointing sideways together",
    fingerStates: [0.5, 1, 1, 0, 0],
    notes: "Like G but with two fingers pointing horizontally",
    coordinates: [
      [0.50,0.70,0.0],[0.38,0.68,-0.04],[0.26,0.65,-0.07],[0.18,0.62,-0.09],[0.12,0.60,-0.11],
      [0.42,0.60,-0.05],[0.30,0.56,-0.10],[0.20,0.53,-0.17],[0.10,0.50,-0.24],
      [0.48,0.62,-0.05],[0.36,0.58,-0.10],[0.26,0.55,-0.17],[0.16,0.52,-0.24],
      [0.54,0.63,-0.04],[0.54,0.71,0.0],[0.54,0.77,0.04],[0.54,0.81,0.07],
      [0.60,0.65,-0.04],[0.60,0.73,0.0],[0.60,0.79,0.04],[0.60,0.83,0.07],
    ]
  },
  {
    label: "I", mnistClass: 8, category: "Alphabet", difficulty: "Easy", emoji: "🤙",
    description: "Pinky finger only extended upward",
    fingerStates: [0, 0, 0, 0, 1],
    notes: "Only pinky up; all other fingers curled in fist",
    coordinates: [
      [0.50,0.82,0.0],[0.36,0.74,-0.04],[0.30,0.67,-0.07],[0.34,0.62,-0.10],[0.40,0.59,-0.12],
      [0.42,0.54,-0.05],[0.42,0.63,0.0],[0.42,0.70,0.04],[0.42,0.75,0.07],
      [0.48,0.54,-0.05],[0.48,0.63,0.0],[0.48,0.70,0.04],[0.48,0.75,0.07],
      [0.54,0.55,-0.05],[0.54,0.64,0.0],[0.54,0.71,0.04],[0.54,0.76,0.07],
      [0.60,0.55,-0.05],[0.60,0.43,-0.12],[0.60,0.32,-0.20],[0.60,0.21,-0.28],
    ]
  },
  {
    label: "K", mnistClass: 9, category: "Alphabet", difficulty: "Hard", emoji: "🤞",
    description: "Index up, middle diagonal, thumb between them",
    fingerStates: [0.5, 1, 0.7, 0, 0],
    notes: "Victory sign with thumb sticking out between index and middle",
    coordinates: [
      [0.50,0.82,0.0],[0.36,0.72,-0.05],[0.30,0.63,-0.08],[0.30,0.53,-0.10],[0.34,0.47,-0.12],
      [0.42,0.52,-0.05],[0.40,0.40,-0.12],[0.38,0.28,-0.20],[0.36,0.17,-0.28],
      [0.48,0.52,-0.04],[0.42,0.46,-0.10],[0.36,0.42,-0.16],[0.30,0.40,-0.22],
      [0.54,0.55,-0.05],[0.54,0.64,0.0],[0.54,0.71,0.04],[0.54,0.76,0.07],
      [0.60,0.57,-0.05],[0.60,0.66,0.0],[0.60,0.73,0.04],[0.60,0.78,0.07],
    ]
  },
  {
    label: "L", mnistClass: 10, category: "Alphabet", difficulty: "Easy", emoji: "👆",
    description: "L-shape: index up, thumb pointing sideways",
    fingerStates: [1, 1, 0, 0, 0],
    notes: "Thumb and index both extended at 90° angle to each other",
    coordinates: [
      [0.50,0.80,0.0],[0.38,0.72,-0.04],[0.26,0.64,-0.07],[0.16,0.58,-0.09],[0.08,0.54,-0.11],
      [0.42,0.52,-0.05],[0.40,0.40,-0.12],[0.38,0.28,-0.20],[0.36,0.17,-0.28],
      [0.48,0.54,-0.04],[0.48,0.63,0.0],[0.48,0.70,0.04],[0.48,0.75,0.07],
      [0.54,0.55,-0.04],[0.54,0.64,0.0],[0.54,0.71,0.04],[0.54,0.76,0.07],
      [0.60,0.57,-0.04],[0.60,0.66,0.0],[0.60,0.73,0.04],[0.60,0.78,0.07],
    ]
  },
  {
    label: "M", mnistClass: 11, category: "Alphabet", difficulty: "Hard", emoji: "✊",
    description: "3 fingers draped over tucked thumb",
    fingerStates: [0, 0, 0, 0, 0],
    notes: "Index+middle+ring folded over thumb; pinky curled normally",
    coordinates: [
      [0.50,0.82,0.0],[0.38,0.74,-0.04],[0.34,0.67,-0.06],[0.36,0.61,-0.08],[0.40,0.57,-0.10],
      [0.42,0.52,-0.04],[0.40,0.59,0.0],[0.38,0.64,0.02],[0.36,0.67,0.04],
      [0.48,0.52,-0.04],[0.46,0.59,0.0],[0.44,0.64,0.02],[0.42,0.67,0.04],
      [0.54,0.53,-0.04],[0.52,0.60,0.0],[0.50,0.65,0.02],[0.48,0.68,0.04],
      [0.60,0.56,-0.04],[0.60,0.64,0.0],[0.60,0.70,0.03],[0.60,0.74,0.05],
    ]
  },
  {
    label: "N", mnistClass: 12, category: "Alphabet", difficulty: "Hard", emoji: "✊",
    description: "2 fingers (index+middle) folded over thumb",
    fingerStates: [0, 0, 0, 0, 0],
    notes: "Like M but only 2 fingers draped over thumb",
    coordinates: [
      [0.50,0.82,0.0],[0.38,0.74,-0.04],[0.34,0.67,-0.06],[0.36,0.61,-0.08],[0.40,0.57,-0.10],
      [0.42,0.52,-0.04],[0.40,0.59,0.0],[0.38,0.64,0.02],[0.36,0.67,0.04],
      [0.48,0.52,-0.04],[0.46,0.59,0.0],[0.44,0.64,0.02],[0.42,0.67,0.04],
      [0.54,0.54,-0.04],[0.54,0.63,0.0],[0.54,0.70,0.03],[0.54,0.74,0.05],
      [0.60,0.56,-0.04],[0.60,0.65,0.0],[0.60,0.71,0.03],[0.60,0.75,0.05],
    ]
  },
  {
    label: "O", mnistClass: 13, category: "Alphabet", difficulty: "Medium", emoji: "⭕",
    description: "All fingers curved, tips touching thumb to form O",
    fingerStates: [0.5, 0.5, 0.5, 0.5, 0.5],
    notes: "Rounder than C; thumb tip meets all other fingertips",
    coordinates: [
      [0.50,0.82,0.0],[0.36,0.74,-0.04],[0.28,0.66,-0.07],[0.26,0.57,-0.10],[0.30,0.50,-0.14],
      [0.42,0.52,-0.04],[0.38,0.44,-0.10],[0.34,0.40,-0.14],[0.30,0.50,-0.14],
      [0.48,0.52,-0.04],[0.46,0.44,-0.10],[0.44,0.40,-0.14],[0.40,0.50,-0.14],
      [0.54,0.53,-0.04],[0.52,0.45,-0.10],[0.50,0.41,-0.14],[0.46,0.50,-0.14],
      [0.60,0.55,-0.04],[0.58,0.47,-0.10],[0.56,0.43,-0.14],[0.53,0.51,-0.14],
    ]
  },
  {
    label: "P", mnistClass: 14, category: "Alphabet", difficulty: "Hard", emoji: "👇",
    description: "Like K but hand points downward",
    fingerStates: [0.5, 1, 0.7, 0, 0],
    notes: "Index+middle point downward; thumb out",
    coordinates: [
      [0.50,0.60,0.0],[0.40,0.64,-0.04],[0.32,0.68,-0.07],[0.26,0.72,-0.09],[0.22,0.76,-0.11],
      [0.44,0.68,-0.04],[0.44,0.80,0.0],[0.44,0.90,0.06],[0.44,0.98,0.12],
      [0.50,0.65,-0.04],[0.44,0.72,-0.08],[0.40,0.77,-0.12],[0.36,0.80,-0.16],
      [0.56,0.60,-0.04],[0.56,0.68,0.0],[0.56,0.74,0.03],[0.56,0.78,0.06],
      [0.62,0.62,-0.04],[0.62,0.70,0.0],[0.62,0.76,0.03],[0.62,0.80,0.06],
    ]
  },
  {
    label: "Q", mnistClass: 15, category: "Alphabet", difficulty: "Hard", emoji: "🤏",
    description: "Like G but pointing downward",
    fingerStates: [0.5, 1, 0, 0, 0],
    notes: "Index and thumb point down and forward",
    coordinates: [
      [0.50,0.65,0.0],[0.40,0.68,-0.04],[0.32,0.72,-0.07],[0.26,0.78,-0.09],[0.22,0.84,-0.11],
      [0.44,0.72,-0.05],[0.44,0.82,0.0],[0.44,0.90,0.05],[0.44,0.97,0.10],
      [0.50,0.68,-0.04],[0.50,0.76,0.0],[0.50,0.82,0.04],[0.50,0.87,0.07],
      [0.56,0.63,-0.04],[0.56,0.71,0.0],[0.56,0.77,0.04],[0.56,0.82,0.07],
      [0.62,0.65,-0.04],[0.62,0.73,0.0],[0.62,0.79,0.04],[0.62,0.84,0.07],
    ]
  },
  {
    label: "R", mnistClass: 16, category: "Alphabet", difficulty: "Hard", emoji: "🤞",
    description: "Index and middle crossed, extended upward",
    fingerStates: [0, 1, 1, 0, 0],
    notes: "Index and middle crossed over each other and pointing up",
    coordinates: [
      [0.50,0.82,0.0],[0.36,0.74,-0.04],[0.30,0.66,-0.07],[0.34,0.58,-0.10],[0.40,0.53,-0.12],
      [0.42,0.52,-0.05],[0.40,0.40,-0.12],[0.38,0.28,-0.20],[0.37,0.17,-0.28],
      [0.46,0.52,-0.05],[0.43,0.40,-0.12],[0.41,0.28,-0.20],[0.40,0.17,-0.28],
      [0.54,0.55,-0.04],[0.54,0.64,0.0],[0.54,0.71,0.04],[0.54,0.76,0.07],
      [0.60,0.57,-0.04],[0.60,0.66,0.0],[0.60,0.73,0.04],[0.60,0.78,0.07],
    ]
  },
  {
    label: "S", mnistClass: 17, category: "Alphabet", difficulty: "Easy", emoji: "✊",
    description: "Fist with thumb folded across front of fingers",
    fingerStates: [0.3, 0, 0, 0, 0],
    notes: "Closed fist, thumb wraps across knuckles (different thumb position from A)",
    coordinates: [
      [0.50,0.82,0.0],[0.36,0.74,-0.04],[0.30,0.67,-0.06],[0.34,0.62,-0.08],[0.40,0.58,-0.10],
      [0.42,0.54,-0.05],[0.42,0.63,0.0],[0.42,0.70,0.04],[0.42,0.75,0.07],
      [0.48,0.54,-0.05],[0.48,0.63,0.0],[0.48,0.70,0.04],[0.48,0.75,0.07],
      [0.54,0.55,-0.05],[0.54,0.64,0.0],[0.54,0.71,0.04],[0.54,0.76,0.07],
      [0.60,0.57,-0.05],[0.60,0.66,0.0],[0.60,0.73,0.04],[0.60,0.78,0.07],
    ]
  },
  {
    label: "T", mnistClass: 18, category: "Alphabet", difficulty: "Hard", emoji: "✊",
    description: "Thumb between index and middle in a closed fist",
    fingerStates: [0.4, 0, 0, 0, 0],
    notes: "Fist with thumb tip peeking between index and middle",
    coordinates: [
      [0.50,0.82,0.0],[0.38,0.74,-0.04],[0.34,0.67,-0.06],[0.36,0.59,-0.08],[0.40,0.54,-0.09],
      [0.42,0.52,-0.04],[0.41,0.60,0.0],[0.40,0.66,0.03],[0.39,0.70,0.05],
      [0.48,0.52,-0.04],[0.47,0.60,0.0],[0.46,0.66,0.03],[0.45,0.70,0.05],
      [0.54,0.54,-0.04],[0.54,0.62,0.0],[0.54,0.68,0.03],[0.54,0.72,0.05],
      [0.60,0.56,-0.04],[0.60,0.64,0.0],[0.60,0.70,0.03],[0.60,0.74,0.05],
    ]
  },
  {
    label: "U", mnistClass: 19, category: "Alphabet", difficulty: "Easy", emoji: "✌️",
    description: "Index and middle together extended straight up",
    fingerStates: [0, 1, 1, 0, 0],
    notes: "V sign but fingers stay together (not spread apart)",
    coordinates: [
      [0.50,0.82,0.0],[0.36,0.74,-0.04],[0.30,0.67,-0.07],[0.34,0.60,-0.10],[0.40,0.55,-0.12],
      [0.43,0.52,-0.05],[0.43,0.40,-0.12],[0.43,0.28,-0.20],[0.43,0.17,-0.28],
      [0.49,0.52,-0.05],[0.49,0.40,-0.12],[0.49,0.28,-0.20],[0.49,0.17,-0.28],
      [0.54,0.55,-0.04],[0.54,0.64,0.0],[0.54,0.71,0.04],[0.54,0.76,0.07],
      [0.60,0.57,-0.04],[0.60,0.66,0.0],[0.60,0.73,0.04],[0.60,0.78,0.07],
    ]
  },
  {
    label: "V", mnistClass: 20, category: "Alphabet", difficulty: "Easy", emoji: "✌️",
    description: "Index and middle spread apart in a V/peace sign",
    fingerStates: [0, 1, 1, 0, 0],
    notes: "Like U but fingers spread apart making a clear V shape",
    coordinates: [
      [0.50,0.82,0.0],[0.36,0.74,-0.04],[0.30,0.66,-0.07],[0.34,0.58,-0.10],[0.40,0.53,-0.12],
      [0.42,0.52,-0.05],[0.40,0.40,-0.12],[0.38,0.28,-0.20],[0.36,0.17,-0.28],
      [0.48,0.52,-0.05],[0.48,0.40,-0.12],[0.50,0.28,-0.20],[0.52,0.17,-0.28],
      [0.54,0.55,-0.04],[0.54,0.64,0.0],[0.54,0.71,0.04],[0.54,0.76,0.07],
      [0.60,0.57,-0.04],[0.60,0.66,0.0],[0.60,0.73,0.04],[0.60,0.78,0.07],
    ]
  },
  {
    label: "W", mnistClass: 21, category: "Alphabet", difficulty: "Medium", emoji: "🖖",
    description: "Index, middle, and ring spread in a W/3-finger salute",
    fingerStates: [0, 1, 1, 1, 0],
    notes: "Three fingers up and spread; pinky curled; thumb tucked",
    coordinates: [
      [0.50,0.82,0.0],[0.36,0.74,-0.04],[0.30,0.66,-0.07],[0.34,0.58,-0.10],[0.40,0.53,-0.12],
      [0.41,0.52,-0.05],[0.39,0.40,-0.12],[0.37,0.28,-0.20],[0.35,0.17,-0.28],
      [0.47,0.52,-0.05],[0.47,0.40,-0.12],[0.47,0.28,-0.20],[0.47,0.17,-0.28],
      [0.53,0.52,-0.05],[0.55,0.40,-0.12],[0.57,0.28,-0.20],[0.59,0.17,-0.28],
      [0.60,0.57,-0.04],[0.60,0.66,0.0],[0.60,0.73,0.04],[0.60,0.78,0.07],
    ]
  },
  {
    label: "X", mnistClass: 22, category: "Alphabet", difficulty: "Medium", emoji: "☝️",
    description: "Index finger hooked/bent like a hook",
    fingerStates: [0, 0.5, 0, 0, 0],
    notes: "Index finger bent at first knuckle like a hook; others curled",
    coordinates: [
      [0.50,0.82,0.0],[0.36,0.74,-0.04],[0.30,0.67,-0.07],[0.34,0.62,-0.10],[0.40,0.57,-0.12],
      [0.42,0.52,-0.05],[0.40,0.42,-0.10],[0.38,0.36,-0.08],[0.40,0.32,-0.05],
      [0.48,0.54,-0.05],[0.48,0.63,0.0],[0.48,0.70,0.04],[0.48,0.75,0.07],
      [0.54,0.55,-0.04],[0.54,0.64,0.0],[0.54,0.71,0.04],[0.54,0.76,0.07],
      [0.60,0.57,-0.04],[0.60,0.66,0.0],[0.60,0.73,0.04],[0.60,0.78,0.07],
    ]
  },
  {
    label: "Y", mnistClass: 23, category: "Alphabet", difficulty: "Easy", emoji: "🤙",
    description: "Thumb and pinky extended (hang loose / shaka sign)",
    fingerStates: [1, 0, 0, 0, 1],
    notes: "Thumb points sideways, pinky points up; index+middle+ring curled",
    coordinates: [
      [0.50,0.82,0.0],[0.36,0.72,-0.04],[0.24,0.63,-0.07],[0.14,0.56,-0.09],[0.07,0.50,-0.11],
      [0.42,0.54,-0.05],[0.42,0.63,0.0],[0.42,0.70,0.04],[0.42,0.75,0.07],
      [0.48,0.54,-0.05],[0.48,0.63,0.0],[0.48,0.70,0.04],[0.48,0.75,0.07],
      [0.54,0.55,-0.05],[0.54,0.64,0.0],[0.54,0.71,0.04],[0.54,0.76,0.07],
      [0.60,0.55,-0.05],[0.60,0.43,-0.12],[0.60,0.31,-0.20],[0.60,0.20,-0.28],
    ]
  },

  // ─── PHRASES ───────────────────────────────────────────────────────────────
  {
    label: "HELLO", mnistClass: null, category: "Phrases", difficulty: "Easy", emoji: "👋",
    description: "Open flat hand, all 5 fingers extended, palm facing outward",
    fingerStates: [1, 1, 1, 1, 1],
    notes: "All five fingers extended and spread slightly",
    coordinates: [
      [0.50,0.85,0.0],[0.35,0.75,-0.05],[0.27,0.68,-0.10],[0.25,0.60,-0.15],[0.22,0.55,-0.20],
      [0.42,0.48,-0.10],[0.40,0.35,-0.20],[0.38,0.24,-0.28],[0.36,0.14,-0.35],
      [0.48,0.46,-0.10],[0.48,0.32,-0.22],[0.48,0.21,-0.30],[0.48,0.11,-0.38],
      [0.54,0.47,-0.10],[0.55,0.33,-0.22],[0.56,0.22,-0.30],[0.57,0.12,-0.38],
      [0.61,0.50,-0.10],[0.63,0.39,-0.18],[0.65,0.28,-0.26],[0.67,0.18,-0.34],
    ]
  },
  {
    label: "I LOVE YOU", mnistClass: null, category: "Phrases", difficulty: "Medium", emoji: "🤟",
    description: "Thumb + index + pinky extended (ILY handshape)",
    fingerStates: [1, 1, 0, 0, 1],
    notes: "Combination of I, L, and Y letters merged into one gesture",
    coordinates: [
      [0.50,0.90,0.0],[0.40,0.80,-0.05],[0.30,0.70,-0.10],[0.22,0.65,-0.15],[0.15,0.60,-0.20],
      [0.45,0.50,-0.10],[0.42,0.35,-0.20],[0.40,0.23,-0.28],[0.38,0.12,-0.35],
      [0.52,0.52,-0.10],[0.52,0.65,-0.05],[0.52,0.72,0.0],[0.52,0.78,0.05],
      [0.58,0.54,-0.10],[0.58,0.68,-0.05],[0.58,0.75,0.0],[0.58,0.80,0.05],
      [0.65,0.58,-0.10],[0.68,0.45,-0.20],[0.72,0.35,-0.28],[0.75,0.25,-0.35],
    ]
  },
  {
    label: "THANKS", mnistClass: null, category: "Phrases", difficulty: "Easy", emoji: "🙌",
    description: "Flat hand extended from chin forward, palm facing up",
    fingerStates: [1, 1, 1, 1, 1],
    notes: "All fingers extended, hand moves forward from chin",
    coordinates: [
      [0.50,0.80,0.0],[0.42,0.75,-0.05],[0.35,0.70,-0.10],[0.30,0.64,-0.15],[0.26,0.58,-0.20],
      [0.45,0.45,-0.05],[0.42,0.35,-0.15],[0.40,0.25,-0.25],[0.38,0.15,-0.32],
      [0.50,0.45,-0.05],[0.50,0.32,-0.15],[0.50,0.22,-0.25],[0.50,0.12,-0.32],
      [0.55,0.47,-0.05],[0.56,0.35,-0.15],[0.57,0.25,-0.25],[0.58,0.15,-0.32],
      [0.61,0.50,-0.05],[0.63,0.40,-0.15],[0.65,0.30,-0.25],[0.67,0.20,-0.32],
    ]
  },
  {
    label: "YES", mnistClass: null, category: "Phrases", difficulty: "Easy", emoji: "✅",
    description: "Closed fist nodding — all fingers tightly curled",
    fingerStates: [0, 0, 0, 0, 0],
    notes: "Full fist; thumb tucked over or alongside curled fingers",
    coordinates: [
      [0.50,0.80,0.0],[0.38,0.72,-0.05],[0.34,0.65,-0.08],[0.38,0.62,-0.12],[0.44,0.60,-0.15],
      [0.42,0.55,-0.05],[0.42,0.64,0.0],[0.42,0.71,0.04],[0.42,0.76,0.07],
      [0.48,0.55,-0.05],[0.48,0.64,0.0],[0.48,0.71,0.04],[0.48,0.76,0.07],
      [0.54,0.56,-0.05],[0.54,0.65,0.0],[0.54,0.72,0.04],[0.54,0.77,0.07],
      [0.60,0.58,-0.05],[0.60,0.67,0.0],[0.60,0.74,0.04],[0.60,0.79,0.07],
    ]
  },
  {
    label: "NO", mnistClass: null, category: "Phrases", difficulty: "Easy", emoji: "❌",
    description: "Index and middle extended, snap toward thumb",
    fingerStates: [0.5, 1, 1, 0, 0],
    notes: "Two fingers snapping shut toward extended thumb",
    coordinates: [
      [0.50,0.82,0.0],[0.36,0.72,-0.04],[0.28,0.63,-0.07],[0.30,0.55,-0.10],[0.36,0.50,-0.12],
      [0.42,0.52,-0.05],[0.40,0.40,-0.12],[0.38,0.28,-0.20],[0.36,0.17,-0.28],
      [0.48,0.52,-0.05],[0.48,0.40,-0.12],[0.48,0.28,-0.20],[0.48,0.17,-0.28],
      [0.54,0.55,-0.04],[0.54,0.64,0.0],[0.54,0.71,0.04],[0.54,0.76,0.07],
      [0.60,0.57,-0.04],[0.60,0.66,0.0],[0.60,0.73,0.04],[0.60,0.78,0.07],
    ]
  },
  {
    label: "PLEASE", mnistClass: null, category: "Phrases", difficulty: "Easy", emoji: "🙏",
    description: "Flat hand on chest, all fingers extended together",
    fingerStates: [1, 1, 1, 1, 1],
    notes: "Open flat hand, similar to HELLO but positioned at chest",
    coordinates: [
      [0.50,0.82,0.0],[0.36,0.72,-0.05],[0.28,0.65,-0.10],[0.26,0.57,-0.15],[0.24,0.50,-0.20],
      [0.44,0.49,-0.08],[0.42,0.37,-0.16],[0.40,0.26,-0.24],[0.38,0.16,-0.32],
      [0.50,0.47,-0.08],[0.50,0.35,-0.16],[0.50,0.24,-0.24],[0.50,0.14,-0.32],
      [0.56,0.48,-0.08],[0.57,0.36,-0.16],[0.58,0.25,-0.24],[0.59,0.15,-0.32],
      [0.62,0.52,-0.08],[0.63,0.41,-0.14],[0.64,0.30,-0.22],[0.65,0.20,-0.30],
    ]
  },
  {
    label: "SORRY", mnistClass: null, category: "Phrases", difficulty: "Medium", emoji: "😔",
    description: "Closed fist circling over chest",
    fingerStates: [0, 0, 0, 0, 0],
    notes: "Like S or YES — fist; motion (circle) differentiates it",
    coordinates: [
      [0.50,0.80,0.0],[0.36,0.72,-0.04],[0.30,0.66,-0.06],[0.34,0.60,-0.08],[0.40,0.56,-0.10],
      [0.42,0.53,-0.05],[0.42,0.62,0.0],[0.42,0.69,0.04],[0.42,0.74,0.07],
      [0.48,0.53,-0.05],[0.48,0.62,0.0],[0.48,0.69,0.04],[0.48,0.74,0.07],
      [0.54,0.54,-0.05],[0.54,0.63,0.0],[0.54,0.70,0.04],[0.54,0.75,0.07],
      [0.60,0.56,-0.05],[0.60,0.65,0.0],[0.60,0.72,0.04],[0.60,0.77,0.07],
    ]
  },
  {
    label: "HELP", mnistClass: null, category: "Phrases", difficulty: "Medium", emoji: "🆘",
    description: "Thumbs up fist (thumb fully extended upward)",
    fingerStates: [1, 0, 0, 0, 0],
    notes: "Thumb extended; fist otherwise closed — like HELP/TEN handshape",
    coordinates: [
      [0.50,0.80,0.0],[0.36,0.68,-0.04],[0.26,0.58,-0.07],[0.20,0.50,-0.09],[0.15,0.42,-0.11],
      [0.42,0.56,-0.05],[0.42,0.65,0.0],[0.42,0.72,0.04],[0.42,0.77,0.07],
      [0.48,0.56,-0.05],[0.48,0.65,0.0],[0.48,0.72,0.04],[0.48,0.77,0.07],
      [0.54,0.57,-0.05],[0.54,0.66,0.0],[0.54,0.73,0.04],[0.54,0.78,0.07],
      [0.60,0.59,-0.05],[0.60,0.68,0.0],[0.60,0.75,0.04],[0.60,0.80,0.07],
    ]
  },

  // ─── NUMBERS ───────────────────────────────────────────────────────────────
  {
    label: "ONE", mnistClass: null, category: "Numbers", difficulty: "Easy", emoji: "1️⃣",
    description: "Index finger only, extended straight up",
    fingerStates: [0, 1, 0, 0, 0],
    notes: "Single index finger pointing up; same shape as D without thumb circle",
    coordinates: [
      [0.50,0.82,0.0],[0.36,0.74,-0.04],[0.30,0.67,-0.07],[0.34,0.60,-0.10],[0.40,0.55,-0.12],
      [0.42,0.52,-0.05],[0.40,0.40,-0.12],[0.38,0.28,-0.20],[0.36,0.17,-0.28],
      [0.48,0.54,-0.05],[0.48,0.63,0.0],[0.48,0.70,0.04],[0.48,0.75,0.07],
      [0.54,0.55,-0.04],[0.54,0.64,0.0],[0.54,0.71,0.04],[0.54,0.76,0.07],
      [0.60,0.57,-0.04],[0.60,0.66,0.0],[0.60,0.73,0.04],[0.60,0.78,0.07],
    ]
  },
  {
    label: "TWO", mnistClass: null, category: "Numbers", difficulty: "Easy", emoji: "2️⃣",
    description: "Index and middle extended (peace sign)",
    fingerStates: [0, 1, 1, 0, 0],
    notes: "Same shape as V/U but used as number TWO",
    coordinates: [
      [0.50,0.82,0.0],[0.36,0.74,-0.04],[0.30,0.67,-0.07],[0.34,0.60,-0.10],[0.40,0.55,-0.12],
      [0.43,0.52,-0.05],[0.41,0.40,-0.12],[0.39,0.28,-0.20],[0.37,0.17,-0.28],
      [0.49,0.52,-0.05],[0.49,0.40,-0.12],[0.49,0.28,-0.20],[0.49,0.17,-0.28],
      [0.54,0.55,-0.04],[0.54,0.64,0.0],[0.54,0.71,0.04],[0.54,0.76,0.07],
      [0.60,0.57,-0.04],[0.60,0.66,0.0],[0.60,0.73,0.04],[0.60,0.78,0.07],
    ]
  },
  {
    label: "THREE", mnistClass: null, category: "Numbers", difficulty: "Easy", emoji: "3️⃣",
    description: "Index, middle, ring extended. Thumb out. Pinky curled.",
    fingerStates: [1, 1, 1, 1, 0],
    notes: "Three fingers up; same as W but with thumb also extended",
    coordinates: [
      [0.50,0.82,0.0],[0.36,0.72,-0.04],[0.28,0.63,-0.07],[0.22,0.56,-0.09],[0.16,0.50,-0.11],
      [0.43,0.52,-0.05],[0.41,0.40,-0.12],[0.39,0.28,-0.20],[0.37,0.17,-0.28],
      [0.49,0.52,-0.05],[0.49,0.40,-0.12],[0.49,0.28,-0.20],[0.49,0.17,-0.28],
      [0.55,0.52,-0.05],[0.55,0.40,-0.12],[0.55,0.28,-0.20],[0.55,0.17,-0.28],
      [0.61,0.57,-0.04],[0.61,0.66,0.0],[0.61,0.73,0.04],[0.61,0.78,0.07],
    ]
  },
  {
    label: "FOUR", mnistClass: null, category: "Numbers", difficulty: "Easy", emoji: "4️⃣",
    description: "Four fingers extended, thumb folded across palm",
    fingerStates: [0, 1, 1, 1, 1],
    notes: "Like B but with four fingers extended (thumb stays folded)",
    coordinates: [
      [0.50,0.85,0.0],[0.44,0.76,-0.05],[0.40,0.68,-0.08],[0.42,0.62,-0.12],[0.46,0.58,-0.15],
      [0.43,0.50,-0.05],[0.43,0.38,-0.12],[0.43,0.27,-0.20],[0.43,0.16,-0.28],
      [0.49,0.48,-0.05],[0.49,0.36,-0.12],[0.49,0.25,-0.20],[0.49,0.14,-0.28],
      [0.55,0.49,-0.05],[0.55,0.37,-0.12],[0.55,0.26,-0.20],[0.55,0.15,-0.28],
      [0.61,0.51,-0.05],[0.61,0.39,-0.12],[0.61,0.28,-0.20],[0.61,0.17,-0.28],
    ]
  },
  {
    label: "FIVE", mnistClass: null, category: "Numbers", difficulty: "Easy", emoji: "5️⃣",
    description: "All 5 fingers spread wide open",
    fingerStates: [1, 1, 1, 1, 1],
    notes: "Open hand like HELLO but fingers spread wider",
    coordinates: [
      [0.50,0.85,0.0],[0.35,0.74,-0.05],[0.26,0.66,-0.10],[0.23,0.58,-0.16],[0.20,0.51,-0.22],
      [0.43,0.48,-0.08],[0.41,0.35,-0.18],[0.39,0.24,-0.26],[0.37,0.13,-0.34],
      [0.49,0.46,-0.08],[0.49,0.33,-0.18],[0.49,0.22,-0.26],[0.49,0.11,-0.34],
      [0.55,0.47,-0.08],[0.56,0.34,-0.18],[0.57,0.23,-0.26],[0.58,0.12,-0.34],
      [0.61,0.51,-0.08],[0.63,0.40,-0.16],[0.65,0.29,-0.24],[0.67,0.18,-0.32],
    ]
  },
];

// Lookup map for quick access
export const signsByLabel = Object.fromEntries(mnistSignClasses.map(s => [s.label, s]));

// MNIST class count: 24 letters (A-Z minus J and Z)
export const MNIST_CLASS_COUNT = 24;
export const MNIST_EXCLUDED = ["J", "Z"]; // Require motion — static image can't capture them
