
import React, { useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity } from "react-native";
import { useSettingsStore } from "../store/settingsStore";
import { SettingsRepository } from "../database/repositories/SettingsRepository";
import { useAuth } from "../features/auth/hooks/useAuth";

export const SettingsScreen: React.FC = () => {
  const { settings, setSettings, updateTheme, updateHighContrast, updateConfidenceThreshold } = useSettingsStore();
  const { logout } = useAuth();

  useEffect(() => {
    const loadSettings = async () => {
      const dbSettings = await SettingsRepository.get();
      setSettings(dbSettings);
    };
    loadSettings();
  }, [setSettings]);

  const handleConfidenceChange = async (val: number) => {
    updateConfidenceThreshold(val);
    const current = await SettingsRepository.get();
    await SettingsRepository.update({
      ...current,
      confidence_threshold: val,
    });
  };

  const handleHapticToggle = async (val: boolean) => {
    updateHighContrast(val);
    const current = await SettingsRepository.get();
    await SettingsRepository.update({
      ...current,
      high_contrast: val,
    });
  };

  const selectTheme = async (theme: "light" | "dark") => {
    updateTheme(theme);
    const current = await SettingsRepository.get();
    await SettingsRepository.update({
      ...current,
      theme,
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.sectionHeader}>Inference Calibration</Text>
      <View style={styles.card}>
        <View style={styles.settingRow}>
          <View>
            <Text style={styles.settingTitle}>Min Gesture Confidence</Text>
            <Text style={styles.settingDesc}>Current threshold: {Math.round(settings.confidence_threshold * 100)}%</Text>
          </View>
          <View style={styles.buttonGroup}>
            <TouchableOpacity
              style={[styles.smallBtn, settings.confidence_threshold === 0.8 && styles.activeBtn]}
              onPress={() => handleConfidenceChange(0.8)}
              accessibilityRole="button"
              accessibilityLabel="80 percent confidence threshold"
            >
              <Text style={styles.btnText}>80%</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.smallBtn, settings.confidence_threshold === 0.85 && styles.activeBtn]}
              onPress={() => handleConfidenceChange(0.85)}
              accessibilityRole="button"
              accessibilityLabel="85 percent confidence threshold"
            >
              <Text style={styles.btnText}>85%</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.smallBtn, settings.confidence_threshold === 0.9 && styles.activeBtn]}
              onPress={() => handleConfidenceChange(0.9)}
              accessibilityRole="button"
              accessibilityLabel="90 percent confidence threshold"
            >
              <Text style={styles.btnText}>90%</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.settingRow}>
          <View>
            <Text style={styles.settingTitle}>High Contrast Mode</Text>
            <Text style={styles.settingDesc}>Optimize colors for visibility</Text>
          </View>
          <Switch
            value={settings.high_contrast}
            onValueChange={handleHapticToggle}
            trackColor={{ false: "#1e293b", true: "#06b6d4" }}
            thumbColor={settings.high_contrast ? "#f8fafc" : "#94a3b8"}
            accessibilityRole="switch"
            accessibilityLabel="High contrast mode switch"
          />
        </View>
      </View>

      <Text style={styles.sectionHeader}>Theme Configuration</Text>
      <View style={styles.card}>
        <View style={styles.settingRow}>
          <View>
            <Text style={styles.settingTitle}>Theme Mode</Text>
            <Text style={styles.settingDesc}>Processor: {settings.theme}</Text>
          </View>
          <View style={styles.buttonGroup}>
            <TouchableOpacity
              style={[styles.smallBtn, settings.theme === "light" && styles.activeBtn]}
              onPress={() => selectTheme("light")}
              accessibilityRole="button"
              accessibilityLabel="Light theme mode"
            >
              <Text style={styles.btnText}>LIGHT</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.smallBtn, settings.theme === "dark" && styles.activeBtn]}
              onPress={() => selectTheme("dark")}
              accessibilityRole="button"
              accessibilityLabel="Dark theme mode"
            >
              <Text style={styles.btnText}>DARK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <Text style={styles.sectionHeader}>Account</Text>
      <View style={styles.card}>
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={logout}
          accessibilityRole="button"
          accessibilityLabel="Log Out"
          accessibilityHint="Clears session and redirects to login screen"
        >
          <Text style={styles.logoutBtnText}>Log Out</Text>
        </TouchableOpacity>
      </View>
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
  sectionHeader: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 12,
    marginTop: 8,
  },
  card: {
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginBottom: 20,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: "#1e293b",
  },
  settingTitle: {
    fontSize: 14,
    color: "#ffffff",
    fontWeight: "600",
  },
  settingDesc: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 2,
  },
  buttonGroup: {
    flexDirection: "row",
    gap: 6,
  },
  smallBtn: {
    backgroundColor: "#1e293b",
    borderWidth: 1,
    borderColor: "#334155",
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  activeBtn: {
    backgroundColor: "#0891b2",
    borderColor: "#22d3ee",
  },
  btnText: {
    color: "#ffffff",
    fontSize: 10,
    fontWeight: "bold",
  },
  logoutBtn: {
    backgroundColor: "rgba(244, 63, 94, 0.15)",
    borderWidth: 1,
    borderColor: "#f43f5e",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    marginVertical: 4,
  },
  logoutBtnText: {
    color: "#f43f5e",
    fontWeight: "bold",
    fontSize: 14,
  },
});

export default SettingsScreen;
