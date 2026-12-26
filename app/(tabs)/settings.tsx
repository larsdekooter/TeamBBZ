import {
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
  Appearance,
  Platform,
} from "react-native";
import Page from "../../components/Page";
import { textColor } from "@/constants/functions";
import ButtonComponent from "@/components/ButtonComponent";
import { nativeApplicationVersion, nativeBuildVersion } from "expo-application";
import Socials from "@/components/Socials";
import FontAwesome from "@react-native-vector-icons/fontawesome";
import Switch from "@/components/Switch";
import TeamBBZSQLite from "@/constants/TeamBBZSQLite";
import SegmentedControl from "@expo/ui/community/segmented-control";
import { useTimes } from "@/constants/context/TimesContext";
import { useProfile } from "@/constants/context/ProfileContext";
import { useColors } from "@/constants/context/ColorContext";
import { Host, Slider } from "@expo/ui";

export default function Settings() {
  const colorScheme = useColorScheme();
  const { refreshTimes, times } = useTimes();
  const { refreshProfile, profile } = useProfile();
  const { Colors, ThemeColors } = useColors();

  if (profile && profile.username.length > 0) {
    return (
      <Page style={{ marginBottom: 30 }}>
        <View
          style={{
            borderColor: "grey",
            borderWidth: 1,
            borderRadius: 6,
            width: Dimensions.get("window").width * 0.95,
            paddingVertical: 10,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              paddingVertical: 5,
              paddingHorizontal: 15,
            }}
          >
            <Text style={textColor(colorScheme)}>Naam</Text>
            <Text style={textColor(colorScheme)}>{profile.username}</Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              paddingVertical: 5,
              paddingHorizontal: 15,
            }}
          >
            <Text style={textColor(colorScheme)}>E-mail</Text>
            <Text style={textColor(colorScheme)}>{profile.email}</Text>
          </View>
          <View style={{ paddingHorizontal: 15 }}>
            <ButtonComponent
              onPress={async () => {
                await TeamBBZSQLite.sql`DELETE FROM profile WHERE id = 1`;
                await refreshProfile();
              }}
              style={{
                paddingHorizontal: 15,
                marginVertical: 10,
                paddingVertical: 10,
              }}
            >
              <Text style={[textColor(colorScheme), { fontWeight: "bold" }]}>
                Log uit
              </Text>
            </ButtonComponent>
          </View>
          <View
            style={{
              flexDirection: "row",
              paddingHorizontal: 15,
              borderTopColor: "grey",
              borderTopWidth: 1,
              paddingVertical: 10,
              paddingBottom: 10,
            }}
          >
            <Text
              style={[textColor(colorScheme), { textAlign: "left", flex: 1 }]}
            >
              Versie
            </Text>
            <Text
              style={[textColor(colorScheme), { textAlign: "right", flex: 1 }]}
            >
              {nativeApplicationVersion} - {nativeBuildVersion}
            </Text>
          </View>
          <Pressable
            style={{
              flexDirection: "row",
              paddingHorizontal: 15,
              borderTopColor: "grey",
              borderTopWidth: 1,
              paddingTop: 10,
              justifyContent: "space-between",
              alignItems: "center",
            }}
            onPress={async () => {
              await TeamBBZSQLite.sql`UPDATE settings SET darkMode = ${colorScheme === "dark" ? 0 : 1} WHERE darkMode = ${colorScheme === "dark" ? 1 : 0}`;
              Appearance.setColorScheme(
                colorScheme === "light" ? "dark" : "light",
              );
              await refreshProfile();
            }}
          >
            <Text style={[textColor(colorScheme)]}>Thema</Text>
            <FontAwesome
              name={colorScheme === "light" ? "sun-o" : "moon-o"}
              color={textColor(colorScheme).color}
              size={20}
            />
          </Pressable>
          <View
            style={{
              justifyContent: "center",
              alignItems: "center",
              borderTopColor: "grey",
              borderTopWidth: 1,
              marginTop: 10,
              paddingBottom: 5,
            }}
          >
            <ButtonComponent
              onPress={async () => {
                await TeamBBZSQLite.sql`DELETE FROM times WHERE id > 0`;
                await refreshTimes();
              }}
              style={{ width: "90%", paddingVertical: 10, marginTop: 10 }}
              android_ripple={{
                color: Colors.Orange,
              }}
            >
              <Text style={[textColor(colorScheme), { fontWeight: "bold" }]}>
                Verwijder alle tijden
              </Text>
            </ButtonComponent>
            <Text style={[{ fontStyle: "italic", color: "gray" }]}>
              {times.length} tijden opgeslagen
            </Text>
          </View>

          <View
            style={{
              flexDirection: "column",
              paddingHorizontal: 15,
              borderTopColor: "grey",
              borderTopWidth: 1,
              paddingTop: 10,
              justifyContent: "center",
              marginBottom: 10,
            }}
          >
            <Text style={[textColor(colorScheme), { textAlign: "center" }]}>
              Voeg tijden toe vanuit de resultatenpagina
            </Text>
            {Platform.OS === "ios" && <View style={{ paddingVertical: 5 }} />}
            <SegmentedControl
              appearance={colorScheme ?? "light"}
              values={["Nooit", "Bijwerken", "Altijd"]}
              selectedIndex={profile.autoSaveTimes}
              onChange={async (event) => {
                await TeamBBZSQLite.sql`UPDATE profile SET autoSaveTimes = ${event.nativeEvent.selectedSegmentIndex} WHERE id = 1`;
                await refreshProfile();
              }}
            />
          </View>
          <View
            style={{
              flexDirection: "column",
              paddingHorizontal: 15,
              borderTopColor: "grey",
              borderTopWidth: 1,
              paddingTop: 10,
              justifyContent: "center",
              marginBottom: 10,
              alignItems: "center",
            }}
          >
            <Text style={[textColor(colorScheme)]}>Sorteer tijden op</Text>
            <SegmentedControl
              values={["Voornaam", "Achternaam"]}
              appearance={colorScheme ?? "light"}
              selectedIndex={profile.sortLastName ?? 0}
              onChange={async (event) => {
                await TeamBBZSQLite.sql`
                  UPDATE profile 
                  SET sortLastName = ${event.nativeEvent.selectedSegmentIndex}
                  WHERE id = 1;`;
                await refreshProfile();
              }}
              style={{ width: "100%" }}
            />
          </View>
          <View
            style={{
              flexDirection: "column",
              paddingHorizontal: 15,
              borderTopColor: "grey",
              borderTopWidth: 1,
              paddingTop: 10,
              justifyContent: "center",
              marginBottom: 10,
              alignItems: "center",
            }}
          >
            <Text style={[textColor(colorScheme)]}>
              Ratelimit wacht tijd: {profile.ratelimitWait ?? 500}ms
            </Text>
            <Host
              matchContents={{ vertical: true }}
              style={{ width: "100%" }}
              seedColor={Colors.Orange}
            >
              <Slider
                value={profile.ratelimitWait ?? 250}
                onValueChange={async (value) => {
                  await TeamBBZSQLite.sql`UPDATE profile SET ratelimitWait = ${value} WHERE id = 1`;
                  await refreshProfile();
                }}
                min={100}
                max={2000}
                step={50}
              />
            </Host>
          </View>
          <View
            style={{
              flexDirection: "row",
              paddingHorizontal: 15,
              borderTopColor: "grey",
              borderTopWidth: 1,
              alignItems: "center",
              paddingTop: 5,
            }}
          >
            <Text
              style={[textColor(colorScheme), { textAlign: "left", flex: 1 }]}
            >
              Dev Mode
            </Text>
            <Switch
              onCheckedChange={async () => {
                await TeamBBZSQLite.sql`UPDATE profile SET devMode = ${profile.devMode === 1 ? 0 : 1} WHERE id = 1`;
                await refreshProfile();
              }}
              value={profile.devMode === 1}
              colors={{
                checkedTrackColor:
                  colorScheme === "dark"
                    ? ThemeColors.TransparantOrange
                    : Colors.Orange,
                checkedThumbColor:
                  colorScheme === "dark" ? Colors.Orange : Colors.DarkOrange,
              }}
            />
          </View>
        </View>

        <Socials />
      </Page>
    );
  } else {
    return (
      <Page>
        <Text style={textColor(colorScheme)}>
          Ga naar "Profiel" om in te loggen
        </Text>
        <Text
          style={{
            color: "grey",
            textAlign: "left",
            width: "55%",
            fontStyle: "italic",
          }}
        >
          Build: {nativeApplicationVersion} - {nativeBuildVersion}
        </Text>
      </Page>
    );
  }
}
