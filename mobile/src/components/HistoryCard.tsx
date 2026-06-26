import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { TranslationHistoryItem } from "../types";

interface HistoryCardProps {
  item: TranslationHistoryItem;
  onDelete: (id: number) => void;
}

export const HistoryCard: React.FC<HistoryCardProps> = ({ item, onDelete }) => {
  const formattedDate = new Date(item.created_at).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <View style={styles.card}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.gestureText}>{item.gesture}</Text>
          <Text style={styles.timeText}>{formattedDate}</Text>
        </View>
        <Text style={styles.translationText}>{item.translation}</Text>
        <View style={styles.footer}>
          <Text style={styles.confidenceLabel}>
            Confidence:{" "}
            <Text style={styles.confidenceVal}>{Math.round(item.confidence * 100)}%</Text>
          </Text>
        </View>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => onDelete(item.id)}
        accessibilityLabel="Delete item"
        accessibilityHint="Removes this log permanently from local database"
      >
        <Text style={styles.deleteButtonText}>✕</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#1e293b",
    borderRadius: 12,
    padding: 16,
    marginVertical: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#334155",
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  gestureText: {
    fontSize: 10,
    fontFamily: "monospace",
    color: "#94a3b8",
  },
  timeText: {
    fontSize: 10,
    color: "#64748b",
  },
  translationText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#06b6d4",
    marginVertical: 4,
  },
  footer: {
    marginTop: 4,
  },
  confidenceLabel: {
    fontSize: 11,
    color: "#94a3b8",
  },
  confidenceVal: {
    color: "#34d399",
    fontWeight: "bold",
  },
  deleteButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#312e81",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },
  deleteButtonText: {
    color: "#f43f5e",
    fontSize: 12,
    fontWeight: "bold",
  },
});

export default HistoryCard;
