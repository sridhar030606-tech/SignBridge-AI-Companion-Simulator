import React, { useEffect } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../../navigation/AppNavigator";
import { initializeDatabase } from "../../../database/db";
import { useAuth } from "../hooks/useAuth";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Splash">;

interface Props {
  navigation: NavigationProp;
}

export const SplashScreen: React.FC<Props> = ({ navigation }) => {
  const { checkSession } = useAuth();

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Initialize SQLite tables (including users and session)
        await initializeDatabase();
        
        // Restores active session if exists
        const hasSession = await checkSession();
        if (hasSession) {
          navigation.replace("MainTabs");
        } else {
          // Navigate to Login if no valid session
          navigation.replace("Login" as any);
        }
      } catch (err) {
        console.error("App startup initialization failure:", err);
        navigation.replace("Login" as any);
      }
    };

    const timer = setTimeout(initializeApp, 1500);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <View style={styles.logo}>
          <Text style={styles.logoChar}>S</Text>
        </View>
        <Text style={styles.title}>SignBridge</Text>
        <Text style={styles.subtitle}>Real-Time Offline Sign Language Translation</Text>
      </View>
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="small" color="#06b6d4" />
        <Text style={styles.loaderText}>Initializing Secure Offline Engine...</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#020617",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 64,
  },
  logoContainer: {
    alignItems: "center",
    marginTop: 120,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: "#0891b2",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#22d3ee",
    shadowColor: "#06b6d4",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  logoChar: {
    fontSize: 42,
    fontWeight: "bold",
    color: "#ffffff",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#ffffff",
    marginTop: 16,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 6,
    textAlign: "center",
  },
  loaderContainer: {
    alignItems: "center",
  },
  loaderText: {
    fontSize: 10,
    fontFamily: "monospace",
    color: "#475569",
    marginTop: 12,
  },
});

export default SplashScreen;
