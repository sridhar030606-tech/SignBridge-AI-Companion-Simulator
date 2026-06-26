/**
 * Types and Interfaces for SignBridge Mobile Blueprint and Simulator
 */

export interface DocSection {
  id: string;
  title: string;
  category: string;
  content: string;
}

export interface SQLiteLog {
  id: number;
  timestamp: string;
  rawGesture: string;
  translatedText: string;
  confidence: number;
  latencyMs: number;
  saved: boolean;
}

export interface VocabularyItem {
  word: string;
  category: string;
  landmarksDescription: string;
  coordinates: number[][]; // [x, y, z] for key joints
  difficulty: "Easy" | "Medium" | "Hard";
}

export interface SprintTask {
  id: string;
  title: string;
  status: "Todo" | "In Progress" | "Done";
  week: number;
  owner: string;
  description: string;
}

export interface FlashCard {
  id: number;
  question: string;
  answer: string;
  category: string;
}

export interface ChatMessage {
  role: "user" | "model";
  text: string;
  timestamp: string;
}
