import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { useTranslationStore } from "../store/translationStore";
import { useHistoryStore } from "../store/historyStore";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/AppNavigator";

type TranslatorScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface Props {
  navigation: TranslatorScreenNavigationProp;
}

export const TranslatorScreen: React.FC<Props> = ({ navigation }) => {
  const currentTranslation = useTranslationStore((state) => state.currentTranslation);
  const setCurrentTranslation = useTranslationStore((state) => state.setCurrentTranslation);
  const historyRecords = useHistoryStore((state) => state.historyRecords);

  const handleClearText = () => {
    setCurrentTranslation("");
  };

  return (
    <View style={styles.container}>
      {/* Translation Output Container */}
      <View style={styles.translationContainer}>
        <Text style={styles.headerLabel}>Accumulated Translation Output</Text>
        <ScrollView style={styles.scrollArea}>
          <Text style={styles.textOutput}>
            {currentTranslation || "No gestures recognized yet. Tap 'Open Camera' to begin translation."}
          </Text>
        </ScrollView>
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.clearBtn]}
            onPress={handleClearText}
            disabled={!currentTranslation}
          >
            <Text style={[styles.actionBtnText, !currentTranslation && styles.disabledText]}>Clear Phrase</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.cameraBtn]}
            onPress={() => navigation.navigate("LiveCamera")}
          >
            <Text style={styles.cameraBtnText}>Open Camera</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick History List */}
      <View style={styles.recentHistoryContainer}>
        <Text style={styles.headerLabel}>Recent History Logs</Text>
        <ScrollView style={styles.recentList}>
          {historyRecords.slice(0, 5).map((log) => (
            <View key={log.id || Math.random()} style={styles.historyRow}>
              <View>
                <Text style={styles.historyGesture}>SIGN</Text>
                <Text style={styles.historyTranslation}>{log.translation}</Text>
              </View>
              <Text style={styles.historyConfidence}>{Math.round(log.confidence * 100)}%</Text>
            </View>
          ))}
          {historyRecords.length === 0 && (
            <Text style={styles.noHistoryText}>No logged translations. Run camera feed to populate logs.</Text>
          )}
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#020617",
    padding: 16,
    justifyContent: "space-between",
  },
  translationContainer: {
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
    borderRadius: 16,
    padding: 16,
    flex: 1,
    marginBottom: 16,
  },
  headerLabel: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 8,
  },
  scrollArea: {
    flex: 1,
    marginVertical: 12,
  },
  textOutput: {
    fontSize: 20,
    fontWeight: "600",
    color: "#f8fafc",
    lineHeight: 28,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderColor: "#1e293b",
    paddingTop: 12,
  },
  actionBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  clearBtn: {
    backgroundColor: "#1e293b",
  },
  actionBtnText: {
    color: "#ef4444",
    fontWeight: "bold",
    fontSize: 12,
  },
  disabledText: {
    opacity: 0.5,
  },
  cameraBtn: {
    backgroundColor: "#0891b2",
    flex: 1,
    marginLeft: 12,
  },
  cameraBtnText: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: 12,
  },
  recentHistoryContainer: {
    height: 180,
  },
  recentList: {
    flex: 1,
  },
  historyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: "#1e293b",
  },
  historyGesture: {
    fontSize: 9,
    fontFamily: "monospace",
    color: "#64748b",
  },
  historyTranslation: {
    fontSize: 14,
    color: "#e2e8f0",
    fontWeight: "600",
  },
  historyConfidence: {
    fontSize: 12,
    color: "#34d399",
    fontWeight: "bold",
  },
  noHistoryText: {
    color: "#475569",
    fontSize: 12,
    fontStyle: "italic",
    textAlign: "center",
    marginTop: 20,
  },
});

export default TranslatorScreen;
