import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/AppNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "TranslationResult">;

export const TranslationResultScreen: React.FC<Props> = ({ route, navigation }) => {
  const { text, confidence } = route.params;

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.categoryLabel}>CLASSIFICATION RESULTS</Text>
        <Text style={styles.translatedText}>"{text}"</Text>

        <View style={styles.divider} />

        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Prediction Match</Text>
          <Text style={styles.statValue}>{Math.round(confidence * 100)}%</Text>
        </View>

        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Algorithm Model</Text>
          <Text style={styles.statValue}>LSTM-Quantized TFLite</Text>
        </View>

        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Hardware Delegate</Text>
          <Text style={styles.statValue}>NNAPI Acceleration</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.backBtn}
        onPress={() => navigation.navigate("MainTabs")}
      >
        <Text style={styles.backBtnText}>Return to Translator</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#020617",
    padding: 24,
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#0f172a",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#06b6d4",
    padding: 24,
    shadowColor: "#06b6d4",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  categoryLabel: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#64748b",
    letterSpacing: 1.5,
    textAlign: "center",
    marginBottom: 16,
  },
  translatedText: {
    fontSize: 32,
    fontWeight: "900",
    color: "#ffffff",
    textAlign: "center",
    marginBottom: 24,
  },
  divider: {
    height: 1,
    backgroundColor: "#1e293b",
    marginVertical: 16,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  statLabel: {
    color: "#94a3b8",
    fontSize: 13,
  },
  statValue: {
    color: "#06b6d4",
    fontWeight: "bold",
    fontSize: 13,
  },
  backBtn: {
    marginTop: 32,
    backgroundColor: "#1e293b",
    borderWidth: 1,
    borderColor: "#334155",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  backBtnText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "bold",
  },
});

export default TranslationResultScreen;
