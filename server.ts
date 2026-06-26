import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

// Create Gemini Client on Server
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for parsing JSON bodies
  app.use(express.json());

  // API Endpoint: Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", geminiConfigured: !!process.env.GEMINI_API_KEY });
  });

  // API Endpoint: Gemini Chat Assistant for Sign Language Blueprint
  app.post("/api/chat", async (req, res) => {
    const { message, history } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    if (!process.env.GEMINI_API_KEY || !ai) {
      // Friendly local fallback response if no API key is provided
      const normalizedMsg = message.toLowerCase();
      let responseText = "Thank you for asking! I'm operating in offline sandbox mode because no GEMINI_API_KEY was found in your secrets panel. Here is a helpful insight regarding your query:\n\n";
      
      if (normalizedMsg.includes("jsi") || normalizedMsg.includes("javascript interface")) {
        responseText += "In React Native, JavaScript Interface (JSI) enables synchronous C++ bindings. This is critical for SignBridge because it allows the MediaPipe C++ landmark outputs to be passed directly to the TFLite inference engine on the native side, and then shared with the React Native JS thread instantly (at 30+ FPS) without going through the heavy asynchronous React Native Bridge JSON serialization.";
      } else if (normalizedMsg.includes("sqlite") || normalizedMsg.includes("database") || normalizedMsg.includes("schema")) {
        responseText += "The SignBridge SQLite schema uses indexes on `timestamp` and `gesture_detected` to speed up queries for local translations history. For real offline efficiency, we utilize SQLite's Write-Ahead Logging (WAL) mode to allow concurrent camera frame processing (which updates telemetry) and query execution on the main UI threads without blocking.";
      } else if (normalizedMsg.includes("tflite") || normalizedMsg.includes("tensorflow") || normalizedMsg.includes("model")) {
        responseText += "For SignBridge, we recommend a lightweight LSTM (Long Short-Term Memory) or GRU-based sequence model with about 128 hidden units. The model takes a sequence of [T, 21, 3] hand landmarks (T time steps, 21 hand joints, 3 coordinates X/Y/Z) and outputs class probabilities. This architecture runs in less than 5ms per frame on mobile NPU/GPU delegates, ensuring sub-100ms end-to-end translation latency.";
      } else if (normalizedMsg.includes("mediapipe") || normalizedMsg.includes("landmark")) {
        responseText += "MediaPipe's Hands solution detects 21 hand landmarks in 3D (X, Y, Z relative to camera space). Since it is written in highly optimized C++ with GPU acceleration (OpenGLES on Android), it isolates hand bounding boxes and performs heat-map keypoint regressions extremely quickly, leaving plenty of thermal/CPU headroom for the subsequent TFLite gesture classifier.";
      } else {
        responseText += "SignBridge is designed as a fully offline-first React Native architecture leveraging on-device MediaPipe for hand landmark extraction, a compact TFLite model for gesture classification, and an encrypted SQLite database for transaction history. Please configure your GEMINI_API_KEY in the Secrets panel (Settings > Secrets) to enable fully interactive real-time AI architectural consultations!";
      }

      return res.json({ text: responseText });
    }

    try {
      // Build a robust system prompt explaining the assistant's persona
      const systemInstruction = `You are the Lead Mobile AI Architect, Senior PM, and UI/UX Designer for "SignBridge" – an offline-first Real-Time Sign Language Translator mobile application built with React Native, MediaPipe, TensorFlow Lite, and SQLite.
      
      Your goal is to answer technical, architectural, product-related, and interview prep questions about the SignBridge project.
      Provide highly professional, mathematically precise, and concrete technical answers with code examples or formulas where appropriate.
      
      Since this is a mobile-focused project:
      1. Reference React Native, C++ JSI (JavaScript Interface), MediaPipe JNI, TFLite GPU/NNAPI Delegates, and SQLite WAL mode.
      2. Keep code examples clean, realistic, and fully documented.
      3. Use markdown for styling and format equations using LaTeX or clear notation.
      4. Avoid referencing any server-side dependencies like Spring Boot, cloud APIs, or Firebase in the mobile app, but do explain how the local mobile app architecture executes offline.
      
      Be warm, encouraging, and clear.`;

      // Use the chat session to support multi-turn history if provided
      const chat = ai.chats.create({
        model: "gemini-3.5-flash",
        config: {
          systemInstruction,
        },
      });

      // Populate history if available
      if (history && Array.isArray(history)) {
        // Prepare chat history content mapping if needed, or simply send the new message
        // For simplicity and robustness with @google/genai, we can reconstruct the chat session's history
        // in a single prompt or feed the history in a loop.
        // Let's format the prompt with context instead to be safe and avoid multi-turn array conversion errors:
        let contextPrompt = "";
        if (history.length > 0) {
          contextPrompt += "Previous conversation context:\n";
          history.slice(-6).forEach((h: any) => {
            contextPrompt += `${h.role === "user" ? "User" : "Architect"}: ${h.text}\n`;
          });
          contextPrompt += "\n";
        }
        contextPrompt += `User's current question: ${message}`;
        
        const response = await chat.sendMessage({ message: contextPrompt });
        return res.json({ text: response.text });
      } else {
        const response = await chat.sendMessage({ message });
        return res.json({ text: response.text });
      }
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: "Failed to communicate with Gemini API: " + error.message });
    }
  });

  // Serve static assets and mount Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express + Vite server running on port ${PORT}`);
  });
}

startServer();
