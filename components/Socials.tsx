import { useColorScheme, View } from "react-native";
import SocialLink from "./SocialLink";
import { useColors } from "@/constants/context/ColorContext";

export default function Socials() {
  const colorScheme = useColorScheme();
  const { Colors, ThemeColors } = useColors();

  return (
    <View style={{ flexDirection: "row" }}>
      <SocialLink
        icon="link"
        size={26}
        url="https://www.b-b-z.nl/"
        style={{
          backgroundColor: ThemeColors.ModalBackground,
          padding: 10,
          borderRadius: 100,
          margin: 10,
          transform: [{ rotate: "90deg" }],
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
        version={6}
        brand={false}
      />
      <SocialLink
        icon="instagram"
        size={28}
        url="https://www.instagram.com/biesboschzwemmers/"
        style={{
          backgroundColor: ThemeColors.ModalBackground,
          padding: 10,
          borderRadius: 100,
          margin: 10,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      />
      <SocialLink
        icon="x-twitter"
        size={28}
        url="https://x.com/BiesBoschzw"
        style={{
          backgroundColor: ThemeColors.ModalBackground,
          padding: 10,
          borderRadius: 100,
          margin: 10,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
        version={6}
        brand
      />
      <SocialLink
        icon="facebook"
        size={28}
        url="https://www.facebook.com/Biesboschzwemmers"
        style={{
          backgroundColor: ThemeColors.ModalBackground,
          padding: 10,
          borderRadius: 100,
          margin: 10,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
        version={6}
        brand
      />
      <SocialLink
        icon="flickr"
        size={28}
        url="https://www.flickr.com/photos/biesboschzwemmers"
        style={{
          backgroundColor: ThemeColors.ModalBackground,
          padding: 10,
          borderRadius: 100,
          margin: 10,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
        version={6}
        brand
      />
    </View>
  );
}
