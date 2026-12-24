import { ReactNode, createContext, useContext } from "react";
import { Colors, DarkModeColors, LightModeColors } from "../enums";
import { useColorScheme } from "react-native";

interface ColorContextType {
  Colors: typeof Colors;
  ThemeColors: typeof DarkModeColors | typeof LightModeColors;
}

const ColorContext = createContext<ColorContextType>({
  Colors: Colors,
  ThemeColors: DarkModeColors,
});

export function ColorProvider({ children }: { children: ReactNode }) {
  const colorScheme = useColorScheme();

  return (
    <ColorContext.Provider
      value={{
        Colors: Colors,
        ThemeColors: colorScheme === "dark" ? DarkModeColors : LightModeColors,
      }}
    >
      {children}
    </ColorContext.Provider>
  );
}

export const useColors = () => useContext(ColorContext);
