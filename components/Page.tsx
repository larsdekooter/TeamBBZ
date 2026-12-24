import {
  Platform,
  StyleProp,
  StyleSheet,
  useColorScheme,
  ViewStyle,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useColors } from "@/constants/context/ColorContext";

export default function Page({
  children,
  style,
}: {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const colorScheme = useColorScheme();
  const { Colors, ThemeColors } = useColors();

  // if (Platform.OS === "ios") {
  //   return (
  //     <GestureHandlerRootView
  //       style={[
  //         colorScheme === "light"
  //           ? stylesLight.container
  //           : stylesDark.container,
  //         style,
  //       ]}
  //     >
  //       {children}
  //     </GestureHandlerRootView>
  //   );
  // }
  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: ThemeColors.Background,
        }}
      >
        <GestureHandlerRootView
          style={[
            {
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: ThemeColors.Background,
            },
            style,
          ]}
        >
          {children}
        </GestureHandlerRootView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
