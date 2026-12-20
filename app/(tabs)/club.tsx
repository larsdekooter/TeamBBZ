import ButtonComponent from "@/components/ButtonComponent";
import Page from "@/components/Page";
import {
  convertTimestringToNumber,
  enterMeet,
  fetchSwimrankingSwimmer,
  filterDuplicates,
  filterFastestFromArray,
  filterLatestFromArray,
  filterSwimmers,
  getAgeGroupsForClubrecord,
  getClubRecords,
  getCompetitieStand,
  getFastestPerEvent,
  getLatestPerEvent,
  getMeetCalendar,
  getResult,
  getResultMeets,
  getSchemaData,
  getWedstrijdData,
  isImprovement,
  logAndReturn,
  textColor,
  time,
} from "@/constants/functions";
import {
  AthleteData,
  Clubrecord,
  CompetitieStand,
  RelayClubrecord,
  Result,
  Wedstrijd,
} from "@/constants/types";
import FontAwesome from "@react-native-vector-icons/fontawesome";
import FontAwesome5 from "@react-native-vector-icons/fontawesome5";
import FontAwesome6 from "@react-native-vector-icons/fontawesome6";
import {
  Fragment,
  SetStateAction,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Dimensions,
  Pressable,
  Text,
  useColorScheme,
  View,
  ColorSchemeName,
  ActivityIndicator,
  FlatList,
} from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import SectionComponent from "@/components/SectionComponent";
import Dropdown from "@/components/Dropdown";
import SwipeModal from "@/components/SwipeModal";
import { ScrollView } from "react-native-gesture-handler";
import SkeletonLoader from "@/components/SkeletonLoader";
import { Colors, Profile } from "@/constants/enums";
import { useFocusEffect } from "expo-router";
import TeamBBZSQLite from "@/constants/TeamBBZSQLite";
import Timer from "@/components/Timer";
import DateTimePicker from "@expo/ui/community/datetime-picker";
import { useTeamBBZSQLite } from "@/constants/context/TeamBBZSQLiteContext";
import { useTimes } from "@/constants/context/TimesContext";
import { useProfile } from "@/constants/context/ProfileContext";
import Switch from "@/components/Switch/";
import { Host, Picker, Row } from "@expo/ui";
import { LIMIETEN } from "@/constants/WCKLimieten";
import SegmentedControl from "@expo/ui/community/segmented-control";
import Dialog from "@/components/Dialog";

export default function Club() {
  const [schema, setSchema] = useState(
    {} as { schema: string; groups: string[] },
  );
  const [wedstrijden, setWedstrijden] = useState([] as Wedstrijd[]);
  const [clubrecords, setClubrecords] = useState({
    male: [],
    female: [],
    relayMixed: [],
    relayWomen: [],
    relayMen: [],
  } as {
    male: Clubrecord[];
    female: Clubrecord[];
    relayMixed: RelayClubrecord[];
    relayWomen: RelayClubrecord[];
    relayMen: RelayClubrecord[];
  });
  const [competitieStanden, setCompetitieStanden] = useState(
    [] as CompetitieStand[],
  );
  const [resultsMeets, setResultsMeets] = useState(
    [] as {
      date: Date; //
      name: string; //
      poolSize: "25" | "50" | "OW"; //
      location: string; //
      category: "competitie" | "masters" | "minioren" | "limiet" | "lac"; //
      id: string; //
    }[],
  );

  const { isReady: isDBReady } = useTeamBBZSQLite();

  const [loading, setLoading] = useState(true);
  const [loadingTime, setLoadingTime] = useState(0);
  const [componentsLoaded, setComponentsLoaded] = useState(0);
  const [devMode, setDevMode] = useState(false);
  const { profile } = useProfile();

  async function load<T>(func: () => Promise<T>): Promise<T> {
    const { value: result } = await time(func, {
      returnTime: true,
      shouldLog: false,
    });
    setComponentsLoaded((p) => p + 1);
    return result;
  }

  useFocusEffect(
    useCallback(() => {
      if (!isDBReady) return;
      const getDevMode = async () => {
        const profile = await TeamBBZSQLite.db.getFirstAsync<Profile>(
          "SELECT * FROM profile",
        );
        setDevMode(profile?.devMode === 1);
      };
      getDevMode();
    }, [isDBReady]),
  );

  useEffect(() => {
    const getS = async () => {
      if (!isDBReady) return;
      const start = Date.now();
      const updateTimeInterval = setInterval(() => {
        const elapsed = Date.now() - start;
        setLoadingTime(elapsed);
      }, 100);

      const [schem, wden, crs, compStanden, res] = await Promise.all([
        load(getSchemaData),
        load(getMeetCalendar),
        load(getClubRecords),
        load(getCompetitieStand),
        load(getResultMeets),
      ]);

      setSchema(schem);
      setWedstrijden(wden);
      setClubrecords(crs);
      setCompetitieStanden(compStanden);
      setResultsMeets(res);
      setLoading(false);
      clearInterval(updateTimeInterval);
    };
    if (loading) {
      time(getS, { shouldLog: false });
    }
  }, [isDBReady]);

  const colorScheme = useColorScheme();

  return (
    <Page>
      <SchemaComponent
        colorScheme={colorScheme}
        schema={schema}
        loading={loading}
        setSchema={setSchema}
      />
      <WedstrijdenComponent
        colorScheme={colorScheme}
        wedstrijden={wedstrijden}
        loading={loading}
        profile={profile}
      />
      <ClubrecordsComponent
        colorScheme={colorScheme}
        clubrecords={clubrecords}
        loading={loading}
      />
      <CompetitieStandComponent
        colorScheme={colorScheme}
        competitieStanden={competitieStanden}
        loading={loading}
      />
      <ResultsComponent
        colorScheme={colorScheme}
        loading={loading}
        resultMeets={resultsMeets}
      />
      {new Date().getMonth() > 10 && (
        <WCKCalculator loading={loading} colorScheme={colorScheme} />
      )}
      {devMode && (
        <Timer
          time={`${(loadingTime / 1000).toString().slice(0, 4)}s`}
          progress={componentsLoaded / 5}
        />
      )}
    </Page>
  );
}

