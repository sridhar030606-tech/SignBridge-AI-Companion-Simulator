import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ActivityIndicator } from "react-native";

interface LoginFormProps {
  onSubmit: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  onNavigateToRegister: () => void;
  isLoading: boolean;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSubmit, onNavigateToRegister, isLoading }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handlePress = async () => {
    setErrorMsg("");
    if (!username.trim() || !password.trim()) {
      setErrorMsg("Please fill in all fields.");
      return;
    }

    const res = await onSubmit(username, password);
    if (!res.success) {
      setErrorMsg(res.error || "Login failed");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Offline SignBridge</Text>
      <Text style={styles.subtitle}>Log in to continue</Text>

      {errorMsg ? (
        <Text 
          style={styles.errorText} 
          accessibilityRole="alert"
          accessibilityLiveRegion="assertive"
        >
          {errorMsg}
        </Text>
      ) : null}

      <TextInput
        style={styles.input}
        placeholder="Username"
        placeholderTextColor="#94a3b8"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        accessibilityLabel="Username Input"
        accessibilityHint="Enter your login username"
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#94a3b8"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        accessibilityLabel="Password Input"
        accessibilityHint="Enter your password"
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handlePress}
        disabled={isLoading}
        accessibilityRole="button"
        accessibilityLabel="Login Button"
        accessibilityHint="Tap to log in offline"
      >
        {isLoading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.buttonText}>Log In</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity 
        onPress={onNavigateToRegister}
        style={styles.linkContainer}
        accessibilityRole="link"
        accessibilityLabel="Navigate to Registration"
        accessibilityHint="Tap to register a new account"
      >
        <Text style={styles.linkText}>Don't have an account? Register</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: "#0f172a",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#334155",
    width: "100%",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#06b6d4",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#94a3b8",
    marginBottom: 24,
    textAlign: "center",
  },
  errorText: {
    color: "#f43f5e",
    fontSize: 14,
    marginBottom: 16,
    textAlign: "center",
  },
  input: {
    backgroundColor: "#1e293b",
    color: "#ffffff",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#334155",
  },
  button: {
    backgroundColor: "#06b6d4",
    borderRadius: 8,
    padding: 14,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "bold",
  },
  linkContainer: {
    marginTop: 16,
    alignItems: "center",
  },
  linkText: {
    color: "#38bdf8",
    fontSize: 14,
  },
});
