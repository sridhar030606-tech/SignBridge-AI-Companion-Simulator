import React, { useState, useEffect } from "react";
import { View, StyleSheet, Text, TouchableOpacity, Dimensions } from "react-native";
import { CameraView } from "../components/CameraView";
import { LandmarkOverlay } from "../components/LandmarkOverlay";
import { useCameraStore } from "../store/cameraStore";
import { useTranslationStore } from "../store/translationStore";
import { useSettingsStore } from "../store/settingsStore";
import { useHistoryStore } from "../store/historyStore";
import { HistoryRepository } from "../database/repositories/HistoryRepository";
import { Landmark } from "../types";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// Mock landmarks for simulator demonstration
const MOCK_LANDMARKS: Landmark[] = [
  { x: 0.5, y: 0.8, z: 0.0 }, { x: 0.42, y: 0.75, z: -0.05 }, { x: 0.35, y: 0.7, z: -0.1 }, { x: 0.3, y: 0.64, z: -0.15 }, { x: 0.26, y: 0.58, z: -0.2 },
  { x: 0.45, y: 0.45, z: -0.05 }, { x: 0.42, y: 0.35, z: -0.15 }, { x: 0.4, y: 0.25, z: -0.25 }, { x: 0.38, y: 0.15, z: -0.32 },
  { x: 0.5, y: 0.45, z: -0.05 }, { x: 0.5, y: 0.32, z: -0.15 }, { x: 0.5, y: 0.22, z: -0.25 }, { x: 0.5, y: 0.12, z: -0.32 },
  { x: 0.55, y: 0.47, z: -0.05 }, { x: 0.56, y: 0.35, z: -0.15 }, { x: 0.57, y: 0.25, z: -0.25 }, { x: 0.58, y: 0.15, z: -0.32 },
  { x: 0.61, y: 0.5, z: -0.05 }, { x: 0.63, y: 0.4, z: -0.15 }, { x: 0.65, y: 0.3, z: -0.25 }, { x: 0.67, y: 0.2, z: -0.32 }
];

export const LiveCameraScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [landmarks, setLandmarks] = useState<Landmark[]>(MOCK_LANDMARKS);
  const [activeGesture, setActiveGesture] = useState<string>("HELLO");
  const [confidence, setConfidence] = useState<number>(0.96);
  const [frameAccumulator, setFrameAccumulator] = useState<number>(0);

  const fps = useCameraStore((state) => state.fps);
  const setFps = useCameraStore((state) => state.setFps);
  const latencyMs = useCameraStore((state) => state.latencyMs);
  const setLatencyMs = useCameraStore((state) => state.setLatencyMs);

  const currentTranslation = useTranslationStore((state) => state.currentTranslation);
  const setCurrentTranslation = useTranslationStore((state) => state.setCurrentTranslation);

  const addRecord = useHistoryStore((state) => state.addRecord);

  // We can default debounce frames to 4 if not in current settings table
  const debounceFrames = 4;

  // Simulated classification loop to drive visual animations in developer environment
  useEffect(() => {
    const interval = setInterval(() => {
      // Jitter landmarks slightly
      const jittered = MOCK_LANDMARKS.map(pt => ({
        x: Math.min(1.0, Math.max(0.0, pt.x + (Math.random() - 0.5) * 0.02)),
        y: Math.min(1.0, Math.max(0.0, pt.y + (Math.random() - 0.5) * 0.02)),
        z: pt.z + (Math.random() - 0.5) * 0.01
      }));
      setLandmarks(jittered);

      // Jitter telemetry
      const randLatency = Math.floor(28 + Math.random() * 10);
      const randFPS = 29.2 + Math.random() * 1.6;
      setLatencyMs(randLatency);
      setFps(randFPS);

      // Frame debounce simulation
      setFrameAccumulator(prev => {
        const next = prev + 1;
        if (next >= debounceFrames) {
          // Commit recognition
          handleRecognizedGesture();
          return 0;
        }
        return next;
      });

    }, 800);

    return () => clearInterval(interval);
  }, [debounceFrames]);

  const handleRecognizedGesture = async () => {
    // Append word to sentence
    const phrase = currentTranslation ? `${currentTranslation} ${activeGesture}` : activeGesture;
    setCurrentTranslation(phrase);

    // Save to SQLite
    const newLog = await HistoryRepository.save(activeGesture, confidence);
    addRecord(newLog);
  };

  const handleClose = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      {/* Immersive Viewfinder */}
      <CameraView onFrame={() => {}} isActive={true} />

      {/* Real-time Skeletal Overlay */}
      <LandmarkOverlay
        landmarks={landmarks}
        width={screenWidth}
        height={screenHeight - 120}
      />

      {/* Floating Status Bar */}
      <View style={styles.telemetryBar}>
        <View style={styles.telemetryItem}>
          <Text style={styles.telemetryLabel}>FPS</Text>
          <Text style={styles.telemetryVal}>{fps.toFixed(1)}</Text>
        </View>
        <View style={styles.telemetryItem}>
          <Text style={styles.telemetryLabel}>Latency</Text>
          <Text style={[styles.telemetryVal, styles.cyanText]}>{latencyMs}ms</Text>
        </View>
        <View style={styles.telemetryItem}>
          <Text style={styles.telemetryLabel}>Debounce Lock</Text>
          <Text style={styles.telemetryVal}>
            {frameAccumulator}/{debounceFrames}
          </Text>
        </View>
      </View>

      {/* Close Viewfinder Button */}
      <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
        <Text style={styles.closeBtnText}>✕ Close</Text>
      </TouchableOpacity>

      {/* Active Output Card */}
      <View style={styles.outputCard}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardHeaderLabel}>Recognized Gesture</Text>
          <Text style={styles.cardConfidence}>{Math.round(confidence * 100)}% Match</Text>
        </View>
        <Text style={styles.gestureResult}>{activeGesture}</Text>
        <Text style={styles.accumulatedLabel}>Sentence: {currentTranslation}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#020617",
  },
  telemetryBar: {
    position: "absolute",
    top: 48,
    left: 16,
    right: 16,
    backgroundColor: "rgba(15, 23, 42, 0.8)",
    borderWidth: 1,
    borderColor: "#1e293b",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  telemetryItem: {
    alignItems: "center",
  },
  telemetryLabel: {
    fontSize: 8,
    color: "#64748b",
    textTransform: "uppercase",
    fontWeight: "bold",
  },
  telemetryVal: {
    fontSize: 12,
    color: "#f8fafc",
    fontFamily: "monospace",
    fontWeight: "bold",
  },
  cyanText: {
    color: "#06b6d4",
  },
  closeBtn: {
    position: "absolute",
    top: 110,
    right: 16,
    backgroundColor: "rgba(244, 63, 94, 0.2)",
    borderWidth: 1,
    borderColor: "#f43f5e",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  closeBtnText: {
    color: "#f43f5e",
    fontSize: 11,
    fontWeight: "bold",
  },
  outputCard: {
    position: "absolute",
    bottom: 24,
    left: 16,
    right: 16,
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 10,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardHeaderLabel: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  cardConfidence: {
    fontSize: 10,
    color: "#34d399",
    fontWeight: "bold",
  },
  gestureResult: {
    fontSize: 28,
    fontWeight: "900",
    color: "#06b6d4",
    marginVertical: 4,
  },
  accumulatedLabel: {
    fontSize: 11,
    color: "#94a3b8",
    fontStyle: "italic",
    marginTop: 4,
  },
});

export default LiveCameraScreen;