function ResultsComponent({
  colorScheme,
  resultMeets,
  loading,
}: {
  colorScheme: ColorSchemeName | null;
  resultMeets: {
    date: Date;
    name: string;
    poolSize: "25" | "50" | "OW";
    location: string;
    category: "competitie" | "masters" | "minioren" | "limiet" | "lac";
    id: string;
  }[];
  loading?: boolean;
}) {
  const [id, setId] = useState<string>("");
  const [results, setResults] = useState<Result[]>([]);
  const [resultsLoading, setResultsLoading] = useState("");
  const { refreshTimes } = useTimes();
  const [resultLoadingTime, setResultLoadingTime] = useState("0");
  const { profile } = useProfile();

  return (
    <Fragment>
      <SwipeModal
        visible={id.length > 0}
        onClose={() => setId("")}
        height={Dimensions.get("window").height}
      >
        <FlatList
          data={results}
          nestedScrollEnabled
          renderItem={({ item }) => (
            <SectionComponent
              title={item.name}
              width={Dimensions.get("window").width * 0.85}
              height={
                item.events.filter((event) => event.length > 0).length * 45 -
                item.events.filter(
                  (event) => event.length > 0 && event.includes("rugslag"),
                ).length *
                  20
              }
            >
              <FlatList
                data={item.events.filter((event) => event.length > 0)}
                renderItem={({ item: event, index }) => (
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      borderBottomWidth: 1,
                      borderBottomColor: "grey",
                      marginBottom: 2,
                    }}
                  >
                    <Text
                      style={[
                        textColor(colorScheme),
                        { textAlign: "left", width: "28%" },
                      ]}
                    >
                      {event}
                    </Text>
                    <Text
                      style={[
                        textColor(colorScheme),
                        {
                          textAlign: "center",
                          width: "22%",
                          color:
                            parseInt(item.percentages[index]) <= 100 &&
                            !isImprovement(item.times[index], item.pbs[index])
                              ? colorScheme === "dark"
                                ? Colors.DarkmodeRed
                                : Colors.LightmodeRed
                              : colorScheme === "dark"
                                ? Colors.DarkmodeGreen
                                : Colors.LightModeGreen,
                        },
                      ]}
                    >
                      {item.times[index]}
                    </Text>
                    <Text
                      style={[
                        {
                          textAlign: "center",
                          color:
                            parseInt(item.percentages[index]) <= 100 &&
                            !isImprovement(item.times[index], item.pbs[index])
                              ? colorScheme === "dark"
                                ? Colors.DarkmodeRed
                                : Colors.LightmodeRed
                              : colorScheme === "dark"
                                ? Colors.DarkmodeGreen
                                : Colors.LightModeGreen,
                          width: "15%",
                        },
                      ]}
                    >
                      {item.percentages[index]}
                    </Text>
                    <Text
                      style={[
                        textColor(colorScheme),
                        { textAlign: "center", width: "25%" },
                      ]}
                    >
                      {item.pbs[index]}
                    </Text>
                    {(() => {
                      switch (item.places[index]) {
                        case "1":
                          return (
                            <Text style={{ width: "10%", textAlign: "right" }}>
                              <FontAwesome6
                                name={"medal"}
                                color={Colors.Gold}
                                size={15}
                                iconStyle="solid"
                              />
                            </Text>
                          );
                        case "2":
                          return (
                            <Text style={{ width: "10%", textAlign: "right" }}>
                              <FontAwesome5
                                name={"medal"}
                                color={Colors.Silver}
                                size={15}
                                iconStyle="solid"
                              />
                            </Text>
                          );
                        case "3":
                          return (
                            <Text style={{ width: "10%", textAlign: "right" }}>
                              <FontAwesome6
                                name={"medal"}
                                color={Colors.Bronze}
                                size={15}
                                iconStyle="solid"
                              />
                            </Text>
                          );
                        default:
                          return (
                            <Text
                              style={[
                                textColor(colorScheme),
                                { width: "10%", textAlign: "right" },
                              ]}
                            >
                              {item.places[index]}
                            </Text>
                          );
                      }
                    })()}
                  </View>
                )}
                style={{ height: Dimensions.get("window").height }}
                contentContainerStyle={{
                  height: Dimensions.get("window").height,
                }}
                nestedScrollEnabled
              />
            </SectionComponent>
          )}
          style={{ height: "100%" }}
        />
        {profile?.devMode === 1 && (
          <Text
            style={[
              { color: colorScheme === "dark" ? "lightgray" : "darkgrey" },
              { fontStyle: "italic" },
            ]}
          >
            {resultLoadingTime}
          </Text>
        )}
      </SwipeModal>
      <SectionComponent title="Resultaten" loading={loading}>
        <FlatList
          data={resultMeets}
          style={{
            height:
              resultMeets.length * 45 > 350 ? 350 : resultMeets.length * 45,
          }}
          renderItem={({ item }) => (
            <Pressable
              style={{
                margin: 5,
                paddingVertical: 5,
                borderColor: "grey",
                borderWidth: 1,
                borderRadius: 6,
                paddingHorizontal: 10,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
              onPress={async () => {
                setResultsLoading(item.id);
                const res = await time(
                  async () => await getResult(item.id, profile),
                  {
                    name: "total",
                    returnTime: true,
                  },
                );
                setResults(res.value);
                setResultLoadingTime(res.elapsed);
                await refreshTimes();
                setResultsLoading("");
                setId(item.id);
              }}
            >
              <Text
                style={[
                  textColor(colorScheme),
                  { textAlign: "left", width: "65%", overflow: "hidden" },
                ]}
                numberOfLines={1}
              >
                {item.name}
              </Text>
              {resultsLoading && resultsLoading === item.id && (
                <ActivityIndicator color={Colors.Orange} />
              )}
              <Text style={[textColor(colorScheme), { textAlign: "center" }]}>
                {item.location}
              </Text>
            </Pressable>
          )}
        />
      </SectionComponent>
    </Fragment>
  );
}

