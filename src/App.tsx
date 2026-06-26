import React, { useState, useEffect, useRef } from "react";
import {
  BookOpen,
  Cpu,
  Database,
  Camera,
  Search,
  Terminal,
  CheckCircle,
  AlertTriangle,
  Sliders,
  RotateCcw,
  Send,
  Share2,
  Clock,
  FileText,
  HelpCircle,
  Code,
  Layers,
  Activity,
  Check,
  Sparkles,
  RefreshCw,
  VideoOff,
  Menu,
  ChevronRight,
  Info,
  Copy,
  ThumbsUp
} from "lucide-react";
import { blueprintSections } from "./data/blueprintData";
import { SQLiteLog, VocabularyItem, SprintTask, ChatMessage } from "./types";
import { loadSignModel, isModelReady, classifyHandImage, getHandBoundingBox, SUPPORTED_LETTERS, getLetterDescription } from "./signClassifier";

// Static ASL Landmarks Vocabulary data for the 3D/2D skeletal simulator
const presetVocabulary: VocabularyItem[] = [
  {
    word: "I LOVE YOU",
    category: "Conversational",
    difficulty: "Medium",
    landmarksDescription: "Thumb, index, and pinky fully extended. Middle and ring fingers curled to palm.",
    coordinates: [
      [0.5, 0.9, 0.0],   // Wrist [0]
      [0.4, 0.8, -0.05], // Thumb CMC [1]
      [0.3, 0.7, -0.1],  // Thumb MCP [2]
      [0.22, 0.65, -0.15], // Thumb IP [3]
      [0.15, 0.6, -0.2],   // Thumb Tip [4] - Extended
      [0.45, 0.5, -0.1], // Index MCP [5]
      [0.42, 0.35, -0.2], // Index PIP [6]
      [0.4, 0.23, -0.28], // Index DIP [7]
      [0.38, 0.12, -0.35], // Index Tip [8] - Extended
      [0.52, 0.52, -0.1], // Middle MCP [9]
      [0.52, 0.65, -0.05], // Middle PIP [10] - Curled
      [0.52, 0.72, 0.0],  // Middle DIP [11] - Curled
      [0.52, 0.78, 0.05], // Middle Tip [12] - Curled
      [0.58, 0.54, -0.1], // Ring MCP [13]
      [0.58, 0.68, -0.05], // Ring PIP [14] - Curled
      [0.58, 0.75, 0.0],  // Ring DIP [15] - Curled
      [0.58, 0.8, 0.05],  // Ring Tip [16] - Curled
      [0.65, 0.58, -0.1], // Pinky MCP [17]
      [0.68, 0.45, -0.2], // Pinky PIP [18]
      [0.72, 0.35, -0.28], // Pinky DIP [19]
      [0.75, 0.25, -0.35]  // Pinky Tip [20] - Extended
    ]
  },
  {
    word: "HELLO",
    category: "Conversational",
    difficulty: "Easy",
    landmarksDescription: "All fingers flat and extended together, mimicking a slight salute near the forehead.",
    coordinates: [
      [0.5, 0.85, 0.0],   // Wrist
      [0.35, 0.75, -0.05], // Thumb CMC
      [0.28, 0.68, -0.1],  // Thumb MCP
      [0.25, 0.6, -0.15],  // Thumb IP
      [0.22, 0.55, -0.2],  // Thumb Tip
      [0.42, 0.48, -0.1],  // Index MCP
      [0.4, 0.35, -0.2],   // Index PIP
      [0.38, 0.25, -0.28], // Index DIP
      [0.36, 0.15, -0.35], // Index Tip - Extended
      [0.48, 0.46, -0.1],  // Middle MCP
      [0.48, 0.32, -0.22], // Middle PIP
      [0.48, 0.22, -0.3],  // Middle DIP
      [0.48, 0.12, -0.38], // Middle Tip - Extended
      [0.54, 0.48, -0.1],  // Ring MCP
      [0.55, 0.34, -0.22], // Ring PIP
      [0.56, 0.24, -0.3],  // Ring DIP
      [0.57, 0.14, -0.38], // Ring Tip - Extended
      [0.62, 0.52, -0.1],  // Pinky MCP
      [0.64, 0.4, -0.2],   // Pinky PIP
      [0.66, 0.3, -0.28],  // Pinky DIP
      [0.68, 0.2, -0.35]   // Pinky Tip - Extended
    ]
  },
  {
    word: "YES",
    category: "Conversational",
    difficulty: "Easy",
    landmarksDescription: "A fully closed fist, tilting slightly to represent a nodding motion.",
    coordinates: [
      [0.5, 0.8, 0.0],
      [0.38, 0.72, -0.05],
      [0.36, 0.65, -0.08],
      [0.42, 0.62, -0.12],
      [0.48, 0.6, -0.15],  // Thumb tucked over curled fingers
      [0.42, 0.55, -0.05],
      [0.42, 0.65, 0.0],
      [0.42, 0.72, 0.05],
      [0.42, 0.78, 0.1],   // Index curled tight
      [0.48, 0.55, -0.05],
      [0.48, 0.65, 0.0],
      [0.48, 0.72, 0.05],
      [0.48, 0.78, 0.1],   // Middle curled tight
      [0.54, 0.56, -0.05],
      [0.54, 0.66, 0.0],
      [0.54, 0.73, 0.05],
      [0.54, 0.79, 0.1],   // Ring curled tight
      [0.6, 0.58, -0.05],
      [0.6, 0.68, 0.0],
      [0.6, 0.74, 0.05],
      [0.62, 0.8, 0.1]     // Pinky curled tight
    ]
  },
  {
    word: "THANKS",
    category: "Conversational",
    difficulty: "Medium",
    landmarksDescription: "Flat hand moves forward and down from the chin, tilting fingers toward the observer.",
    coordinates: [
      [0.5, 0.8, 0.0],
      [0.42, 0.75, -0.05],
      [0.35, 0.7, -0.1],
      [0.3, 0.64, -0.15],
      [0.26, 0.58, -0.2],  // Thumb open slightly
      [0.45, 0.45, -0.05],
      [0.42, 0.35, -0.15],
      [0.4, 0.25, -0.25],
      [0.38, 0.15, -0.32], // Index flat extended forward
      [0.5, 0.45, -0.05],
      [0.5, 0.32, -0.15],
      [0.5, 0.22, -0.25],
      [0.5, 0.12, -0.32],  // Middle flat extended forward
      [0.55, 0.47, -0.05],
      [0.56, 0.35, -0.15],
      [0.57, 0.25, -0.25],
      [0.58, 0.15, -0.32], // Ring flat extended forward
      [0.61, 0.5, -0.05],
      [0.63, 0.4, -0.15],
      [0.65, 0.3, -0.25],
      [0.67, 0.2, -0.32]   // Pinky flat extended forward
    ]
  },
  {
    word: "ALPHABET A",
    category: "Alphabets",
    difficulty: "Easy",
    landmarksDescription: "Fist with thumb placed flat against the side of the index finger.",
    coordinates: [
      [0.5, 0.8, 0.0],
      [0.34, 0.74, -0.05],
      [0.28, 0.65, -0.08],
      [0.24, 0.55, -0.1],
      [0.22, 0.45, -0.12], // Thumb extended up along fist side
      [0.42, 0.52, -0.05],
      [0.42, 0.62, 0.0],
      [0.42, 0.7, 0.05],
      [0.42, 0.75, 0.08],  // Index curled
      [0.48, 0.52, -0.05],
      [0.48, 0.62, 0.0],
      [0.48, 0.7, 0.05],
      [0.48, 0.75, 0.08],  // Middle curled
      [0.54, 0.54, -0.05],
      [0.54, 0.64, 0.0],
      [0.54, 0.71, 0.05],
      [0.54, 0.76, 0.08],  // Ring curled
      [0.6, 0.56, -0.05],
      [0.6, 0.66, 0.0],
      [0.6, 0.72, 0.05],
      [0.6, 0.77, 0.08]    // Pinky curled
    ]
  },
  {
    word: "ALPHABET B",
    category: "Alphabets",
    difficulty: "Easy",
    landmarksDescription: "Flat palm with all four fingers held straight up, thumb folded across palm.",
    coordinates: [
      [0.5, 0.85, 0.0],
      [0.44, 0.75, -0.05],
      [0.4, 0.68, -0.08],
      [0.43, 0.62, -0.12],
      [0.46, 0.58, -0.15], // Thumb folded inside
      [0.44, 0.48, -0.05],
      [0.44, 0.35, -0.12],
      [0.44, 0.24, -0.2],
      [0.44, 0.14, -0.28], // Index straight up
      [0.49, 0.46, -0.05],
      [0.49, 0.33, -0.12],
      [0.49, 0.22, -0.2],
      [0.49, 0.12, -0.28], // Middle straight up
      [0.54, 0.47, -0.05],
      [0.54, 0.34, -0.12],
      [0.54, 0.23, -0.2],
      [0.54, 0.13, -0.28], // Ring straight up
      [0.59, 0.49, -0.05],
      [0.59, 0.37, -0.12],
      [0.59, 0.26, -0.2],
      [0.59, 0.16, -0.28]  // Pinky straight up
    ]
  },
  {
    word: "ALPHABET C",
    category: "Alphabets",
    difficulty: "Medium",
    landmarksDescription: "All fingers curved tightly together, forming a crescent C shape.",
    coordinates: [
      [0.5, 0.8, 0.0],
      [0.34, 0.72, -0.05],
      [0.26, 0.65, -0.1],
      [0.23, 0.58, -0.15],
      [0.25, 0.52, -0.2],  // Thumb curved down
      [0.42, 0.48, -0.05],
      [0.38, 0.38, -0.12],
      [0.38, 0.3, -0.2],
      [0.44, 0.26, -0.25], // Index curved forward
      [0.48, 0.46, -0.05],
      [0.44, 0.36, -0.12],
      [0.44, 0.28, -0.2],
      [0.5, 0.24, -0.25],  // Middle curved forward
      [0.54, 0.47, -0.05],
      [0.5, 0.37, -0.12],
      [0.5, 0.29, -0.2],
      [0.56, 0.25, -0.25], // Ring curved forward
      [0.6, 0.5, -0.05],
      [0.57, 0.4, -0.12],
      [0.57, 0.32, -0.2],
      [0.62, 0.28, -0.25]  // Pinky curved forward
    ]
  }
];

