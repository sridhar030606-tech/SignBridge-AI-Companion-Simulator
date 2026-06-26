import React from "react";
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../../navigation/AppNavigator";
import { useAuth } from "../hooks/useAuth";
import { LoginForm } from "../components/LoginForm";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Splash">;

interface Props {
  navigation: NavigationProp;
}

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const { login, isLoading } = useAuth();

  const handleLoginSubmit = async (username: string, password: string) => {
    const res = await login(username, password);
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
        <LoginForm
          onSubmit={handleLoginSubmit}
          onNavigateToRegister={() => navigation.navigate("Register" as any)}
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

export default LoginScreen;