function CompetitieStandComponent({
  colorScheme,
  competitieStanden,
  loading,
}: {
  colorScheme: ColorSchemeName | null;
  competitieStanden: CompetitieStand[];
  loading?: boolean;
}) {
  const [selected, setSelected] = useState({} as CompetitieStand);
  const [position, setPosition] = useState(0);
  const sortedStanden = competitieStanden.sort((a, b) => b.total - a.total);
  const huidigePlek =
    sortedStanden.findIndex(({ team }) => team === "De Biesboschzwemmers") + 1;

  return (
    <Fragment>
      <SwipeModal
        visible={selected.team?.length > 1}
        onClose={() => {
          setSelected({} as CompetitieStand);
          setPosition(0);
        }}
      >
        <View style={{ width: "100%", flex: 1 }}>
          <View style={{ flexDirection: "row", marginBottom: 10 }}>
            <Text
              style={[
                textColor(colorScheme),
                { flex: 1, fontWeight: "bold", textAlign: "left" },
              ]}
            >
              {selected.team}
            </Text>
            <Text
              style={[
                textColor(colorScheme),
                { flex: 1, fontWeight: "bold", textAlign: "center" },
              ]}
            >
              {position}
            </Text>
            <Text
              style={[
                textColor(colorScheme),
                { flex: 1, fontWeight: "bold", textAlign: "right" },
              ]}
            >
              {selected.total}
            </Text>
          </View>
          <View
            style={{
              padding: 10,
              marginHorizontal: 20,
              borderColor: "grey",
              borderWidth: 1,
              borderRadius: 6,
            }}
          >
            <FlatList
              style={{
                maxHeight: 300,
              }}
              data={["Ronde 1", "Ronde 2", "Ronde 3", "Ronde 4", "Ronde 5"]}
              renderItem={({ item, index }) => {
                const roundName = `round${index + 1}` as
                  | "round1"
                  | "round2"
                  | "round3"
                  | "round4"
                  | "round5";
                const points = selected[roundName];
                const competitieStandenIndexRound = competitieStanden
                  .map((stand) => stand[roundName]) // Map the competitie standen to the round we are working on based on the index
                  .sort((a, b) => b - a);
                const position =
                  points === 0
                    ? ""
                    : competitieStandenIndexRound.indexOf(points) + 1;
                return (
                  <View
                    key={index}
                    style={{
                      borderColor: Colors.Orange,
                      borderWidth: 1,
                      borderRadius: 6,
                      padding: 5,
                      marginVertical: 5,
                      flexDirection: "row",
                    }}
                  >
                    <Text
                      style={[
                        textColor(colorScheme),
                        { textAlign: "left", flex: 1 },
                      ]}
                    >
                      {item}
                    </Text>
                    <Text
                      style={[
                        textColor(colorScheme),
                        { textAlign: "center", flex: 1 },
                      ]}
                    >
                      {position}
                    </Text>
                    <Text
                      style={[
                        textColor(colorScheme),
                        { textAlign: "right", flex: 1 },
                      ]}
                    >
                      {points}
                    </Text>
                  </View>
                );
              }}
            />
          </View>
        </View>
      </SwipeModal>

      <SectionComponent
        title={`Competitie stand (${huidigePlek})`}
        loading={loading}
      >
        <FlatList
          data={sortedStanden}
          style={{ height: 350 }}
          renderItem={({ item, index }) => (
            <Pressable
              style={{
                margin: 5,
                paddingVertical: 5,
                borderColor: "grey",
                borderWidth: 1,
                borderRadius: 6,
                paddingHorizontal: 10,
                flexDirection: "row",
                alignItems: "center",
              }}
              onPress={() => {
                setSelected(item);
                setPosition(index + 1);
              }}
            >
              <Text
                style={[textColor(colorScheme), { textAlign: "left", flex: 2 }]}
              >
                {item.team}
              </Text>
              <Text
                style={[
                  textColor(colorScheme),
                  { textAlign: "center", flex: 1 },
                ]}
              >
                {index + 1}
              </Text>
              <Text
                style={[
                  textColor(colorScheme),
                  { textAlign: "right", flex: 1 },
                ]}
              >
                {item.total}
              </Text>
            </Pressable>
          )}
        />
      </SectionComponent>
    </Fragment>
  );
}

