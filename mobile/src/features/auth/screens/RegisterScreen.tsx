import React from "react";
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../../navigation/AppNavigator";
import { useAuth } from "../hooks/useAuth";
import { RegisterForm } from "../components/RegisterForm";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Splash">;

interface Props {
  navigation: NavigationProp;
}

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const { register, isLoading } = useAuth();

  const handleRegisterSubmit = async (username: string, password: string, displayName?: string) => {
    const res = await register(username, password, displayName);
    if (res.success) {
      navigation.replace("MainTabs");
    }
    return res;
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <RegisterForm
          onSubmit={handleRegisterSubmit}
          onNavigateToLogin={() => navigation.navigate("Login" as any)}
          isLoading={isLoading}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#020617",
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
  },
});

export default RegisterScreen;