// Initial mock database tables content
const initialHistory: SQLiteLog[] = [
  { id: 1, timestamp: "2026-06-25 09:12:45", rawGesture: "HELLO_POSE", translatedText: "HELLO", confidence: 0.98, latencyMs: 34, saved: true },
  { id: 2, timestamp: "2026-06-25 10:04:12", rawGesture: "ILOVE_POSE", translatedText: "I LOVE YOU", confidence: 0.96, latencyMs: 31, saved: true },
  { id: 3, timestamp: "2026-06-25 11:32:01", rawGesture: "THANKS_POSE", translatedText: "THANKS", confidence: 0.94, latencyMs: 38, saved: false },
  { id: 4, timestamp: "2026-06-25 12:15:55", rawGesture: "YES_POSE", translatedText: "YES", confidence: 0.91, latencyMs: 28, saved: true },
];

// Helper nearest-neighbor classifier to map live hand landmarks to predefined presets
function classifyHand(coords: [number, number, number][]): { word: string; confidence: number } | null {
  if (!coords || coords.length < 21) return null;

  const normalize = (c: [number, number, number][]): [number, number, number][] => {
    const wrist = c[0];
    const centered = c.map(([x, y, z]) => [x - wrist[0], y - wrist[1], z - wrist[2]] as [number, number, number]);

    let totalDist = 0;
    centered.forEach(([x, y, z]) => {
      totalDist += Math.sqrt(x * x + y * y + z * z);
    });
    const avgDist = totalDist / centered.length || 1;

    return centered.map(([x, y, z]) => [x / avgDist, y / avgDist, z / avgDist]);
  };

  const normCoords = normalize(coords);

  let bestWord = "UNKNOWN";
  let minDiff = Infinity;

  presetVocabulary.forEach((preset) => {
    const normPreset = normalize(preset.coordinates as [number, number, number][]);
    let diff = 0;
    for (let i = 0; i < 21; i++) {
      const dx = normCoords[i][0] - normPreset[i][0];
      const dy = normCoords[i][1] - normPreset[i][1];
      const dz = normCoords[i][2] - normPreset[i][2];
      diff += Math.sqrt(dx * dx + dy * dy + dz * dz);
    }

    if (diff < minDiff) {
      minDiff = diff;
      bestWord = preset.word;
    }
  });

  const confidence = Math.max(0.5, Math.min(0.99, 1 - (minDiff / 22)));
  return { word: bestWord, confidence: Number(confidence.toFixed(2)) };
}