function SchemaComponent({
  schema,
  colorScheme,
  loading,
  setSchema,
}: {
  schema: {
    schema:
      | "Geen schema vandaag!"
      | "Schema bekijken niet toegestaan"
      | "Geen trainen vandaag!"
      | string;
    groups: string[];
  };
  setSchema: (
    value: SetStateAction<{
      schema: string;
      groups: string[];
    }>,
  ) => void;
  colorScheme: ColorSchemeName | null;
  loading?: boolean;
}) {
  const currentDate = new Date();
  const [shown, setShown] = useState(false);
  const [height, setHeight] = useState(0);
  const rotateAnim = useSharedValue("0deg");
  const [datePickerShown, setDatePickerShown] = useState(false);
  const [date, setDate] = useState(new Date());
  const [schemaLoading, setSchemaLoading] = useState(false);

  const toggleExpand = () => {
    setShown(!shown);
    rotateAnim.value = withTiming(shown ? "0deg" : "180deg", {
      duration: 200,
    });
  };

  const rotateAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: rotateAnim.value }],
  }));

  // const rotate = interpolate(rotateAnim.value,
  //   [0, 1],
  //   ["0deg", "180deg"]
  // );

  if (loading) {
    return <SkeletonLoader />;
  }

  return (
    <Fragment>
      {datePickerShown && (
        <DateTimePicker
          value={date}
          onValueChange={async (_, selectedDate) => {
            setDatePickerShown(false);
            setDate(selectedDate);
            setSchemaLoading(true);
            setSchema({ groups: [], schema: "" });
            setSchema(await getSchemaData(undefined, selectedDate));
            setSchemaLoading(false);
          }}
          onDismiss={() => setDatePickerShown(false)}
          mode="date"
          presentation="dialog"
          accentColor={Colors.Orange}
        />
      )}
      <SwipeModal
        visible={shown}
        onClose={toggleExpand}
        height={height > 100 ? height + 150 : 200}
        closeValue={200}
        onRequestClose={toggleExpand}
        buttonStyle={{ width: "auto", flex: 1 }}
        buttonChildren={
          <View>
            <ButtonComponent
              onPress={() => setDatePickerShown(true)}
              style={{
                aspectRatio: 1 / 1,
                backgroundColor:
                  colorScheme === "dark"
                    ? Colors.ModalDarkBackground
                    : Colors.ModalLightBackground,
                height: 50,
                padding: 10,
                marginLeft: 20,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <FontAwesome
                name="calendar"
                size={25}
                color={textColor(colorScheme).color}
              />
            </ButtonComponent>
          </View>
        }
      >
        <ScrollView style={{ width: "100%" }}>
          <Text
            style={[
              textColor(colorScheme),
              { fontWeight: "bold", textAlign: "center", fontSize: 18 },
            ]}
          >
            Schema van {date.toLocaleDateString()}
          </Text>
          {schemaLoading ? (
            <ActivityIndicator color={Colors.Orange} size={40} />
          ) : (
            ![
              "Geen schema vandaag!",
              "Schema bekijken niet toegestaan",
              "Geen trainen vandaag!",
            ].includes(schema.schema) &&
            schema.groups.length > 1 && (
              <Dropdown
                data={schema.groups}
                style={{ width: "100%" }}
                closeWhenSelected
                onPress={async (item) => {
                  setSchema(await getSchemaData(item));
                }}
                renderItem={({ item }) => (
                  <Text
                    style={[
                      textColor(colorScheme),
                      {
                        borderWidth: 1,
                        borderColor: "grey",
                        margin: 5,
                        paddingVertical: 10,
                        paddingHorizontal: 5,
                        borderRadius: 8,
                        textAlign: "center",
                      },
                    ]}
                  >
                    {item}
                  </Text>
                )}
              />
            )
          )}
          <Text
            style={[textColor(colorScheme), { width: "100%" }]}
            onTextLayout={(event) => {
              const { lines } = event.nativeEvent;
              if (lines.length > 0) {
                setHeight(
                  lines[0].height * lines.length +
                    (![
                      "Geen schema vandaag!",
                      "Schema bekijken niet toegestaan",
                      "Geen trainen vandaag!",
                    ].includes(schema.schema)
                      ? 50
                      : 0),
                );
              }
            }}
          >
            {!schema.schema ? null : schema.schema.replace("\r", "\n")}
          </Text>
        </ScrollView>
      </SwipeModal>
      <Pressable
        style={{
          width: Dimensions.get("window").width * 0.95,
          borderColor: Colors.Orange,
          borderWidth: 1,
          borderRadius: 6,
          paddingVertical: 10,
          paddingHorizontal: 20,
          overflow: "hidden",
          marginVertical: 10,
        }}
        onPress={toggleExpand}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text style={[textColor(colorScheme)]}>
            Schema van {currentDate.getDate()}-{currentDate.getMonth() + 1}-
            {currentDate.getFullYear()}
          </Text>
          <Animated.View style={rotateAnimatedStyle}>
            <FontAwesome
              name="chevron-down"
              size={15}
              color={textColor(colorScheme).color}
            />
          </Animated.View>
        </View>
      </Pressable>
    </Fragment>
  );
}

function WCKCalculator({
  loading,
  colorScheme,
}: {
  loading: boolean;
  colorScheme: ColorSchemeName | null;
}) {
  const [shown, setShown] = useState(false);
  const [contentReady, setContentReady] = useState(false);
  const rotateAnim = useSharedValue("0deg");
  const [state, setState] = useState<"PB" | "Recent" | "YEAR">("PB");

  const toggleExpand = useCallback(() => {
    setShown((prev) => {
      const next = !prev;
      rotateAnim.value = withTiming(next ? "180deg" : "0deg", {
        duration: 200,
      });

      if (next) {
        setContentReady(false);
        requestAnimationFrame(() => {
          setTimeout(() => {
            setContentReady(true);
          }, 10);
        });
      } else {
        setContentReady(false);
      }

      return next;
    });
  }, [rotateAnim]);

  const rotateAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: rotateAnim.value }],
  }));

  const { times } = useTimes();
  const { profile } = useProfile();

  const [selectedSwimmer, setSelectedSwimmer] = useState(times[0]?.swimmer);
  const [age, setAge] = useState("99 jaar");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [errorMessage, setErrorMessage] = useState("");

  const { calculatedTimes, error } = useMemo(() => {
    const swimmerTimes = times.filter(
      ({ swimmer, poolSize }) =>
        swimmer === selectedSwimmer && poolSize === "25m",
    );
    const wckTimes = swimmerTimes.filter(
      ({ event, isSplit }) =>
        (event.startsWith("50m") || event.startsWith("100m")) && isSplit === 0,
    );

    const pbTimes =
      state === "Recent"
        ? getLatestPerEvent(wckTimes)
        : getFastestPerEvent(
            state === "PB"
              ? wckTimes
              : wckTimes.filter(
                  ({ date }) =>
                    date?.split("-")[2] === `${new Date().getFullYear()}`,
                ),
          );

    const limieten = LIMIETEN.filter(
      (l) =>
        l.gender === gender && l.maxAge === parseInt(age.split(" ")[0], 10),
    );

    const events: Record<string, number> = {};

    for (const limiet of limieten) {
      const pbForLimiet = pbTimes.find(
        (pb) => pb.event === `${limiet.distance}m ${limiet.stroke}`,
      );
      if (!pbForLimiet) {
        continue;
      }
      const difference =
        convertTimestringToNumber(pbForLimiet?.time ?? "59:59.99") -
        convertTimestringToNumber(limiet.time);
      events[pbForLimiet.event] = difference;
    }

    const sums: Record<string, number> = {};
    const imDiff = events["100m Wisselslag"];
    if (imDiff === undefined) {
      return {
        calculatedTimes: sums,
        error: "Geen 100m Wisselslag tijd gevonden in dit tijdsbestek!",
      };
    }

    if (
      !Object.keys(events).find((event) => event.includes("100m")) ||
      !Object.keys(events).find((event) => event.includes("50m"))
    ) {
      return {
        calculatedTimes: sums,
        error:
          "Niet voldoende tijden bekend uit dit tijdsbestek om te kunnen rekenen!",
      };
    }

    Object.keys(events)
      .filter((event) => event !== "100m Wisselslag" && event.startsWith("50m"))
      .forEach((fifty) => {
        Object.keys(events)
          .filter(
            (event) =>
              event !== "100m Wisselslag" &&
              event.startsWith("100m") &&
              event !== fifty.replace("50", "100"),
          )
          .forEach((hundred) => {
            sums[`${fifty}-${hundred}`] =
              events[fifty] + events[hundred] + imDiff;
          });
      });
    return { calculatedTimes: sums };
  }, [age, gender, selectedSwimmer, times, state]);

  if (error && errorMessage.length === 0 && shown) {
    setTimeout(
      () =>
        (rotateAnim.value = withTiming("0deg", {
          duration: 200,
        })),
      10,
    );
    setErrorMessage(error);
    setState("PB");
    setSelectedSwimmer(times[0]?.swimmer);
    setShown(false);
  }

  const swimmers = useMemo(() => {
    return times
      .map(({ swimmer }) => swimmer)
      .filter(filterDuplicates)
      .sort(
        profile!.sortLastName === 1
          ? (a, b) => a.split(" ").at(-1)!.localeCompare(b.split(" ").at(-1)!)
          : undefined,
      );
  }, [times]);

  const ageOptions = useMemo(
    () =>
      gender === "female"
        ? [
            "8 jaar",
            "9 jaar",
            "10 jaar",
            "11 jaar",
            "12 jaar",
            "13 jaar",
            "14 jaar",
            "15 jaar",
            "99 jaar",
          ]
        : [
            "8 jaar",
            "9 jaar",
            "10 jaar",
            "11 jaar",
            "12 jaar",
            "13 jaar",
            "14 jaar",
            "15 jaar",
            "16 jaar",
            "17 jaar",
            "99 jaar",
          ],
    [gender],
  );

  const imTime = useMemo(() => {
    const imTimes = times.filter(
      (time) =>
        time.swimmer === selectedSwimmer && time.event === "100m Wisselslag",
    );
    const picked =
      state === "Recent"
        ? getLatestPerEvent(imTimes)[0]
        : getFastestPerEvent(
            state === "PB"
              ? imTimes
              : imTimes.filter(
                  ({ date }) =>
                    date?.split("-")[2] === `${new Date().getFullYear()}`,
                ),
          )[0];
    return picked?.time ?? "-";
  }, [times, selectedSwimmer, state]);

  const eventTimeMap = useMemo(() => {
    const filtered = times.filter(
      (time) =>
        time.swimmer === selectedSwimmer &&
        time.poolSize === "25m" &&
        time.isSplit === 0,
    );
    const list =
      state === "Recent"
        ? getLatestPerEvent(filtered)
        : getFastestPerEvent(
            state === "PB"
              ? filtered
              : filtered.filter(
                  ({ date }) =>
                    date?.split("-")[2] === `${new Date().getFullYear()}`,
                ),
          );

    const byEvent = new Map<string, string>();
    for (const entry of list) {
      byEvent.set(entry.event, entry.time);
    }
    return byEvent;
  }, [times, selectedSwimmer, state]);

  const rows = useMemo(() => {
    return Object.entries(calculatedTimes)
      .sort(([, a], [, b]) => a - b)
      .map(([key, diff]) => {
        const legs = key.split("-");
        return {
          key,
          diff: diff.toFixed(2),
          legs: legs.map((eventName) => ({
            eventName,
            time: eventTimeMap.get(eventName) ?? "-",
          })),
        };
      });
  }, [calculatedTimes, eventTimeMap]);

  const keyExtractor = useCallback(
    (item: (typeof rows)[number]) => item.key,
    [],
  );

  const renderRow = useCallback(
    ({ item, index }: { item: (typeof rows)[number]; index: number }) => (
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          borderRadius: 6,
          borderColor:
            index === 0
              ? colorScheme === "dark"
                ? Colors.DarkmodeGreen
                : Colors.LightModeGreen
              : "grey",
          borderWidth: index === 0 ? 3 : 1,
          padding: 5,
          marginVertical: 5,
        }}
      >
        <View style={{ width: "40%" }}>
          <Text style={[textColor(colorScheme)]}>{item.legs[0].eventName}</Text>
          <Text style={{ fontStyle: "italic", color: "grey" }}>
            {item.legs[0].time}
          </Text>
        </View>
        <View style={{ width: "40%" }}>
          <Text style={[textColor(colorScheme)]}>{item.legs[1].eventName}</Text>
          <Text style={{ fontStyle: "italic", color: "grey" }}>
            {item.legs[1].time}
          </Text>
        </View>
        <Text
          style={[textColor(colorScheme), { width: "20%", textAlign: "right" }]}
        >
          {item.diff}
        </Text>
      </View>
    ),
    [colorScheme],
  );

  if (loading) {
    return <SkeletonLoader />;
  }

  return (
    <Fragment>
      <Dialog
        visible={errorMessage.length > 0}
        title="Incomplete tijden"
        text={errorMessage}
        dismissMessage="Sluit"
        onClose={() => setErrorMessage("")}
      />
      <SwipeModal
        visible={shown}
        onClose={toggleExpand}
        closeValue={200}
        height={Dimensions.get("window").height}
        onRequestClose={toggleExpand}
        buttonStyle={{ width: "auto", flex: 1 }}
      >
        {shown && contentReady ? (
          <View
            style={{ flex: 1, width: "100%", alignItems: "center", gap: 10 }}
          >
            <SegmentedControl
              values={["PR's", "Nieuwste", new Date().getFullYear().toString()]}
              selectedIndex={["PB", "Recent", "YEAR"].indexOf(state)}
              onValueChange={(value) =>
                setState(
                  value === "PR's"
                    ? "PB"
                    : value === "Nieuwste"
                      ? "Recent"
                      : "YEAR",
                )
              }
              style={{ width: "100%" }}
            />
            <Host
              matchContents={{ vertical: true }}
              style={{ width: "75%" }}
              seedColor={Colors.Orange}
            >
              <Picker
                selectedValue={selectedSwimmer}
                onValueChange={(value) => {
                  setSelectedSwimmer(value);
                }}
              >
                {swimmers.map((swimmer) => (
                  <Picker.Item label={swimmer} value={swimmer} key={swimmer} />
                ))}
              </Picker>
            </Host>
            <View
              style={{
                justifyContent: "space-evenly",
                flexDirection: "row",
                width: "100%",
              }}
            >
              <Host
                matchContents={{ vertical: true }}
                style={{ width: "35%" }}
                seedColor={Colors.Orange}
              >
                <Picker
                  selectedValue={age}
                  onValueChange={(value) => {
                    setAge(value);
                  }}
                >
                  {ageOptions.map((ageOption) => (
                    <Picker.Item
                      label={ageOption}
                      value={ageOption}
                      key={ageOption}
                    />
                  ))}
                </Picker>
              </Host>
              <Host
                matchContents={{ vertical: true }}
                style={{ width: "45%" }}
                seedColor={Colors.Orange}
              >
                <Picker
                  selectedValue={gender}
                  onValueChange={(value) => setGender(value)}
                >
                  <Picker.Item label="Mannen" value="male" />
                  <Picker.Item label="Vrouwen" value="female" />
                </Picker>
              </Host>
            </View>
            <View
              style={{
                width: "100%",
                borderColor:
                  colorScheme === "dark"
                    ? Colors.DarkmodeGreen
                    : Colors.LightModeGreen,
                flexDirection: "row",
                justifyContent: "space-between",
                padding: 5,
                borderRadius: 6,
                borderWidth: 2,
              }}
            >
              <Text style={[textColor(colorScheme)]}>100m Wisselslag</Text>
              <Text style={[textColor(colorScheme)]}>{imTime}</Text>
            </View>
            <FlatList
              data={rows}
              keyExtractor={keyExtractor}
              renderItem={renderRow}
              style={{ width: "100%" }}
              contentContainerStyle={{ width: "100%" }}
            />
          </View>
        ) : (
          <View
            style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
          >
            <ActivityIndicator color={Colors.Orange} size={"large"} />
          </View>
        )}
      </SwipeModal>
      <Pressable
        style={{
          width: Dimensions.get("window").width * 0.95,
          borderColor: Colors.Orange,
          borderWidth: 1,
          borderRadius: 6,
          paddingVertical: 10,
          paddingHorizontal: 20,
          overflow: "hidden",
          marginVertical: 10,
        }}
        onPress={toggleExpand}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text style={[textColor(colorScheme)]}>WCK Rekenmachine</Text>
          <Animated.View style={rotateAnimatedStyle}>
            <FontAwesome
              name="chevron-down"
              size={15}
              color={textColor(colorScheme).color}
            />
          </Animated.View>
        </View>
      </Pressable>
    </Fragment>
  );
}

