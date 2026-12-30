import FontAwesome from "@react-native-vector-icons/fontawesome";
import FontAwesome5 from "@react-native-vector-icons/fontawesome5";
import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
} from "expo-router/ui";
import {
  View,
  Pressable,
  Image,
  useColorScheme,
  Platform,
  DynamicColorIOS,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import React, { ComponentRef, Ref, useRef } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { NativeTabs } from "expo-router/native-tabs";
import { useColors } from "@/constants/context/ColorContext";

export default function TabLayout() {
  const { Colors, ThemeColors } = useColors();
  const iconSize = 25;
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const fadeColor = ThemeColors.Background;
  const fadeHeight = insets.bottom + 140;

  if (Platform.OS === "ios") {
    return (
      <NativeTabs
        tintColor={
          Platform.OS === "ios"
            ? DynamicColorIOS({
                dark: Colors.Orange,
                light: Colors.Orange,
              })
            : Colors.Orange
        }
      >
        <NativeTabs.Trigger name="index">
          <NativeTabs.Trigger.Icon sf="house.fill" md="house" />
          <NativeTabs.Trigger.Label hidden />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="times">
          <NativeTabs.Trigger.Icon
            sf="figure.pool.swim"
            md="4g_plus_mobiledata"
          />
          <NativeTabs.Trigger.Label hidden />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="club">
          <NativeTabs.Trigger.Icon
            src={
              colorScheme === "dark"
                ? require("../../assets/images/icons/teambbz.png")
                : require("../../assets/images/icons/teambbz-dark.png")
            }
          />
          <NativeTabs.Trigger.Label hidden />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="settings">
          <NativeTabs.Trigger.Icon sf="gear" />
          <NativeTabs.Trigger.Label hidden />
        </NativeTabs.Trigger>
      </NativeTabs>
    );
  }

  return (
    <Tabs>
      <TabSlot />
      <LinearGradient
        pointerEvents="none"
        colors={[`${fadeColor}00`, `${fadeColor}99`, `${fadeColor}F2`]}
        locations={[0, 0.5, 1]}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: fadeHeight,
        }}
      />
      <TabList
        style={{
          justifyContent: "center",
          alignSelf: "center",
          backgroundColor: ThemeColors.TabBackground,
          margin: 5,
          padding: 5,
          bottom: insets.bottom,
          gap: 10,
          borderRadius: 250,
          position: "absolute",
          borderColor: Colors.Orange,
          alignItems: "center",
        }}
      >
        <TabTrigger name="index" href="/" asChild>
          <TabButton>
            {(isFocused) => (
              <FontAwesome
                size={iconSize}
                name="home"
                color={isFocused ? Colors.Orange : "grey"}
              />
            )}
          </TabButton>
        </TabTrigger>

        <TabTrigger name="times" href="/times" asChild>
          <TabButton>
            {(isFocused) => (
              <FontAwesome5
                size={iconSize}
                name="swimmer"
                color={isFocused ? Colors.Orange : "grey"}
                style={[{ transform: [{ rotateY: "180deg" }] }]}
                iconStyle="solid"
              />
            )}
          </TabButton>
        </TabTrigger>

        <TabTrigger name="club" href="/club" asChild>
          <TabButton>
            {(isFocused) => (
              <Image
                source={
                  colorScheme === "dark"
                    ? require("../../assets/images/teambbz.png")
                    : require("../../assets/images/teambbz-dark.png")
                }
                style={{
                  height: iconSize,
                  width: iconSize,
                  tintColor: !isFocused ? "grey" : undefined,
                }}
              />
            )}
          </TabButton>
        </TabTrigger>

        <TabTrigger name="settings" href="/settings" asChild>
          <TabButton>
            {(isFocused) => (
              <FontAwesome
                name="cog"
                size={iconSize}
                color={isFocused ? Colors.Orange : "grey"}
              />
            )}
          </TabButton>
        </TabTrigger>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, "children" | "ref"> & {
  ref?: Ref<ComponentRef<typeof Pressable>>;
  children: (isFocused: boolean) => React.ReactNode;
};

function TabButton({ children, isFocused, ref, ...props }: TabButtonProps) {
  const colorScheme = useColorScheme();
  const { Colors, ThemeColors } = useColors();
  return (
    <View style={{ borderRadius: 25, overflow: "hidden" }}>
      <Pressable
        ref={ref}
        {...props}
        android_ripple={{
          color: "rgba(239, 139, 34, 0.22)",
          borderless: false,
          foreground: true,
        }}
        style={[
          {
            // backgroundColor: ThemeColors.DeselectedTabTriggerBackground,
            borderRadius: 25,
            paddingHorizontal: 20,
            paddingVertical: 13,
            justifyContent: "center",
            alignItems: "center",
          },
          isFocused && {
            backgroundColor: ThemeColors.SelectedTabTriggerBackground,
          },
        ]}
      >
        {children(Boolean(isFocused))}
      </Pressable>
    </View>
  );
}
