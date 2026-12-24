import { StyleProp, useColorScheme, ViewStyle } from "react-native";
import { Pressable, PressableProps } from "react-native";
import { useColors } from "@/constants/context/ColorContext";

/**
 * TODO: May need to comment react-native and uncommment react-native-gesture-handler.
 * Used to do it with RNGH, but didnt work after upgrading to expo-sdk@54
 */

type ButtonComponentProps = PressableProps & { style: StyleProp<ViewStyle> };

export default function ButtonComponent(props: ButtonComponentProps) {
  const { Colors, ThemeColors } = useColors();

  return (
    <Pressable
      {...props}
      style={[
        {
          backgroundColor: ThemeColors.Background,
          borderRadius: 8,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",
          borderColor: Colors.Orange,
          borderWidth: 1,
        },
        props.style,
      ]}
    />
  );
}