function WedstrijdenComponent({
  colorScheme,
  wedstrijden,
  loading,
  profile,
}: {
  colorScheme: ColorSchemeName | null;
  wedstrijden: Wedstrijd[];
  loading?: boolean;
  profile: Profile | null;
}) {
  const [modalShown, setModalShown] = useState(false);
  const [selectedWedstrijd, setSelectedWedstrijd] = useState({} as Wedstrijd);
  const [programLoading, setProgramLoading] = useState(false);
  const [chosenProgram, setChosenProgram] = useState([] as number[]);
  const [inschrijfLoading, setInschrijfLoading] = useState(false);

  return (
    <Fragment>
      <SwipeModal
        visible={modalShown}
        onClose={() => {
          setModalShown(false);
          setChosenProgram([]);
        }}
        height={
          selectedWedstrijd.program
            ? Dimensions.get("window").height * 0.9
            : 180
        }
      >
        <View
          style={{
            borderColor: Colors.Orange,
            borderWidth: 1,
            borderRadius: 8,
            paddingHorizontal: 20,
            flexDirection: "row",
            width: "100%",
            justifyContent: "space-between",
            paddingVertical: 5,
          }}
        >
          <View>
            <Text
              style={[
                textColor(colorScheme),
                {
                  fontWeight: "bold",
                  overflow: "hidden",
                  maxWidth: "60%",
                },
              ]}
              numberOfLines={1}
            >
              {selectedWedstrijd.name}
            </Text>
            <Text style={[textColor(colorScheme)]}>
              {selectedWedstrijd.location}
            </Text>
          </View>
          <View>
            <Text style={[textColor(colorScheme), { textAlign: "right" }]}>
              {selectedWedstrijd.startDate?.toLocaleString()}
            </Text>
            <Text style={[textColor(colorScheme), { textAlign: "right" }]}>
              {selectedWedstrijd.category}
            </Text>
          </View>
        </View>
        {selectedWedstrijd.enterable && (
          <ButtonComponent
            onPress={async () => {
              setInschrijfLoading(true);
              await enterMeet(selectedWedstrijd, chosenProgram);
              setInschrijfLoading(false);
              setModalShown(false);
            }}
            style={{
              width: "50%",
              paddingVertical: 10,
              marginBottom: 5,
              marginTop: 10,
              backgroundColor: Colors.ModalDarkBackground,
            }}
          >
            <Text style={[textColor(colorScheme)]}>Schrijf in</Text>
          </ButtonComponent>
        )}
        {selectedWedstrijd.program && (
          <FlatList
            data={selectedWedstrijd.program.filter(
              (p) => !p.name.includes("pauze"),
            )}
            style={{
              width: "100%",
            }}
            renderItem={({ item }) => {
              if (selectedWedstrijd.enterable) {
                return (
                  <Pressable
                    style={{
                      backgroundColor: !chosenProgram.includes(
                        parseInt(item.name.split(/\s/)[0]),
                      )
                        ? colorScheme === "dark"
                          ? Colors.ModalDarkBackground
                          : Colors.ModalLightBackground
                        : Colors.SelectedBackground,
                      margin: 5,
                      flex: 1,
                      borderRadius: 10,
                      paddingHorizontal: 5,
                      justifyContent: "center",
                      alignItems: "center",
                      paddingVertical: 15,
                      flexDirection: "row",
                      minHeight: 10,
                      borderColor: chosenProgram.includes(
                        parseInt(item.name.split(/\s/)[0]),
                      )
                        ? Colors.CheckboxGreen
                        : Colors.Orange,
                      borderWidth: 1,
                    }}
                    onPress={() => {
                      const programNumber = parseInt(item.name.split(/\s/)[0]);
                      if (chosenProgram.includes(programNumber)) {
                        setChosenProgram(
                          chosenProgram.filter((num) => num !== programNumber),
                        );
                      } else {
                        setChosenProgram([...chosenProgram, programNumber]);
                      }
                    }}
                  >
                    <View
                      style={{
                        height: 20,
                        width: 20,
                        backgroundColor: !chosenProgram.includes(
                          parseInt(item.name.split(/\s/)[0]),
                        )
                          ? colorScheme === "dark"
                            ? Colors.ModalDarkBackground
                            : Colors.ModalLightBackground
                          : Colors.CheckboxGreen,
                        borderColor: "#fff",
                        borderWidth: 1,
                        borderRadius: 3,
                        marginHorizontal: 10,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {chosenProgram.includes(
                        parseInt(item.name.split(/\s/)[0]),
                      ) && (
                        <FontAwesome
                          name="check"
                          size={15}
                          color="#000"
                          style={{ textAlign: "center" }}
                        ></FontAwesome>
                      )}
                    </View>
                    <Text
                      style={{
                        ...textColor(colorScheme),
                        textAlign: "center",
                        flex: 1,
                      }}
                    >
                      {item.name}
                    </Text>
                  </Pressable>
                );
              } else {
                return (
                  <SectionComponent
                    title={
                      <Fragment>
                        <Text
                          style={[
                            textColor(colorScheme),
                            { fontWeight: "bold" },
                          ]}
                        >
                          {item.name.slice(0, item.name.indexOf(" "))}
                        </Text>{" "}
                        -{" "}
                        {item.name
                          .slice(item.name.indexOf(" "), item.name.length)
                          .trim()}
                      </Fragment>
                    }
                    containerStyle={[
                      {
                        paddingHorizontal: 10,
                        width: "100%",
                        borderWidth: filterSwimmers(
                          selectedWedstrijd,
                          item.no,
                        )?.find((swimmer) => swimmer.name === profile?.username)
                          ? 3
                          : 1,
                        borderColor: Colors.Orange,
                      },
                    ]}
                    numberOfTitleLines={1}
                    titleStyle={{
                      maxWidth: "90%",
                      textDecorationLine: filterSwimmers(
                        selectedWedstrijd,
                        item.no,
                      )?.find((swimmer) => swimmer.name === profile?.username)
                        ? "underline"
                        : undefined,
                    }}
                    disabled={
                      filterSwimmers(selectedWedstrijd, item.no).length === 0
                    }
                  >
                    <FlatList
                      style={{ width: "100%" }}
                      data={filterSwimmers(selectedWedstrijd, item.no)}
                      keyExtractor={(_, index) => `${index}`}
                      renderItem={({ item: swimmer }) => (
                        <View
                          style={{
                            borderColor: "grey",
                            borderWidth: 1,
                            borderRadius: 6,
                            padding: 5,
                            marginVertical: 5,
                            flexDirection: "row",
                            justifyContent: "space-between",
                          }}
                        >
                          <Text style={[textColor(colorScheme)]}>
                            {swimmer.name}
                          </Text>
                          <Text
                            style={[
                              textColor(colorScheme),
                              { textAlign: "right" },
                            ]}
                          >
                            {
                              swimmer.programs.find(
                                ({ number }) => number === item.no.toString(),
                              )?.pb
                            }
                          </Text>
                        </View>
                      )}
                    />
                  </SectionComponent>
                );
              }
            }}
          />
        )}
      </SwipeModal>
      <SectionComponent title="Wedstrijden" loading={loading}>
        <FlatList
          data={wedstrijden.slice(0, 10)}
          style={{ maxHeight: 400 }}
          renderItem={({ item: wedstrijd, index: i }) => (
            <Pressable
              key={i}
              onPress={async (e) => {
                e.stopPropagation();

                setProgramLoading(true);
                setSelectedWedstrijd({ id: wedstrijd.id } as Wedstrijd);
                const w = await getWedstrijdData(wedstrijd);
                setProgramLoading(false);
                setSelectedWedstrijd(w);
                setModalShown(true);
              }}
              style={{
                display: "flex",
                flexDirection: "row",
                borderColor: "grey",
                borderWidth: 1,
                borderRadius: 6,
                paddingHorizontal: 5,
                marginHorizontal: 5,
                paddingVertical: 10,
                marginVertical: 5,
              }}
            >
              <Text
                style={{
                  ...textColor(colorScheme),
                  textAlign: "left",
                  flex: 1.5,
                }}
                numberOfLines={1}
              >
                {wedstrijd.name}
              </Text>
              {programLoading && selectedWedstrijd.id === wedstrijd.id && (
                <ActivityIndicator color={Colors.Orange} />
              )}
              <Text
                style={{
                  ...textColor(colorScheme),
                  textAlign: "center",
                  flex: 1.5,
                }}
              >
                {wedstrijd.startDate.toLocaleDateString()}
              </Text>
              <Text
                style={{
                  ...textColor(colorScheme),
                  textAlign: "right",
                  flex: 1.5,
                }}
              >
                {wedstrijd.location}
              </Text>
            </Pressable>
          )}
        />
      </SectionComponent>
    </Fragment>
  );
}

function ClubrecordsComponent({
  clubrecords,
  colorScheme,
  loading,
}: {
  clubrecords: {
    male: Clubrecord[];
    female: Clubrecord[];
    relayMixed: RelayClubrecord[];
    relayWomen: RelayClubrecord[];
    relayMen: RelayClubrecord[];
  };
  colorScheme: ColorSchemeName | null;
  loading?: boolean;
}) {
  const [atheleteData, setAthleteData] = useState<AthleteData>(
    {} as AthleteData,
  );

  useFocusEffect(
    useCallback(() => {
      const getSwimmer = async () => {
        let username = (
          await TeamBBZSQLite.db.getFirstAsync<Profile>("SELECT * FROM profile")
        )?.username;
        const { aData, history25mFreestyle } = username
          ? await fetchSwimrankingSwimmer(username)
          : { aData: {} as AthleteData, history25mFreestyle: [] };
        aData ? setAthleteData(aData) : null;
      };
      getSwimmer();
    }, []),
  );

  const [selected, setSelected] = useState(
    "Mannen" as
      | "Mannen"
      | "Vrouwen"
      | "Gemengde Estafettes"
      | "Heren Estafettes"
      | "Dames Estafettes",
  );
  const [selectedClubrecord, setSelectedClubrecord] = useState({
    distance: "",
    times: [],
    swimmers: [],
    event: "",
    dates: [],
    locations: [],
    meets: [],
  } as Clubrecord | RelayClubrecord);

  return (
    <Fragment>
      <SwipeModal
        visible={selectedClubrecord.distance.length > 0}
        onRequestClose={() =>
          setSelectedClubrecord({
            distance: "",
            times: [],
            swimmers: [],
            event: "",
            dates: [],
            locations: [],
            meets: [],
          })
        }
        onClose={() =>
          setSelectedClubrecord({
            distance: "",
            times: [],
            swimmers: [],
            event: "",
            dates: [],
            locations: [],
            meets: [],
          })
        }
        height={
          !selected.includes("Estafettes")
            ? 725
            : Dimensions.get("window").height
        }
        closeValue={200}
      >
        <View
          style={{
            flex: 1,
            width: "100%",
          }}
        >
          <View style={{ flexDirection: "row", justifyContent: "center" }}>
            <Text
              style={[
                textColor(colorScheme),
                { fontWeight: "bold", textAlign: "center", fontSize: 25 },
              ]}
            >
              {selectedClubrecord.distance.replace(/\s{2,}/g, " ")}{" "}
              {selectedClubrecord.event}
            </Text>
            {!selected.includes("Estafettes") && (
              <Text
                style={[
                  textColor(colorScheme),
                  { fontStyle: "italic", fontSize: 25 },
                ]}
              >
                {" "}
                -{" "}
                {
                  atheleteData?.pbs?.find(
                    (pb) =>
                      pb.event ===
                        `${selectedClubrecord.distance} ${selectedClubrecord.event}` &&
                      pb.poolSize === "25m",
                  )?.time
                }
              </Text>
            )}
          </View>

          <FlatList
            data={selectedClubrecord.times.map((time, index) => ({
              time,
              index,
            }))}
            renderItem={({ item }) => (
              <View
                key={item.index}
                style={{
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderRadius: 6,
                  borderColor: "grey",
                  borderWidth: 1,
                  margin: 5,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                }}
              >
                <Text
                  style={[
                    textColor(colorScheme),
                    { textTransform: "capitalize", flex: 1 },
                  ]}
                >
                  {
                    getAgeGroupsForClubrecord(
                      selected.includes("Estafettes"),
                      selected.includes("Gemengde")
                        ? "mixed"
                        : selected.includes("Heren") ||
                            selected.includes("Mannen")
                          ? "men"
                          : "women",
                    )[item.index]
                  }
                </Text>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[textColor(colorScheme), { textAlign: "center" }]}
                  >
                    {item.time ?? "-.--.--"}
                  </Text>
                  <Text
                    style={[textColor(colorScheme), { textAlign: "center" }]}
                  >
                    {(() => {
                      const swimmer = selectedClubrecord.swimmers[item.index];
                      if (typeof swimmer !== "string")
                        return swimmer?.join("\n");
                      return swimmer;
                    })() ?? "-"}
                  </Text>
                </View>
              </View>
            )}
          />
        </View>
      </SwipeModal>
      <SectionComponent title="Clubrecords" loading={loading}>
        <View
          style={{ display: "flex", alignItems: "center", marginBottom: 10 }}
        >
          <Dropdown
            style={{ borderColor: Colors.Orange }}
            onPress={(item) => setSelected(item)}
            data={[
              "Mannen",
              "Vrouwen",
              "Gemengde Estafettes",
              "Heren Estafettes",
              "Dames Estafettes",
            ]}
            renderItem={({ item, index }) => (
              <Text
                style={{
                  ...textColor(colorScheme),
                  borderColor: "grey",
                  borderWidth: 1,
                  borderRadius: 6,
                  paddingVertical: 5,
                  paddingHorizontal: 10,
                  marginVertical: 5,
                }}
              >
                {item}
              </Text>
            )}
          />
        </View>
        <View
          style={{
            borderColor: Colors.Orange,
            borderWidth: 1,
            padding: 10,
            borderRadius: 6,
          }}
        >
          <FlatList<Clubrecord | RelayClubrecord>
            data={
              selected === "Mannen"
                ? clubrecords.male
                : selected === "Vrouwen"
                  ? clubrecords.female
                  : selected === "Gemengde Estafettes"
                    ? clubrecords.relayMixed
                    : selected === "Heren Estafettes"
                      ? clubrecords.relayMen
                      : clubrecords.relayWomen
            }
            style={{ height: 270 }}
            renderItem={({ item, index }) => (
              <Pressable
                key={index}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderColor: "grey",
                  borderWidth: 1,
                  borderRadius: 6,
                  marginVertical: 5,
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
                onPress={() => setSelectedClubrecord(item)}
              >
                <Text
                  style={{
                    ...textColor(colorScheme),
                    width: "30%",
                    textAlign: "left",
                  }}
                >
                  {item.distance.replace(/\s/g, "")} {item.event}
                </Text>
                <Text
                  style={{
                    ...textColor(colorScheme),
                    width: "35%",
                    textAlign: "center",
                  }}
                >
                  {
                    item.times[
                      item.times.findLastIndex(
                        (swimmer) => swimmer?.length && swimmer.length > 0,
                      )
                    ]
                  }
                </Text>
                {!selected.includes("Estafettes") && (
                  <Text
                    style={{
                      ...textColor(colorScheme),
                      width: "30%",
                      textAlign: "center",
                    }}
                  >
                    {
                      item.swimmers[
                        item.swimmers.findLastIndex(
                          (swimmer) => swimmer?.length && swimmer.length > 0,
                        )
                      ]
                    }
                  </Text>
                )}
              </Pressable>
            )}
          />
        </View>
      </SectionComponent>
    </Fragment>
  );
}
