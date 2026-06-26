import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ActivityIndicator } from "react-native";

interface RegisterFormProps {
  onSubmit: (username: string, password: string, displayName?: string) => Promise<{ success: boolean; error?: string }>;
  onNavigateToLogin: () => void;
  isLoading: boolean;
}

export const RegisterForm: React.FC<RegisterFormProps> = ({ onSubmit, onNavigateToLogin, isLoading }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handlePress = async () => {
    setErrorMsg("");
    if (!username.trim() || !password.trim()) {
      setErrorMsg("Username and password are required.");
      return;
    }

    const res = await onSubmit(username, password, displayName);
    if (!res.success) {
      setErrorMsg(res.error || "Registration failed");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Register Account</Text>
      <Text style={styles.subtitle}>Create a local offline account</Text>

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
        accessibilityHint="Enter a unique username"
      />

      <TextInput
        style={styles.input}
        placeholder="Display Name (Optional)"
        placeholderTextColor="#94a3b8"
        value={displayName}
        onChangeText={setDisplayName}
        accessibilityLabel="Display Name Input"
        accessibilityHint="Enter your display name (optional)"
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#94a3b8"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        accessibilityLabel="Password Input"
        accessibilityHint="Choose a secure password"
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handlePress}
        disabled={isLoading}
        accessibilityRole="button"
        accessibilityLabel="Register Button"
        accessibilityHint="Tap to register and log in offline"
      >
        {isLoading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.buttonText}>Register</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity 
        onPress={onNavigateToLogin}
        style={styles.linkContainer}
        accessibilityRole="link"
        accessibilityLabel="Navigate to Login Screen"
        accessibilityHint="Tap to return to login"
      >
        <Text style={styles.linkText}>Already have an account? Log In</Text>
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
