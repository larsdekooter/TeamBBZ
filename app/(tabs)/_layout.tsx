import FontAwesome from "@react-native-vector-icons/fontawesome";
import FontAwesome5 from "@react-native-vector-icons/fontawesome5";
import { Tabs } from "expo-router";
import {
  DynamicColorIOS,
  Image,
  StyleSheet,
  useColorScheme,
  View,
} from "react-native";
import { Colors } from "@/constants/enums";
import { Platform } from "react-native";
import { NativeTabs } from "expo-router/native-tabs";

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const iconSize = 35;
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
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.Orange,
        tabBarInactiveTintColor: "grey",
        animation: "shift",
        tabBarShowLabel: false,
        tabBarLabelStyle: { height: 0 },
        tabBarStyle: {
          backgroundColor:
            colorScheme == "dark"
              ? Colors.DarkBackground
              : Colors.LightBackground,
          height: 60,
        },
        sceneStyle: {
          backgroundColor:
            colorScheme === "dark"
              ? Colors.DarkBackground
              : Colors.LightBackground,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => (
            <FontAwesome
              size={iconSize}
              name="home"
              color={color}
              style={{ height: 40, marginTop: 20, marginBottom: 10, width: 40 }}
            />
          ),
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profiel",
          tabBarIcon: ({ color }) => (
            <FontAwesome5
              size={iconSize}
              name="swimmer"
              color={color}
              style={[
                { height: 40, marginTop: 20, marginBottom: 10, width: 40 },
                { transform: [{ rotateY: "180deg" }] },
              ]}
              iconStyle="solid"
            />
          ),
          headerShown: false,
          href: null,
        }}
      />
      <Tabs.Screen
        name="times"
        options={{
          title: "Tijden",
          tabBarIcon: ({ color }) => (
            <FontAwesome5
              size={iconSize}
              name="swimmer"
              color={color}
              style={[
                { height: 40, marginTop: 20, marginBottom: 10, width: 40 },
                { transform: [{ rotateY: "180deg" }] },
              ]}
              iconStyle="solid"
            />
          ),
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="club"
        options={{
          title: "TeamBBZ",
          tabBarIcon: ({ color, focused }) => {
            return (
              <Image
                source={
                  colorScheme === "dark"
                    ? require("../../assets/images/teambbz.png")
                    : require("../../assets/images/teambbz-dark.png")
                }
                style={[
                  {
                    height: iconSize,
                    width: iconSize,
                    tintColor: !focused ? "grey" : undefined,
                  },
                  { height: 40, marginTop: 20, marginBottom: 10, width: 40 },
                ]}
              />
            );
          },
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Instellingen",
          tabBarIcon: ({ color }) => (
            <FontAwesome
              size={iconSize}
              name="cog"
              color={color}
              style={{ height: 40, marginTop: 20, marginBottom: 10, width: 40 }}
            />
          ),
          headerShown: false,
        }}
      />
    </Tabs>
  );
}
