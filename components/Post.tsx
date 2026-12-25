import { useColors } from "@/constants/context/ColorContext";
import { textColor } from "@/constants/functions";
import { PostRegexes } from "@/constants/regex";
import { Post } from "@/constants/types";
import { openBrowserAsync } from "expo-web-browser";
import { useEffect, useRef, useState } from "react";
import { Image, Text, useColorScheme, View } from "react-native";
import { Pressable } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

export default function PostComponent({
  post,
  compact = true,
  empty = false,
}: {
  post: Post;
  compact?: boolean;
  empty?: boolean;
}) {
  const colorScheme = useColorScheme();
  const scalingHeightAnim = useSharedValue(0);
  const scalingWidthtAnim = useSharedValue(0);
  const { Colors, ThemeColors } = useColors();

  useEffect(() => {
    scalingHeightAnim.value = withTiming(compact ? 300 / 5 : 300 / 2, {
      duration: 100,
    });
    scalingWidthtAnim.value = withTiming(compact ? 453 / 5 : 453 / 2, {
      duration: 100,
    });
  }, [compact]);

  const sizeAnimatedStyle = useAnimatedStyle(() => ({
    height: scalingHeightAnim.value,
    width: scalingWidthtAnim.value,
  }));

  return !empty ? (
    <Pressable
      style={{
        flex: 1,
        alignItems: "center",
      }}
      onPress={async () => {
        await openBrowserAsync(post.link);
      }}
    >
      <View
        style={{
          flex: 1,
          borderColor: Colors.Orange,
          borderWidth: 1,
          width: compact ? "auto" : "80%",
          justifyContent: "center",
          alignItems: "center",
          borderRadius: 10,
          paddingVertical: 5,
          marginVertical: 5,
          flexDirection: compact ? "row" : "column",
          padding: compact ? 10 : 0,
        }}
      >
        <Animated.Image
          source={{ uri: post.image }}
          style={[
            {
              borderRadius: 10,
            },
            sizeAnimatedStyle,
          ]}
          // borderRadius={10}
        />
        <Text
          style={{
            ...textColor(colorScheme),
            textAlign: "center",
            width: "70%",
          }}
        >
          {post.title}
          <Text style={{ color: "grey", fontStyle: "italic" }}>{`\n${
            post.link.match(PostRegexes.PostDateRegex)![0]
          }`}</Text>
        </Text>
      </View>
    </Pressable>
  ) : (
    <View style={{ width: "100%", height: compact ? 300 / 5 + 10 : 80 }}></View>
  );
}
