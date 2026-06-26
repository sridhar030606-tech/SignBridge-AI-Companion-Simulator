import React, { createContext, useContext, useState, useEffect } from "react";
import { useColorScheme } from "react-native";
import { colors, typography, spacing, radius } from "./designSystem";

export type ThemeType = "light" | "dark" | "highcontrast";

interface ThemeContextProps {
  theme: ThemeType;
  setTheme: (t: ThemeType) => void;
  colors: typeof colors.light;
  typography: typeof typography;
  spacing: typeof spacing;
  radius: typeof radius;
}

const ThemeContext = createContext<ThemeContextProps | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemScheme = useColorScheme();
  const [theme, setTheme] = useState<ThemeType>("light");

  useEffect(() => {
    if (systemScheme === "dark") {
      setTheme("dark");
    } else {
      setTheme("light");
    }
  }, [systemScheme]);

  const activeColors = colors[theme];

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        colors: activeColors,
        typography,
        spacing,
        radius,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
