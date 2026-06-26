import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

// Screens
import SplashScreen from "../features/auth/screens/SplashScreen";
import LoginScreen from "../features/auth/screens/LoginScreen";
import RegisterScreen from "../features/auth/screens/RegisterScreen";
import HomeScreen from "../screens/HomeScreen";
import TranslatorScreen from "../screens/TranslatorScreen";
import LiveCameraScreen from "../screens/LiveCameraScreen";
import TranslationResultScreen from "../screens/TranslationResultScreen";
import HistoryScreen from "../screens/HistoryScreen";
import DatasetCollectorScreen from "../screens/DatasetCollectorScreen";
import SettingsScreen from "../screens/SettingsScreen";
import AboutScreen from "../screens/AboutScreen";

// Stores
import { useAuthStore } from "../store/authStore";

// Navigator Param Lists
export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
  MainTabs: undefined;
  LiveCamera: undefined;
  TranslationResult: { text: string; confidence: number };
};

export type TabParamList = {
  HomeTab: undefined;
  TranslatorTab: undefined;
  HistoryTab: undefined;
  DatasetTab: undefined;
  SettingsTab: undefined;
  AboutTab: undefined;
};

import { useTheme } from "../theme/ThemeContext";

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const TabNavigator = () => {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.divider,
        },
        headerStyle: {
          backgroundColor: colors.surface,
        },
        headerTintColor: colors.textPrimary,
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{ title: "Home" }}
      />
      <Tab.Screen
        name="TranslatorTab"
        component={TranslatorScreen}
        options={{ title: "Translator" }}
      />
      <Tab.Screen
        name="HistoryTab"
        component={HistoryScreen}
        options={{ title: "History" }}
      />
      <Tab.Screen
        name="DatasetTab"
        component={DatasetCollectorScreen}
        options={{ title: "Collector" }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsScreen}
        options={{ title: "Settings" }}
      />
      <Tab.Screen
        name="AboutTab"
        component={AboutScreen}
        options={{ title: "About" }}
      />
    </Tab.Navigator>
  );
};

export const AppNavigator = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#020617" },
        }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        {!isAuthenticated ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={TabNavigator} />
            <Stack.Screen name="LiveCamera" component={LiveCameraScreen} />
            <Stack.Screen name="TranslationResult" component={TranslationResultScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
export default AppNavigator;
