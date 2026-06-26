import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";

export const AboutScreen: React.FC = () => {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>SignBridge Mobile</Text>
        <Text style={styles.subtitle}>On-Device AI Translation Architecture</Text>
      </View>

      <Text style={styles.sectionHeader}>System Architecture</Text>
      <View style={styles.card}>
        <Text style={styles.bodyText}>
          SignBridge bypasses standard React Native JSON bridges. It utilizes native C++ JSI bindings to access camera buffers directly in memory.
        </Text>
        <Text style={styles.bodyText}>
          The AI pipeline processes raw images on a background native thread using:
          {"\n"}• MediaPipe Hand Landmark regressions.
          {"\n"}• High-speed LSTM gesture classification in TensorFlow Lite.
          {"\n"}• Async logging updates to SQLite using Write-Ahead Logging (WAL) parameters.
        </Text>
      </View>

      <Text style={styles.sectionHeader}>21 Joint Landmarks Map</Text>
      <View style={styles.card}>
        <Text style={styles.bodyText}>
          MediaPipe Hands maps 21 joint landmark coordinates (X, Y, Z coordinates):
          {"\n"}• Wrist: [0]
          {"\n"}• Thumb: [1..4]
          {"\n"}• Index: [5..8]
          {"\n"}• Middle: [9..12]
          {"\n"}• Ring: [13..16]
          {"\n"}• Pinky: [17..20]
        </Text>
      </View>

      <Text style={styles.sectionHeader}>Security & Privacy</Text>
      <View style={styles.card}>
        <Text style={styles.bodyText}>
          SignBridge processes images strictly in volatile memory (RAM). Raw camera video frames are discarded immediately after TFLite classification runs. Zero data ever leaves the local sandbox.
        </Text>
      </View>

      <Text style={styles.footerText}>SignBridge Project • Version 1.0.0 (Offline-First Build)</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#020617",
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 20,
    alignItems: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#ffffff",
  },
  subtitle: {
    fontSize: 12,
    color: "#06b6d4",
    marginTop: 4,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 10,
    marginTop: 8,
  },
  card: {
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  bodyText: {
    fontSize: 13,
    color: "#94a3b8",
    lineHeight: 20,
    marginBottom: 8,
  },
  footerText: {
    fontSize: 10,
    textAlign: "center",
    color: "#475569",
    marginTop: 20,
  },
});

export default AboutScreen;
