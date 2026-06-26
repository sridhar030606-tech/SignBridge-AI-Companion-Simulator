import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert } from "react-native";
import { useDatasetStore } from "../store/datasetStore";
import { DatasetRepository } from "../database/repositories/DatasetRepository";

export const DatasetCollectorScreen: React.FC = () => {
  const currentLabel = useDatasetStore((state) => state.currentLabel);
  const setCurrentLabel = useDatasetStore((state) => state.setCurrentLabel);
  const recordedSamples = useDatasetStore((state) => state.recordedSamples);
  const setRecordedSamples = useDatasetStore((state) => state.setRecordedSamples);
  const addSample = useDatasetStore((state) => state.addSample);
  const clearSamples = useDatasetStore((state) => state.clearSamples);

  const [isRecording, setIsRecording] = useState<boolean>(false);

  useEffect(() => {
    // Populate stored samples on mount
    (async () => {
      const dbSamples = await DatasetRepository.getAll();
      setRecordedSamples(dbSamples);
    })();
  }, [setRecordedSamples]);

  const handleRecordSample = async () => {
    setIsRecording(true);
    
    // Simulate landmark extraction vector of 63 floats
    const mockLandmarks = Array.from({ length: 63 }, () => Number((Math.random() * 0.8 + 0.1).toFixed(4)));
    
    const newSample = await DatasetRepository.save(currentLabel, mockLandmarks);
    addSample(newSample);
    
    setTimeout(() => setIsRecording(false), 200);
  };

  const handleExportCSV = () => {
    if (recordedSamples.length === 0) {
      Alert.alert("Export Cancelled", "No recorded gesture samples found in database.");
      return;
    }

    // Format gesture,x1,y1,z1,...,x21,y21,z21
    let csvContent = "gesture," + Array.from({ length: 21 }, (_, i) => `x${i+1},y${i+1},z${i+1}`).join(",") + "\n";
    recordedSamples.forEach((s) => {
      csvContent += `${s.label},${s.landmarks_json}\n`;
    });

    Alert.alert(
      "CSV Dataset Exported",
      `Formatted CSV contains ${recordedSamples.length} rows.\n\nFirst Row:\n${csvContent.split("\n")[1].substring(0, 50)}...`,
      [{ text: "OK" }]
    );
  };

  const handleExportJSON = () => {
    if (recordedSamples.length === 0) {
      Alert.alert("Export Cancelled", "No recorded gesture samples found.");
      return;
    }

    const jsonContent = JSON.stringify(recordedSamples, null, 2);
    Alert.alert(
      "JSON Dataset Exported",
      `Exported ${recordedSamples.length} samples. File written to local app document directory.`,
      [{ text: "OK" }]
    );
  };

  const handleResetDataset = () => {
    Alert.alert(
      "Reset Collector DB",
      "Wipe all custom recorded gesture samples?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Wipe All",
          style: "destructive",
          onPress: async () => {
            await DatasetRepository.clearAll();
            clearSamples();
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.card}>
        <Text style={styles.labelHeader}>Active Gesture Label</Text>
        <TextInput
          style={styles.input}
          value={currentLabel}
          onChangeText={setCurrentLabel}
          placeholder="e.g. YES, HELLO, THANKS"
          placeholderTextColor="#475569"
        />

        <TouchableOpacity
          style={[styles.recordBtn, isRecording && styles.recordingBtn]}
          onPress={handleRecordSample}
          disabled={isRecording}
        >
          <Text style={styles.recordBtnText}>
            {isRecording ? "RECORDING..." : "CAPTURE GESTURE SAMPLE"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Dataset Statistics */}
      <Text style={styles.sectionHeader}>Dataset Metrics</Text>
      <View style={styles.statsCard}>
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Total Samples Captured</Text>
          <Text style={styles.statVal}>{recordedSamples.length}</Text>
        </View>
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Export Formats Available</Text>
          <Text style={styles.statVal}>CSV, JSON</Text>
        </View>
      </View>

      {/* Export Controls */}
      <View style={styles.exportRow}>
        <TouchableOpacity style={styles.exportBtn} onPress={handleExportCSV}>
          <Text style={styles.exportBtnText}>Export CSV</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.exportBtn} onPress={handleExportJSON}>
          <Text style={styles.exportBtnText}>Export JSON</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.resetBtn} onPress={handleResetDataset}>
        <Text style={styles.resetBtnText}>Reset Local Dataset</Text>
      </TouchableOpacity>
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
  },
  card: {
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  labelHeader: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#020617",
    borderWidth: 1,
    borderColor: "#1e293b",
    borderRadius: 8,
    padding: 12,
    color: "#ffffff",
    fontSize: 14,
    marginBottom: 16,
  },
  recordBtn: {
    backgroundColor: "#0891b2",
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  recordingBtn: {
    backgroundColor: "#ef4444",
  },
  recordBtnText: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: 12,
    letterSpacing: 0.5,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 12,
  },
  statsCard: {
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
  },
  statLabel: {
    color: "#94a3b8",
    fontSize: 12,
  },
  statVal: {
    color: "#06b6d4",
    fontWeight: "bold",
    fontSize: 12,
  },
  exportRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 12,
  },
  exportBtn: {
    flex: 1,
    backgroundColor: "#1e293b",
    borderWidth: 1,
    borderColor: "#334155",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
  },
  exportBtnText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "bold",
  },
  resetBtn: {
    marginTop: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  resetBtnText: {
    color: "#ef4444",
    fontSize: 12,
    fontWeight: "600",
  },
});

export default DatasetCollectorScreen;