export default function App() {
  // Mobile Simulator Navigation Tabs
  const [activeTab, setActiveTab] = useState<"translate" | "history" | "vocab" | "calibration">("translate");

  // Blueprint categories
  const categories = Array.from(new Set(blueprintSections.map((s) => s.category)));
  const [selectedCategory, setSelectedCategory] = useState<string>("Introduction");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSectionId, setActiveSectionId] = useState("1");
  const [textSize, setTextSize] = useState<"normal" | "large" | "extra">("normal");

  // SQLite Log History State
  const [dbLogs, setDbLogs] = useState<SQLiteLog[]>(initialHistory);
  const [sessionName, setSessionName] = useState("Daily Intake Session #01");
  const [dbSearch, setDbSearch] = useState("");

  // Calibration settings variables
  const [minConfidence, setMinConfidence] = useState<number>(0.85);
  const [executionDelegate, setExecutionDelegate] = useState<string>("NNAPI GPU Delegate");
  const [debounceFrames, setDebounceFrames] = useState<number>(4);
  const [hapticEnabled, setHapticEnabled] = useState<boolean>(true);

  // Live simulator state (selected vocab gesture)
  const [activePreset, setActivePreset] = useState<VocabularyItem>(presetVocabulary[0]);
  const [simulatedConfidence, setSimulatedConfidence] = useState<number>(0.97);
  const [isClassifying, setIsClassifying] = useState<boolean>(true);
  const [stabilizedCount, setStabilizedCount] = useState<number>(4);
  const [latencyMs, setLatencyMs] = useState<number>(32);
  const [simulatedFPS, setSimulatedFPS] = useState<number>(29.8);
  const [cpuTemp, setCpuTemp] = useState<number>(37.4);

  // Webcam state
  const [useWebcam, setUseWebcam] = useState(false);
  const [webcamError, setWebcamError] = useState("");
  const [trackedLandmarks, setTrackedLandmarks] = useState<[number, number, number][] | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // CNN Model state (Sign Language MNIST)
  const [cnnModelLoaded, setCnnModelLoaded] = useState(false);
  const [cnnModelLoading, setCnnModelLoading] = useState(false);
  const [cnnPrediction, setCnnPrediction] = useState<{ letter: string; confidence: number } | null>(null);
  const classifyThrottle = useRef<number>(0);


  // 3D Canvas rotation coordinates
  const [rotationX, setRotationX] = useState<number>(-0.3);
  const [rotationY, setRotationY] = useState<number>(0.4);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStart = useRef({ x: 0, y: 0 });

  // Architect Assistant Chat State
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      role: "model",
      text: "Hello! I am the Lead Mobile AI Architect for the SignBridge project. Ask me anything about on-device hand tracking, JSI C++ bindings, low-latency TFLite interpreters, custom hardware delegates, SQLite Write-Ahead Logging, or mobile UX designs!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [isSending, setIsSending] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Copy support for code snippets in Blueprint
  const [copiedSectionId, setCopiedSectionId] = useState<string | null>(null);

  // Auto scroll chat to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Webcam effect with real-time MediaPipe Hand landmark tracking
  useEffect(() => {
    let activeCamera: any = null;
    let activeHands: any = null;

    if (useWebcam) {
      // Load CNN model in parallel
      if (!cnnModelLoaded && !cnnModelLoading) {
        setCnnModelLoading(true);
        loadSignModel().then((success) => {
          setCnnModelLoaded(success);
          setCnnModelLoading(false);
          if (success) console.log("🧠 CNN model ready for classification");
        });
      }

      navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240, facingMode: "user" } })
        .then((stream) => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(e => console.log("Play interrupted", e));

            // Initialize MediaPipe Hands
            const HandsClass = (window as any).Hands;
            const CameraClass = (window as any).Camera;

            if (HandsClass && CameraClass) {
              const hands = new HandsClass({
                locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
              });

              hands.setOptions({
                maxNumHands: 1,
                modelComplexity: 1,
                minDetectionConfidence: 0.5,
                minTrackingConfidence: 0.5
              });

              hands.onResults((results: any) => {
                if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
                  const landmarks = results.multiHandLandmarks[0];
                  // Map landmarks to normalized coordinates [x, y, z]
                  const coords: [number, number, number][] = landmarks.map((lm: any) => [lm.x, lm.y, lm.z]);
                  setTrackedLandmarks(coords);

                  // CNN classification (throttled to ~5 fps to avoid overload)
                  const now = Date.now();
                  if (isModelReady() && videoRef.current && now - classifyThrottle.current > 200) {
                    classifyThrottle.current = now;
                    const bbox = getHandBoundingBox(landmarks);
                    classifyHandImage(videoRef.current, bbox).then((result) => {
                      if (result && result.confidence > 0.45) {
                        setCnnPrediction({ letter: result.letter, confidence: result.confidence });
                        // Also update the legacy preset display
                        const matchedPreset = presetVocabulary.find(p => p.word === result.letter || p.word === `ALPHABET ${result.letter}`);
                        if (matchedPreset) {
                          setActivePreset(matchedPreset);
                          setSimulatedConfidence(result.confidence);
                        }
                      } else {
                        setCnnPrediction(null);
                      }
                    });
                  } else if (!isModelReady()) {
                    // Fallback to landmark classifier
                    const result = classifyHand(coords);
                    if (result) {
                      const matchedPreset = presetVocabulary.find(p => p.word === result.word);
                      if (matchedPreset) {
                        setActivePreset(matchedPreset);
                        setSimulatedConfidence(result.confidence);
                      }
                    }
                  }
                } else {
                  setTrackedLandmarks(null);
                  setCnnPrediction(null);
                }
              });

              const camera = new CameraClass(videoRef.current, {
                onFrame: async () => {
                  if (videoRef.current && useWebcam) {
                    try {
                      await hands.send({ image: videoRef.current });
                    } catch (e) {
                      console.log("Error sending frame to MediaPipe", e);
                    }
                  }
                },
                width: 320,
                height: 240
              });

              camera.start();
              activeCamera = camera;
              activeHands = hands;
            } else {
              console.warn("MediaPipe Hands or Camera SDK not loaded via CDN yet.");
            }
          }
          streamRef.current = stream;
          setWebcamError("");
        })
        .catch((err) => {
          console.error("Webcam Access Denied: ", err);
          setWebcamError("Could not access camera or load MediaPipe resources.");
          setUseWebcam(false);
        });
    } else {
      setTrackedLandmarks(null);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    }

    return () => {
      setTrackedLandmarks(null);
      if (activeCamera) {
        try {
          activeCamera.stop();
        } catch (e) {
          console.log("Error stopping camera", e);
        }
      }
      if (activeHands) {
        try {
          activeHands.close();
        } catch (e) {
          console.log("Error closing hands", e);
        }
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    };
  }, [useWebcam]);

  // Simulated live inference loop
  useEffect(() => {
    let interval: any;
    if (isClassifying) {
      interval = setInterval(() => {
        // Induce tiny variations to make simulator feel alive
        const jitterConf = Math.min(1.0, Math.max(0.72, activePreset.word === "YES" ? 0.90 + Math.random() * 0.09 : 0.94 + Math.random() * 0.05));
        setSimulatedConfidence(Number(jitterConf.toFixed(2)));

        const jitterLatency = Math.floor(24 + Math.random() * 12);
        setLatencyMs(jitterLatency);

        const jitterFPS = Number((28.5 + Math.random() * 2.8).toFixed(1));
        setSimulatedFPS(jitterFPS);

        const jitterTemp = Number((36.5 + Math.random() * 1.5).toFixed(1));
        setCpuTemp(jitterTemp);

        // Stabilizing count simulator
        if (jitterConf >= minConfidence) {
          setStabilizedCount(prev => {
            if (prev < debounceFrames) {
              return prev + 1;
            } else {
              return debounceFrames; // Maxed out
            }
          });
        } else {
          setStabilizedCount(prev => Math.max(0, prev - 1));
        }

      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isClassifying, activePreset, minConfidence, debounceFrames]);

  // Log active stabilization frame detections to local SQLite database
  useEffect(() => {
    if (stabilizedCount === debounceFrames && isClassifying) {
      // Auto-insert translation into database history as standard WAL pipeline
      const lastLog = dbLogs[dbLogs.length - 1];
      if (!lastLog || lastLog.translatedText !== activePreset.word || (Date.now() - new Date(lastLog.timestamp).getTime()) > 5000) {
        const newLog: SQLiteLog = {
          id: dbLogs.length + 1,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
          rawGesture: activePreset.word.replace(" ", "_") + "_POSE",
          translatedText: activePreset.word,
          confidence: simulatedConfidence,
          latencyMs: latencyMs,
          saved: false
        };
        setDbLogs(prev => [...prev, newLog]);

        // Simulated haptic feedback event
        if (hapticEnabled && navigator.vibrate) {
          navigator.vibrate(40);
        }
      }
    }
  }, [stabilizedCount, debounceFrames, isClassifying]);

  // Handle manual interaction with Canvas rotation
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setRotationY(prev => prev + dx * 0.01);
    setRotationX(prev => Math.max(-1.2, Math.min(1.2, prev + dy * 0.01)));
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Clear translation database log table
  const handleClearDbLogs = () => {
    setDbLogs([]);
  };

  // Filter blueprint sections
  const filteredSections = blueprintSections.filter(section => {
    const matchesSearch = section.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      section.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = section.category === selectedCategory;
    return matchesSearch || (searchQuery === "" && matchesCategory);
  });

  // Active section to display detail
  const activeSection = blueprintSections.find(s => s.id === activeSectionId) || blueprintSections[0];

  // Copy code content
  const handleCopyCode = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSectionId(id);
    setTimeout(() => setCopiedSectionId(null), 2000);
  };

  // SQLite local logs searching
  const filteredLogs = dbLogs.filter(log =>
    log.translatedText.toLowerCase().includes(dbSearch.toLowerCase()) ||
    log.rawGesture.toLowerCase().includes(dbSearch.toLowerCase())
  );

  // Gemini assistant submit
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsgText = chatInput;
    setChatInput("");

    const newMsg: ChatMessage = {
      role: "user",
      text: userMsgText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, newMsg]);
    setIsSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsgText,
          history: chatMessages.map(m => ({ role: m.role, text: m.text }))
        })
      });

      if (!response.ok) {
        throw new Error("Failed to communicate with AI server route.");
      }

      const data = await response.json();
      const modelMsg: ChatMessage = {
        role: "model",
        text: data.text || "I was unable to analyze that. Please check your system context.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, modelMsg]);

    } catch (err: any) {
      console.error(err);
      const errMsg: ChatMessage = {
        role: "model",
        text: `Error connecting to Architect core. Falling back to local offline reference: In React Native, the JSI allows synchronous bindings. MediaPipe runs natively on C++ bypassing standard JS JSON pipelines to ensure <40ms processing speeds. Error: ${err.message}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, errMsg]);
    } finally {
      setIsSending(false);
    }
  };

  // Simple render helper for the hand bones
  const renderSkeletalCanvas = () => {
    const coords = (useWebcam && trackedLandmarks)
      ? trackedLandmarks.map(([x, y, z]) => [1 - x, y, z] as [number, number, number])
      : activePreset.coordinates;
    const width = 220;
    const height = 180;
    const cx = width / 2;
    const cy = height / 2 + 10;

    // Joint indices relationships for standard hand skeleton drawing (MediaPipe)
    const connections = [
      [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
      [0, 5], [5, 6], [6, 7], [7, 8],       // Index
      [5, 9], [9, 10], [10, 11], [11, 12],  // Index-Middle base & Middle
      [9, 13], [13, 14], [14, 15], [15, 16], // Middle-Ring base & Ring
      [13, 17], [17, 18], [18, 19], [19, 20], // Ring-Pinky base & Pinky
      [0, 17]                               // Palm base to Pinky MCP
    ];

    // Compute coordinate transformations with basic 3D rotation projection
    const projectedCoords = coords.map(([ox, oy, oz]) => {
      // Re-center coordinate system around (0.5, 0.5, 0)
      let x = ox - 0.5;
      let y = oy - 0.55;
      let z = oz;

      // Rotate around X-axis
      const cosX = Math.cos(rotationX);
      const sinX = Math.sin(rotationX);
      const y1 = y * cosX - z * sinX;
      const z1 = y * sinX + z * cosX;

      // Rotate around Y-axis
      const cosY = Math.cos(rotationY);
      const sinY = Math.sin(rotationY);
      const x2 = x * cosY + z1 * sinY;
      const z2 = -x * sinY + z1 * cosY;

      // Scale up and project
      const scaleFactor = 150 / (1 + z2 * 0.4); // Basic depth perspective
      return {
        px: cx + x2 * scaleFactor,
        py: cy + y1 * scaleFactor,
        pz: z2
      };
    });

    return (
      <svg
        className="w-full h-full cursor-grab active:cursor-grabbing bg-slate-950/60 rounded-xl border border-slate-800/80"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <defs>
          <radialGradient id="wristGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Outer instructions */}
        <text x="10" y="20" fill="#64748b" fontSize="9" className="select-none uppercase font-mono tracking-wider font-semibold">
          ← Hold & Drag to Rotate 3D Landmark Skeleton →
        </text>

        {/* Connection Bones */}
        {connections.map(([p1, p2], idx) => {
          const pt1 = projectedCoords[p1];
          const pt2 = projectedCoords[p2];
          if (!pt1 || !pt2) return null;

          return (
            <line
              key={`line-${idx}`}
              x1={pt1.px}
              y1={pt1.py}
              x2={pt2.px}
              y2={pt2.py}
              stroke="#06b6d4"
              strokeWidth={2 + Math.max(0, 1 - pt1.pz) * 1.5}
              strokeOpacity={0.85 - Math.max(-0.5, Math.min(0.5, pt1.pz)) * 0.4}
              strokeDasharray={p1 === 0 && p2 === 17 ? "2,2" : undefined}
            />
          );
        })}

        {/* Joint Points */}
        {projectedCoords.map((pt, idx) => {
          const size = idx === 0 ? 7 : idx === 4 || idx === 8 || idx === 12 || idx === 16 || idx === 20 ? 5 : 3.5;
          const color = idx === 0 ? "#ec4899" : idx === 4 || idx === 8 || idx === 12 || idx === 16 || idx === 20 ? "#34d399" : "#22d3ee";
          return (
            <g key={`joint-${idx}`}>
              {idx === 0 && (
                <circle cx={pt.px} cy={pt.py} r={18} fill="url(#wristGlow)" pointerEvents="none" />
              )}
              <circle
                cx={pt.px}
                cy={pt.py}
                r={size}
                fill={color}
                stroke="#020617"
                strokeWidth={1.5}
                className="transition-all duration-300"
              />
              {/* Tooltip or labels on joint tips for technical fidelity */}
              {(idx === 4 || idx === 8 || idx === 12 || idx === 16 || idx === 20) && (
                <text
                  x={pt.px + 6}
                  y={pt.py - 6}
                  fill="#94a3b8"
                  fontSize="8"
                  className="font-mono pointer-events-none select-none"
                >
                  J{idx}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  };

  const renderWebcamOverlay = () => {
    if (!useWebcam || !trackedLandmarks) return null;

    // Scale landmarks to 640x480 (with 1 - x flip for horizontal mirroring)
    const pts = trackedLandmarks.map(([x, y, z]) => ({
      x: (1 - x) * 640,
      y: y * 480
    }));

    const connections = [
      [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
      [0, 5], [5, 6], [6, 7], [7, 8],       // Index
      [5, 9], [9, 10], [10, 11], [11, 12],  // Middle
      [9, 13], [13, 14], [14, 15], [15, 16], // Ring
      [13, 17], [17, 18], [18, 19], [19, 20], // Pinky
      [0, 17]                               // Palm
    ];

    const indexTip = pts[8];

    return (
      <svg
        viewBox="0 0 640 480"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        {/* Connection bones — green glow like reference image */}
        {connections.map(([p1, p2], idx) => {
          const pt1 = pts[p1];
          const pt2 = pts[p2];
          if (!pt1 || !pt2) return null;
          return (
            <line
              key={`bone-${idx}`}
              x1={pt1.x}
              y1={pt1.y}
              x2={pt2.x}
              y2={pt2.y}
              stroke="rgba(120, 220, 120, 0.85)"
              strokeWidth={3}
              strokeLinecap="round"
            />
          );
        })}

        {/* Joint dots */}
        {pts.map((pt, idx) => {
          const isTip = idx === 4 || idx === 8 || idx === 12 || idx === 16 || idx === 20;
          return (
            <circle
              key={`joint-${idx}`}
              cx={pt.x}
              cy={pt.y}
              r={isTip ? 5 : 4}
              fill={isTip ? "#22c55e" : "#06b6d4"}
              stroke="#ffffff"
              strokeWidth={1.5}
            />
          );
        })}

        {/* Cybernetic HUD targeting reticle on index fingertip */}
        {indexTip && (
          <g>
            <circle cx={indexTip.x} cy={indexTip.y} r={14} fill="none" stroke="#eab308" strokeWidth={1.5} strokeDasharray="4,2" />
            <line x1={indexTip.x - 22} y1={indexTip.y} x2={indexTip.x - 14} y2={indexTip.y} stroke="#eab308" strokeWidth={1.5} />
            <line x1={indexTip.x + 14} y1={indexTip.y} x2={indexTip.x + 22} y2={indexTip.y} stroke="#eab308" strokeWidth={1.5} />
            <line x1={indexTip.x} y1={indexTip.y - 22} x2={indexTip.x} y2={indexTip.y - 14} stroke="#eab308" strokeWidth={1.5} />
            <line x1={indexTip.x} y1={indexTip.y + 14} x2={indexTip.x} y2={indexTip.y + 22} stroke="#eab308" strokeWidth={1.5} />
            <circle cx={indexTip.x} cy={indexTip.y} r={2} fill="#ffffff" />
            <text x={indexTip.x + 18} y={indexTip.y - 6} fill="#eab308" fontSize="10" fontFamily="monospace" fontWeight="bold">
              X:{Math.round(indexTip.x)} Y:{Math.round(indexTip.y)}
            </text>
          </g>
        )}
      </svg>
    );
  };


  return (
    <div className="flex flex-col h-screen w-screen bg-[#020617] text-slate-100 font-sans overflow-hidden">

      {/* 1. Header Banner */}
      <header className="flex items-center justify-between px-6 py-4 bg-[#020617] border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-500 border border-cyan-400/20 shadow-lg shadow-cyan-500/10">
            <span className="font-mono text-xl font-bold text-white tracking-wider">S</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight text-white">SignBridge</h1>
              <span className="px-2 py-0.5 text-[10px] font-bold font-mono tracking-wider bg-slate-800 text-slate-400 rounded-md border border-slate-700">v1.0.0</span>
            </div>
            <p className="text-xs text-slate-400 font-medium tracking-wide">Real-Time On-Device Sign Language Translation</p>
          </div>
        </div>

        {/* Status Indicators */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/60 rounded-lg border border-slate-800/80">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-semibold">Webcam Model Active</span>
          </div>
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-900/60 rounded-lg border border-slate-800/80 text-xs">
            <span className="text-slate-500 font-medium">Inference:</span>
            <span className="font-mono text-cyan-400 font-bold">{latencyMs}ms</span>
          </div>
        </div>
      </header>

      {/* Main Grid Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden gap-px bg-slate-850">

        {/* LEFT COLUMN: Camera Feed & Skeletal Overlay (7 columns) */}
        <div className="lg:col-span-7 flex flex-col bg-[#030712] p-6 justify-center items-center relative overflow-hidden border-r border-slate-800">

          <div className="w-full max-w-2xl aspect-[4/3] bg-slate-950 rounded-2xl overflow-hidden relative border-2 border-slate-800/80 shadow-2xl flex flex-col justify-between p-4">

            {/* Status tags */}
            <div className="flex justify-between items-center z-10 pointer-events-none">
              <span className="bg-slate-900/90 text-xs text-slate-400 font-mono px-2 py-1 rounded-md border border-slate-850">
                Resolution: 320x240
              </span>
              <span className="bg-emerald-950/90 text-xs text-emerald-400 font-mono px-2 py-1 rounded-md border border-emerald-850">
                Delegate: browser-js-wasm
              </span>
            </div>

            {/* Video & Skeletal overlay */}
            <div className="absolute inset-0 flex items-center justify-center">
              {useWebcam ? (
                <div className="w-full h-full relative">
                  {webcamError ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950 text-center p-6 text-sm text-red-400 space-y-3">
                      <AlertTriangle className="w-8 h-8 text-red-500" />
                      <p>{webcamError}</p>
                    </div>
                  ) : (
                    <>
                      {/* Real-Time Tracking HUD Overlay */}
                      <div className="absolute top-4 left-4 right-4 bg-slate-950/85 backdrop-blur-md rounded-xl border border-cyan-500/40 p-3 z-20 flex justify-between items-center select-none shadow-lg shadow-cyan-950/20">
                        <div className="flex items-center gap-3">
                          <div className="relative flex h-3 w-3">
                            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${trackedLandmarks ? "bg-green-400" : "bg-slate-400"}`}></span>
                            <span className={`relative inline-flex rounded-full h-3 w-3 ${trackedLandmarks ? "bg-green-500" : "bg-slate-500"}`}></span>
                          </div>
                          <div>
                            <div className="text-[11px] font-mono font-bold tracking-wider text-cyan-400">SIGNBRIDGE CNN + MEDIAPIPE</div>
                            <div className="text-[9px] font-medium text-slate-400 font-mono mt-0.5">
                              {cnnModelLoading ? "Loading CNN model..." : cnnModelLoaded ? "Sign Language MNIST · 24 ASL Letters · CNN Active" : "MediaPipe Hands · Landmark Classifier"}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          {/* CNN Predicted Letter */}
                          {cnnPrediction && (
                            <>
                              <div className="text-center px-2">
                                <span className="text-[8px] uppercase font-mono tracking-wider text-slate-500 block font-semibold">Letter</span>
                                <span className="text-lg font-black font-mono text-emerald-400 leading-none">
                                  {cnnPrediction.letter}
                                </span>
                              </div>
                              <div className="text-right">
                                <span className="text-[8px] uppercase font-mono tracking-wider text-slate-500 block font-semibold">Conf</span>
                                <span className={`text-xs font-black font-mono tracking-wider ${
                                  cnnPrediction.confidence > 0.8 ? "text-green-400" : cnnPrediction.confidence > 0.6 ? "text-yellow-400" : "text-orange-400"
                                }`}>
                                  {(cnnPrediction.confidence * 100).toFixed(0)}%
                                </span>
                              </div>
                              <div className="h-6 w-px bg-slate-800" />
                            </>
                          )}
                          <div className="text-right">
                            <span className="text-[8px] uppercase font-mono tracking-wider text-slate-500 block font-semibold">Hand</span>
                            <span className={`text-xs font-black font-mono tracking-wider ${trackedLandmarks ? "text-green-400" : "text-slate-400"}`}>
                              {trackedLandmarks ? "DETECTED" : "SCANNING"}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-[8px] uppercase font-mono tracking-wider text-slate-500 block font-semibold">{cnnModelLoaded ? "CNN" : "Model"}</span>
                            <span className={`text-[10px] font-bold font-mono ${
                              cnnModelLoaded ? "text-emerald-400" : cnnModelLoading ? "text-yellow-400" : "text-slate-500"
                            }`}>
                              {cnnModelLoaded ? "ACTIVE" : cnnModelLoading ? "LOADING" : "OFF"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <video
                        ref={videoRef}
                        className="w-full h-full object-cover scale-x-[-1]"
                        playsInline
                        muted
                      />
                      <div className="absolute inset-0 pointer-events-none z-10">
                        {renderWebcamOverlay()}
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="w-full h-full relative flex items-center justify-center bg-slate-950/50">
                  <div className="text-center space-y-4 max-w-sm p-6">
                    <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-500">
                      <Camera className="w-8 h-8" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-300">Webcam Not Started</h3>
                    <p className="text-xs text-slate-500">Enable your camera to start real-time MediaPipe hand tracking and gesture translation.</p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom bar indicator */}
            <div className="z-10 pointer-events-none flex justify-between items-center">
              <span className="bg-slate-900/90 text-[10px] text-slate-400 font-mono px-2 py-1 rounded border border-slate-850">
                FPS: {simulatedFPS}
              </span>
              <span className="bg-slate-900/90 text-[10px] text-slate-400 font-mono px-2 py-1 rounded border border-slate-850">
                {cnnModelLoaded ? "CNN · Sign Language MNIST" : `Temp: ${cpuTemp}°C`}
              </span>
            </div>

          </div>

          {/* CNN Prediction Display Card */}
          {useWebcam && (
            <div className="mt-4 w-full max-w-2xl mx-auto">
              {cnnModelLoading && !cnnModelLoaded && (
                <div className="bg-slate-900/80 backdrop-blur-sm rounded-xl border border-yellow-800/50 p-4 flex items-center gap-3">
                  <div className="w-5 h-5 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin" />
                  <div>
                    <div className="text-sm font-bold text-yellow-400">Loading CNN Model...</div>
                    <div className="text-xs text-slate-400">Downloading Sign Language MNIST weights</div>
                  </div>
                </div>
              )}

              {cnnModelLoaded && (
                <div className="bg-slate-900/80 backdrop-blur-sm rounded-xl border border-slate-800/50 p-4">
                  <div className="flex items-center gap-4">
                    {/* Big Letter */}
                    <div className="w-16 h-16 rounded-xl bg-slate-950 border-2 border-emerald-500/40 flex items-center justify-center shrink-0">
                      <span className={`text-3xl font-black font-mono ${cnnPrediction ? "text-emerald-400" : "text-slate-600"}`}>
                        {cnnPrediction ? cnnPrediction.letter : "?"}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-bold text-slate-200">
                          {cnnPrediction
                            ? `Letter ${cnnPrediction.letter} — ${getLetterDescription(cnnPrediction.letter)}`
                            : trackedLandmarks ? "Analyzing gesture..." : "Show hand to camera"
                          }
                        </span>
                      </div>

                      {/* Confidence bar */}
                      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            !cnnPrediction ? "bg-slate-700 w-0"
                            : cnnPrediction.confidence > 0.8 ? "bg-emerald-500"
                            : cnnPrediction.confidence > 0.6 ? "bg-yellow-500"
                            : "bg-orange-500"
                          }`}
                          style={{ width: cnnPrediction ? `${cnnPrediction.confidence * 100}%` : "0%" }}
                        />
                      </div>

                      <div className="flex items-center justify-between mt-1">
                        <span className="text-[10px] text-slate-500 font-mono">
                          {cnnPrediction ? `${(cnnPrediction.confidence * 100).toFixed(1)}% confidence` : "Waiting for prediction..."}
                        </span>
                        <span className="text-[10px] text-emerald-600 font-mono">
                          24 ASL Letters (A-Y)
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Webcam start/stop controls */}
          <div className="mt-4 flex items-center gap-4">
            <button
              onClick={() => setUseWebcam(!useWebcam)}
              className={`px-8 py-3 rounded-xl text-sm font-bold transition-all shadow-lg flex items-center gap-2 border ${useWebcam
                  ? "bg-red-950 hover:bg-red-900 text-red-400 border-red-900 shadow-red-950/20"
                  : "bg-cyan-950 hover:bg-cyan-900 text-cyan-400 border-cyan-800 shadow-cyan-950/20"
                }`}
            >
              <Camera className="w-4 h-4" />
              {useWebcam ? "STOP WEBCAM" : "START WEBCAM"}
            </button>


          </div>

        </div>

        {/* RIGHT COLUMN: Translation Output, Settings, History (5 columns) */}
        <div className="lg:col-span-5 flex flex-col bg-[#020617] overflow-y-auto p-6 space-y-6">

          {/* 1. Real-Time Translation Output Card */}
          <div className="p-5 bg-slate-900/40 rounded-2xl border border-slate-800/80 space-y-4">
            <span className="text-[10px] font-bold tracking-wider text-slate-500 uppercase font-mono block">
              Current Translated Sign
            </span>
            <div className="flex flex-col items-center justify-center py-6 bg-slate-950/80 rounded-xl border border-slate-900">
              <span className="text-slate-500 text-[10px] font-mono mb-2 uppercase">Result Poses State</span>
              <h2 className="text-3xl font-black text-cyan-400 tracking-wider font-mono">
                {useWebcam && !trackedLandmarks ? "NO HAND DETECTED" : activePreset.word}
              </h2>
              <div className="flex items-center gap-1.5 mt-3 px-3 py-1 bg-cyan-950/60 rounded border border-cyan-800/65 text-[10px] font-mono text-cyan-300 font-bold">
                <CheckCircle className="w-3.5 h-3.5" />
                Confidence: {Math.round(simulatedConfidence * 100)}%
              </div>
            </div>
          </div>

          {/* 2. Device Calibration Sliders */}
          <div className="p-5 bg-slate-900/40 rounded-2xl border border-slate-800/80 space-y-4">
            <span className="text-[10px] font-bold tracking-wider text-slate-500 uppercase font-mono flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-pink-400" /> Settings & Calibration
            </span>
            <div className="space-y-4">

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono text-slate-300">
                  <span>Minimum Translation Confidence</span>
                  <span className="text-cyan-400 font-bold">{Math.round(minConfidence * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="0.98"
                  step="0.05"
                  value={minConfidence}
                  onChange={(e) => setMinConfidence(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono text-slate-300">
                  <span>Stabilization Frames</span>
                  <span className="text-pink-400 font-bold">{debounceFrames} frames</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="10"
                  step="1"
                  value={debounceFrames}
                  onChange={(e) => setDebounceFrames(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-pink-400"
                />
              </div>

              <div className="flex items-center justify-between text-xs font-medium text-slate-300 pt-1">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-pink-500" /> Haptic Vibration Feedback
                </span>
                <button
                  onClick={() => setHapticEnabled(!hapticEnabled)}
                  className={`relative inline-flex h-5.5 w-11 items-center rounded-full transition-colors ${hapticEnabled ? "bg-cyan-500" : "bg-slate-800"}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${hapticEnabled ? "translate-x-6" : "translate-x-1"}`} />
                </button>
              </div>

            </div>
          </div>

          {/* 3. Predefined Sign Vocabulary List */}
          <div className="p-5 bg-slate-900/40 rounded-2xl border border-slate-800/80 space-y-3">
            <span className="text-[10px] font-bold tracking-wider text-slate-500 uppercase font-mono block">
              Supported Sign Poses
            </span>
            <div className="grid grid-cols-2 gap-2">
              {presetVocabulary.map((item) => (
                <button
                  key={item.word}
                  onClick={() => {
                    setActivePreset(item);
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all ${activePreset.word === item.word
                      ? "bg-cyan-950/40 border-cyan-800 text-cyan-400 font-bold"
                      : "bg-slate-950/60 border-slate-900 hover:border-slate-800 text-slate-400"
                    }`}
                >
                  <div className="text-xs font-bold truncate">{item.word}</div>
                  <div className="text-[9px] text-slate-500 truncate mt-0.5">{item.landmarksDescription}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 4. SQL Log History List */}
          <div className="p-5 bg-slate-900/40 rounded-2xl border border-slate-800/80 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold tracking-wider text-slate-500 uppercase font-mono flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-cyan-400" /> Translation Logs (SQLite WAL)
              </span>
              <button
                onClick={handleClearDbLogs}
                className="text-[9px] font-bold uppercase tracking-wider font-mono text-red-400 hover:text-red-300"
              >
                Clear
              </button>
            </div>

            <div className="border border-slate-800/80 rounded-xl overflow-hidden bg-slate-950/40">
              <table className="w-full text-[11px] font-mono border-collapse">
                <thead>
                  <tr className="bg-slate-900/60 text-slate-500 border-b border-slate-800 text-left">
                    <th className="p-2.5">Time</th>
                    <th className="p-2.5">Gesture</th>
                    <th className="p-2.5">Translation</th>
                    <th className="p-2.5 text-right">Conf</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900">
                  {dbLogs.slice().reverse().map((log) => (
                    <tr key={log.id} className="hover:bg-slate-900/20 text-slate-350">
                      <td className="p-2.5 text-slate-500">{log.timestamp.split(" ")[1] || log.timestamp}</td>
                      <td className="p-2.5 text-slate-400 truncate max-w-[100px]">{log.rawGesture}</td>
                      <td className="p-2.5 text-cyan-400 font-bold">{log.translatedText}</td>
                      <td className="p-2.5 text-right font-medium">{Math.round(log.confidence * 100)}%</td>
                    </tr>
                  ))}
                  {dbLogs.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-6 text-center text-slate-500">
                        No translation logs written. Start your webcam and perform signs to write log data.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
