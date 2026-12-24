import ButtonComponent from "@/components/ButtonComponent";
import CheckBox from "@/components/Checkbox";
import Dropdown from "@/components/Dropdown";
import Page from "@/components/Page";
import SectionComponent from "@/components/SectionComponent";
import SwipeModal from "@/components/SwipeModal";
import TextInputComponent from "@/components/TextInputComponent";
import { Colors, Profile, SwimrakingEventId, Time } from "@/constants/enums";
import {
  convertTimeNumberToString,
  convertTimestringToNumber,
  filterFastestFromArray,
  findMultipleEntries,
  getFastestFromArray,
  getSpecialityDataFromTimes,
  handleFileUpload,
  handleTimeUpload,
  isFastestFromYear,
  textColor,
  yearProgress,
  logAndReturn,
  getEventComparisonEvents,
  filterDuplicates,
  getRandomEvent,
} from "@/constants/functions";
import TeamBBZSQLite from "@/constants/TeamBBZSQLite";
import MaterialIcons from "@react-native-vector-icons/material-icons";
import Octicons from "@react-native-vector-icons/octicons";
import { SQLiteStatement } from "expo-sqlite";
import {
  Dispatch,
  Fragment,
  SetStateAction,
  useCallback,
  useEffect,
  useState,
} from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { getDocumentAsync } from "expo-document-picker";
import { File } from "expo-file-system";
import RadarChart from "@/components/RadarChart";
import LineChart from "@/components/LineChart";
import { DateRegexes } from "@/constants/regex";
import AbsoluteDropdown from "@/components/AbsoluteDropdown";
import { useFocusEffect } from "expo-router";
import Chip from "@/components/Chip";
import EvalComponent from "@/components/EvalComponent";
import { Host, Picker } from "@expo/ui";
import Dialog from "@/components/Dialog";
import toDateString from "@/constants/functions/GeneralFunctions";
import FontAwesome from "@react-native-vector-icons/fontawesome";
import DateTimePicker from "@expo/ui/community/datetime-picker";
import { TimeProvider, useTimes } from "@/constants/context/TimesContext";
import { useProfile } from "@/constants/context/ProfileContext";

export default function Times() {
  const { profile, refreshProfile } = useProfile();
  const [swimmerSelected, setSwimmerSelected] = useState(
    profile?.username ?? "",
  );
  const [timesInputted, setTimesInputted] = useState(false);
  const colorScheme = useColorScheme();
  const [inputTimeModalVisible, setInputTimeModalVisible] = useState(false);
  const [activeTab, setActiveTab] = useState(
    !timesInputted ? Tabs.Input : Tabs.Pbs,
  );
  const [insertTimeStatement, setInsertTimeStatement] =
    useState<SQLiteStatement | null>(null);
  const { times, refreshTimes } = useTimes();
  const [uploadLoading, setUploadLoading] = useState(false);
  const [profileInput, setProfileInput] = useState<Profile>({} as Profile);
  const [usePointGraph, setUsePointGraph] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState({
    event: "25m Vrije Slag",
    poolSize: "25m",
  });
  const [useAverageTimeGraph, setUseAverageTimeGraph] = useState(true);

  useEffect(() => {
    if (profile?.username) {
      setSwimmerSelected(profile.username);
    }
  }, [profile?.username]);

  useEffect(() => {
    if (times.length > 0) {
      const brokenTimes = times
        .filter((time) => (time.event.match(/\d{1,4}\s.*/gm)?.length ?? 0) > 0)
        .map(({ id }) => id);
      if (brokenTimes.length > 0) {
        let statement = `DELETE FROM times WHERE id == ${brokenTimes[0]}`;

        for (const id of brokenTimes.slice(0, -1)) {
          statement += ` OR id == ${id}`;
        }
        console.log(statement);
        TeamBBZSQLite.sql`${statement}`.then(async () => await refreshTimes());
      }
    }
  }, [times]);

  useFocusEffect(
    useCallback(() => {
      const asyncer = async () => {
        setTimesInputted(
          !!(await TeamBBZSQLite.db.getFirstAsync<Time>("SELECT * FROM times")),
        );

        if (profile && times.length > 0) {
          const comparisonEvents = getEventComparisonEvents(
            times,
            profile.username,
          );
          if (comparisonEvents.length === 0) return;
          setSelectedEvent({
            event: comparisonEvents[0].substring(
              0,
              comparisonEvents[0].length - 3,
            ),
            poolSize:
              comparisonEvents[0].substring(
                comparisonEvents[0].length - 2,
                comparisonEvents[0].length,
              ) == "LC"
                ? "50m"
                : "25m",
          });
        }
      };
      asyncer();
    }, []),
  );

  if (profile) {
    return (
      <Page>
        <InputTimesModal
          onClose={() => setInputTimeModalVisible(false)}
          visible={inputTimeModalVisible}
          currentSwimmer={profile.username}
          insertTimesStatement={insertTimeStatement}
        />
        <TimesHeader
          profile={profile}
          timesInputted={timesInputted}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          swimmerSelected={swimmerSelected}
          setSwimmerSelected={setSwimmerSelected}
          times={times}
        />
        {activeTab === Tabs.Input && (
          <Fragment>
            <ButtonComponent
              onPress={async () => {
                setInputTimeModalVisible(true);
                setInsertTimeStatement(
                  await TeamBBZSQLite.db.prepareAsync(
                    "INSERT INTO times (event, time, poolSize, points, date, meet, location, swimmer, isSplit) VALUES ($event, $time, $poolSize, $points, $date, $meet, $location, $swimmer, $isSplit)",
                  ),
                );
              }}
              style={{
                width: "95%",
                paddingVertical: 10,
                marginVertical: 10,
              }}
            >
              <Text style={[textColor(colorScheme), { fontWeight: "bold" }]}>
                Voer tijden in
              </Text>
            </ButtonComponent>
            <ButtonComponent
              style={{ paddingVertical: 10, width: "95%" }}
              onPress={async () => {
                setUploadLoading(true);
                try {
                  const result = await getDocumentAsync({
                    copyToCacheDirectory: true,
                  });
                  if (result.canceled) return setUploadLoading(false);
                  const uri = result.assets[0].uri;

                  const fileText = await handleFileUpload(
                    uri,
                    result.assets[0].name,
                  );
                  if (!fileText) return; //TODO: Show error.
                  const ts = await handleTimeUpload(fileText);
                  await refreshTimes();
                  setUploadLoading(false);
                  setTimesInputted(ts.length > 0);
                } catch (e) {
                  console.error(e);
                }
              }}
            >
              <Text style={[textColor(colorScheme), { fontWeight: "bold" }]}>
                Upload tijden
              </Text>
              {uploadLoading && <ActivityIndicator color={Colors.Orange} />}
            </ButtonComponent>
            {profile.devMode && (
              <ButtonComponent
                style={{
                  paddingVertical: 10,
                  width: "95%",
                  marginVertical: 10,
                  borderWidth: 2,
                }}
                onPress={async () => {
                  const event = getRandomEvent();
                  const time = `${Math.round(Math.random() * 60)}:${Math.round(
                    Math.random() * 60,
                  )
                    .toString()
                    .padStart(2, "0")}.${Math.round(Math.random() * 100)
                    .toString()
                    .padStart(2, "0")}`;
                  const poolSize = ["25m", "50m"][
                    Math.floor(Math.random() * 2)
                  ];
                  const points = Math.round(Math.random() * 1000);
                  const username = profile.username;
                  const date = toDateString(
                    new Date(Math.random() * Date.now()),
                  );
                  const meet = (Math.random() + 1).toString(36).substring(7);
                  const location = (Math.random() + 1)
                    .toString(36)
                    .substring(7);
                  await TeamBBZSQLite.sql`INSERT INTO times 
                  (event, time, poolSize, points, swimmer, date, meet, location, isSplit) 
                    VALUES (
                      ${event},
                      ${time},
                      ${poolSize},
                      ${points},
                      ${username},
                      ${date},
                      ${meet},
                      ${location},
                      ${0}
                    )`;
                  await refreshTimes();
                  console.log({
                    event,
                    time,
                    poolSize,
                    points,
                    username,
                    date,
                    meet,
                    location,
                  });
                }}
              >
                <Text style={[textColor(colorScheme)]}>
                  Maak een willekeurige tijd
                </Text>
              </ButtonComponent>
            )}
            {!timesInputted && (
              <Text
                style={{
                  color: "grey",
                  textAlign: "center",
                  fontStyle: "italic",
                }}
              >
                Je moet ten minste 1 tijd invullen om verder te kunnen gaan!
              </Text>
            )}
          </Fragment>
        )}
        {activeTab === Tabs.Pbs && (
          <TimeTable
            times={times.filter((time) => time.swimmer === swimmerSelected)}
            swimmerSelected={swimmerSelected}
            profile={profile}
          />
        )}
        {activeTab === Tabs.Speciality && (
          <ScrollView
            contentContainerStyle={{
              justifyContent: "center",
              alignItems: "center",
              display: "flex",
              marginTop: 150,
            }}
            nestedScrollEnabled
          >
            <RadarChart
              size={300}
              axes={["Vlinder", "Rug", "School", "Vrij", "Wissel"]}
              rings={4}
              fillColor={
                swimmerSelected === profile.username
                  ? colorScheme === "light"
                    ? Colors.TransparantLightOrange
                    : Colors.TransparantDarkOrange
                  : undefined
              }
              strokeColor={
                swimmerSelected === profile.username
                  ? Colors.Orange
                  : Colors.Blue
              }
              data={getSpecialityDataFromTimes(
                times.filter((time) => time.swimmer === swimmerSelected),
              )}
            />
            <Text style={[textColor(colorScheme), { fontStyle: "italic" }]}>
              Gemiddeld aantal punten:{" "}
              {(
                times
                  .filter(
                    (time) =>
                      time.swimmer === swimmerSelected && time.points > 0,
                  )

                  .filter(filterFastestFromArray)
                  .reduce((acc, current) => acc + current.points, 0) /
                times
                  .filter(
                    (time) =>
                      time.swimmer === swimmerSelected && time.points > 0,
                  )
                  .filter(filterFastestFromArray).length
              ).toFixed(2)}
            </Text>
            <View
              style={{
                width: "90%",
                height: 5,
                backgroundColor: "grey",
                borderRadius: 10,
                marginTop: 5,
                marginBottom: -10,
              }}
            />
            {selectedEvent.event &&
              times.find(
                ({ event, poolSize, swimmer }) =>
                  event === selectedEvent.event &&
                  poolSize === selectedEvent.poolSize &&
                  swimmer === swimmerSelected,
              ) && (
                <Fragment>
                  <LineChart
                    data={times
                      .filter(
                        (time) =>
                          time.swimmer === swimmerSelected &&
                          time.event === selectedEvent.event &&
                          time.poolSize === selectedEvent.poolSize,
                      )
                      .filter(isFastestFromYear)
                      .sort(
                        (a, b) =>
                          parseInt(
                            a.date?.match(DateRegexes.Number4Regex)?.[0] ?? "0",
                          ) -
                          parseInt(
                            b.date?.match(DateRegexes.Number4Regex)?.[0] ?? "0",
                          ),
                      )
                      .map((time, _, arr) =>
                        usePointGraph
                          ? time.points
                          : getFastestFromArray(arr).time -
                            convertTimestringToNumber(time.time),
                      )}
                    labels={times
                      .filter(
                        (time) =>
                          time.swimmer === swimmerSelected &&
                          time.event === selectedEvent.event &&
                          time.poolSize === selectedEvent.poolSize,
                      )
                      .filter(isFastestFromYear)
                      .sort(
                        (a, b) =>
                          parseInt(
                            a.date?.match(DateRegexes.Number4Regex)?.[0] ?? "0",
                          ) -
                          parseInt(
                            b.date?.match(DateRegexes.Number4Regex)?.[0] ?? "0",
                          ),
                      )
                      .map(
                        ({ date }) =>
                          date?.match(DateRegexes.Number4Regex)![0] ?? "0000",
                      )}
                    size={{
                      width: Dimensions.get("window").width,
                      height: 300,
                    }}
                    lineColor={
                      swimmerSelected === profile.username
                        ? colorScheme === "light"
                          ? "rgba(162,94,23,0.5)"
                          : "rgba(162, 94, 23, 0.8)"
                        : undefined
                    }
                    pointColor={
                      swimmerSelected === profile.username
                        ? Colors.Orange
                        : Colors.Blue
                    }
                    displayDataLabels={(labelBefore) =>
                      usePointGraph
                        ? labelBefore
                        : convertTimeNumberToString(
                            getFastestFromArray(
                              times.filter(
                                (time) =>
                                  time.swimmer === swimmerSelected &&
                                  time.event === selectedEvent.event &&
                                  time.poolSize === selectedEvent.poolSize,
                              ),
                            ).time - parseFloat(labelBefore),
                          )
                    }
                    yAxisLabel={usePointGraph ? "Punten" : "Tijd"}
                  />
                  <View style={{}} collapsable={false}>
                    <Dropdown
                      data={getEventComparisonEvents(times, swimmerSelected)}
                      onPress={(item) => {
                        const poolSize = item.includes("LC") ? "50m" : "25m";
                        setSelectedEvent({
                          event: item.replace(/\sLC|\sSC/gm, ""),
                          poolSize,
                        });
                      }}
                      renderItem={({ item, index }) => {
                        return (
                          <View
                            key={index}
                            style={{
                              borderWidth: 1,
                              borderColor: "grey",
                              paddingVertical: 5,
                              paddingHorizontal: 10,
                              margin: 5,
                              borderRadius: 6,
                              backgroundColor:
                                colorScheme === "dark"
                                  ? Colors.DarkBackground
                                  : Colors.LightBackground,
                            }}
                          >
                            <Text style={[textColor(colorScheme)]}>{item}</Text>
                          </View>
                        );
                      }}
                      dropdownStyle={{
                        backgroundColor:
                          colorScheme === "dark"
                            ? Colors.DarkBackground
                            : Colors.LightBackground,
                      }}
                      maxHeight={200}
                    />
                  </View>
                  <Chip
                    label="Gebruik World Aquatics punten"
                    state={usePointGraph}
                    onPress={() => setUsePointGraph(!usePointGraph)}
                    style={{ marginTop: 20 }}
                  />
                  <View
                    style={{
                      width: "90%",
                      height: 5,
                      backgroundColor: "grey",
                      borderRadius: 10,
                      marginTop: 10,
                      marginBottom: -10,
                    }}
                  />
                </Fragment>
              )}

            <LineChart
              data={
                useAverageTimeGraph
                  ? Object.values(
                      yearProgress(
                        times.filter(
                          (time) => time.swimmer === swimmerSelected,
                        ),
                      ).yearTimes,
                    )
                  : Object.values(
                      yearProgress(
                        times.filter(
                          (time) => time.swimmer === swimmerSelected,
                        ),
                      ).yearPoints,
                    )
              }
              labels={
                useAverageTimeGraph
                  ? Object.keys(
                      yearProgress(
                        times.filter(
                          (time) => time.swimmer === swimmerSelected,
                        ),
                      ).yearTimes,
                    )
                  : Object.keys(
                      yearProgress(
                        times.filter(
                          (time) => time.swimmer === swimmerSelected,
                        ),
                      ).yearPoints,
                    )
              }
              size={{ width: Dimensions.get("window").width, height: 300 }}
              lineColor={
                swimmerSelected === profile.username
                  ? colorScheme === "light"
                    ? "rgba(162,94,23,0.5)"
                    : "rgba(162, 94, 23, 0.8)"
                  : undefined
              }
              pointColor={
                swimmerSelected === profile.username
                  ? Colors.Orange
                  : Colors.Blue
              }
              displayDataLabels={(labelBefore) =>
                useAverageTimeGraph
                  ? convertTimeNumberToString(labelBefore)
                  : labelBefore
              }
              yAxisLabel={useAverageTimeGraph ? "Tijd" : "Punten"}
            />
            <Chip
              label="Gebruik gemiddelde tijd / 100m"
              onPress={() => setUseAverageTimeGraph(!useAverageTimeGraph)}
              state={useAverageTimeGraph}
            />
            <View style={{ height: 500 }} />
          </ScrollView>
        )}
      </Page>
    );
  } else
    return (
      <Page>
        <TextInputComponent
          onChangeText={(input) =>
            setProfileInput({ ...profileInput, username: input })
          }
          placeholder="Naam"
          style={{ marginBottom: 10 }}
          placeholderTextColor={"grey"}
        />
        <TextInputComponent
          onChangeText={(input) =>
            setProfileInput({ ...profileInput, email: input })
          }
          placeholder="Email"
          style={{ marginBottom: 10 }}
          autoComplete="email"
          placeholderTextColor={"grey"}
        />
        <ButtonComponent
          onPress={async () => {
            await TeamBBZSQLite.sql`INSERT INTO profile (username, email, birthdate, club, country) VALUES (${profileInput.username.trim()}, ${profileInput.email.trim()}, 'NONE', 'NONE', 'NONE')`;
            await refreshProfile();
            setSwimmerSelected(profileInput.username.trim() ?? "");
          }}
          style={{ paddingVertical: 10, width: "95%" }}
        >
          <Text style={[textColor(colorScheme), { fontWeight: "bold" }]}>
            Verstuur
          </Text>
        </ButtonComponent>
      </Page>
    );
}

function TimeTable({
  swimmerSelected,
  profile,
  times,
}: {
  swimmerSelected: string;
  profile: Profile;
  times: Time[];
}) {
  const { refreshTimes } = useTimes();

  const strokes = {
    vlinderslag: times.filter(({ event }) =>
      event.toLocaleLowerCase().includes("vlinderslag"),
    ),
    rugslag: times.filter(({ event }) =>
      event.toLowerCase().includes("rugslag"),
    ),
    schoolslag: times.filter(({ event }) =>
      event.toLowerCase().includes("schoolslag"),
    ),
    "vrije slag": times.filter(({ event }) =>
      event.toLowerCase().includes("vrije slag"),
    ),
    wisselslag: times.filter(({ event }) =>
      event.toLowerCase().includes("wisselslag"),
    ),
  };

  const colorScheme = useColorScheme();
  const [overviewShown, setOverviewShown] = useState<Time | null>(null);
  const [historyShown, setHistoryShown] = useState<Time | null>(null);
  const [graphShown, setGraphShown] = useState(false);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState<Time | null>(
    null,
  );
  const [includeSplits, setIncludeSplits] = useState(true);

  return (
    <Fragment>
      <SwipeModal
        visible={overviewShown !== null}
        onClose={() => setOverviewShown(null)}
        height={300}
        containerStyle={{
          borderColor:
            swimmerSelected === profile.username ? Colors.Orange : Colors.Blue,
        }}
        buttonStyle={{
          borderColor:
            swimmerSelected === profile.username ? Colors.Orange : Colors.Blue,
        }}
      >
        <View
          style={{
            width: "100%",
            flex: 1,
            padding: 10,
          }}
        >
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <Text
              style={[
                textColor(colorScheme),
                { textAlign: "left", fontWeight: "bold" },
              ]}
            >
              {overviewShown?.event}{" "}
              {overviewShown?.poolSize === "25m" ? "SC" : "LC"}
            </Text>
            <Text
              style={[
                textColor(colorScheme),
                { textAlign: "right", fontWeight: "bold" },
              ]}
            >
              {overviewShown?.time}
            </Text>
          </View>
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <Text style={[textColor(colorScheme), { textAlign: "left" }]}>
              {overviewShown?.date}
            </Text>
            <Text style={[textColor(colorScheme), { textAlign: "right" }]}>
              {overviewShown?.points} Fina Punten
            </Text>
          </View>
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <Text style={[textColor(colorScheme), { textAlign: "left" }]}>
              {overviewShown?.meet}
            </Text>
            <Text style={[textColor(colorScheme), { textAlign: "right" }]}>
              {overviewShown?.location}
            </Text>
          </View>
          <ButtonComponent
            onPress={() => {
              setOverviewShown(null);
              setHistoryShown(overviewShown);
            }}
            style={{
              backgroundColor:
                colorScheme === "dark"
                  ? Colors.ModalDarkBackground
                  : Colors.ModalLightBackground,
              paddingVertical: 10,
              borderColor:
                swimmerSelected === profile.username
                  ? Colors.Orange
                  : Colors.Blue,
            }}
          >
            <Text style={[textColor(colorScheme), { fontWeight: "bold" }]}>
              Bekijk Geschiedenis
            </Text>
          </ButtonComponent>
        </View>
      </SwipeModal>
      <SwipeModal
        visible={graphShown}
        onClose={() => setGraphShown(false)}
        height={Dimensions.get("window").height / 2 + 15}
      >
        <LineChart
          data={times
            .filter(
              ({ event, poolSize, isSplit }) =>
                event === historyShown?.event &&
                poolSize === historyShown?.poolSize &&
                (includeSplits ? true : isSplit === 0),
            )
            .sort((a, b) => {
              const [dayA, monthA, yearA] = a.date?.split("-") ?? [
                "0",
                "0",
                "0",
              ];
              const [dayB, monthB, yearB] = b.date?.split("-") ?? [
                "0",
                "0",
                "0",
              ];

              const dateA = new Date(
                parseInt(yearA),
                parseInt(monthA) - 1,
                parseInt(dayA),
              ).getTime();
              const dateB = new Date(
                parseInt(yearB),
                parseInt(monthB) - 1,
                parseInt(dayB),
              ).getTime();

              return dateA - dateB;
            })
            .map(({ time }) => convertTimestringToNumber(time))}
          labels={times
            .filter(
              ({ event, poolSize }) =>
                event === historyShown?.event &&
                poolSize === historyShown?.poolSize,
            )
            .sort((a, b) => {
              const [dayA, monthA, yearA] = a.date?.split("-") ?? [
                "0",
                "0",
                "0",
              ];
              const [dayB, monthB, yearB] = b.date?.split("-") ?? [
                "0",
                "0",
                "0",
              ];

              const dateA = new Date(
                parseInt(yearA),
                parseInt(monthA) - 1,
                parseInt(dayA),
              ).getTime();
              const dateB = new Date(
                parseInt(yearB),
                parseInt(monthB) - 1,
                parseInt(dayB),
              ).getTime();

              return dateA - dateB;
            })
            .map(({ date }) => date ?? "")}
          size={{ width: Dimensions.get("window").width, height: 300 }}
          yAxisLabel="Tijd"
          xAxisRotation={-45}
          hideXAxisLabel={
            times.filter(
              ({ event, poolSize }) =>
                event === historyShown?.event &&
                poolSize === historyShown?.poolSize,
            ).length > 25
          }
          displayDataLabels={(labelBefore) =>
            convertTimeNumberToString(labelBefore)
          }
          showXOnHover
          hoverOffset={-60}
        />
        <Chip
          label="Inclusief splits"
          state={includeSplits}
          onPress={() => setIncludeSplits(!includeSplits)}
          // style={{ marginBottom: 5 }}
        />
      </SwipeModal>
      <SwipeModal
        visible={historyShown !== null}
        onClose={() => setHistoryShown(null)}
        height={Dimensions.get("window").height * 0.9}
        containerStyle={{
          borderColor:
            swimmerSelected === profile.username ? Colors.Orange : Colors.Blue,
        }}
        buttonStyle={{
          borderColor:
            swimmerSelected === profile.username ? Colors.Orange : Colors.Blue,
          width: "auto",
          flex: 1,
        }}
        buttonChildren={
          <ButtonComponent
            style={{
              paddingVertical: 10,
              backgroundColor:
                colorScheme === "light"
                  ? Colors.ModalLightBackground
                  : Colors.ModalDarkBackground,
              marginHorizontal: 10,
              paddingHorizontal: 10,
            }}
            onPress={() => setGraphShown(true)}
          >
            <Octicons
              name="graph"
              color={textColor(colorScheme).color}
              size={25}
            />
          </ButtonComponent>
        }
      >
        <View style={{ flex: 1, justifyContent: "center" }}>
          <Text
            style={[
              textColor(colorScheme),
              {
                textAlign: "center",
                fontWeight: "bold",
                fontSize: 20,
                zIndex: 1,
                width: Dimensions.get("window").width,
              },
            ]}
          >
            {historyShown?.event} - {historyShown?.time} -{" "}
            {historyShown?.poolSize === "25m" ? "SC" : "LC"}
          </Text>
          <FlatList
            data={times
              .filter(
                ({ event, poolSize }) =>
                  event === historyShown?.event &&
                  poolSize === historyShown.poolSize,
              )
              .sort((a, b) => {
                const [dayA, monthA, yearA] = a.date?.split("-") ?? [
                  "0",
                  "0",
                  "0",
                ];
                const [dayB, monthB, yearB] = b.date?.split("-") ?? [
                  "0",
                  "0",
                  "0",
                ];

                const dateA = new Date(
                  parseInt(yearA),
                  parseInt(monthA) - 1,
                  parseInt(dayA),
                ).getTime();
                const dateB = new Date(
                  parseInt(yearB),
                  parseInt(monthB) - 1,
                  parseInt(dayB),
                ).getTime();

                return dateB - dateA;
              })}
            style={{ marginBottom: 50 }}
            contentContainerStyle={{
              // flex: 1,
              justifyContent: "center",
              alignItems: "center",
            }}
            nestedScrollEnabled
            renderItem={({ item, index }) => (
              <Pressable
                key={index}
                style={{
                  borderWidth: 1,
                  borderColor: "grey",
                  paddingVertical: 15,
                  flexDirection: "row",
                  alignContent: "space-between",
                  paddingHorizontal: 10,
                  borderRadius: 6,
                  marginVertical: 10,
                  width: "95%",
                }}
                onPress={() => setDeleteDialogVisible(item)}
              >
                <Text style={[textColor(colorScheme), { flex: 0.75 }]}>
                  {item?.time}
                </Text>
                <Text
                  style={[
                    textColor(colorScheme),
                    { flex: 1, textAlign: "center" },
                  ]}
                >
                  {item?.points} punten
                </Text>
                <Text
                  style={[
                    textColor(colorScheme),
                    { flex: 1, textAlign: "center" },
                  ]}
                >
                  {item?.date}
                </Text>
                <Text
                  style={[
                    textColor(colorScheme),
                    { flex: 1, textAlign: "right" },
                  ]}
                >
                  {item?.location}
                </Text>
              </Pressable>
            )}
          />
        </View>
      </SwipeModal>
      <Dialog
        confirmMessage="Verwijder"
        dismissMessage="Terug"
        onClose={() => setDeleteDialogVisible(null)}
        onConfirm={async () => {
          await TeamBBZSQLite.sql`DELETE FROM times WHERE time = ${deleteDialogVisible?.time} 
          AND swimmer = ${deleteDialogVisible?.swimmer} AND poolSize = ${deleteDialogVisible?.poolSize}
          AND points = ${deleteDialogVisible?.points} AND date = ${deleteDialogVisible?.date}
          AND event = ${deleteDialogVisible?.event} AND location = ${deleteDialogVisible?.location}
          AND meet = ${deleteDialogVisible?.meet}`;
          await refreshTimes();
          setDeleteDialogVisible(null);
        }}
        visible={deleteDialogVisible != null}
        title="Verwijder Tijd"
        text={`Verwijder deze tijd (${deleteDialogVisible?.time}) voor ${deleteDialogVisible?.event}?`}
        colors={{
          confirm:
            colorScheme === "dark" ? Colors.DarkmodeRed : Colors.LightmodeRed,
        }}
        roles={{
          confirm: "destructive",
        }}
      />
      <View
        style={{
          minHeight: "83%",
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          marginTop: 120,
        }}
      >
        {Object.keys(strokes).map((stroke) => (
          <SectionComponent
            title={stroke.charAt(0).toUpperCase() + stroke.slice(1)}
            bold
            containerStyle={(isExpanded) => [
              {
                borderColor:
                  swimmerSelected === profile.username
                    ? Colors.Orange
                    : Colors.Blue,
              },
              stroke === "wisselslag" && isExpanded
                ? { marginBottom: 120 }
                : undefined,
            ]}
            key={stroke}
          >
            <FlatList
              data={strokes[stroke as keyof typeof strokes].filter(
                filterFastestFromArray,
              )}
              style={{ height: 350 }}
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
                  }}
                  onPress={() => setOverviewShown(item)}
                >
                  <Text
                    style={[
                      textColor(colorScheme),
                      { flex: 1, textAlign: "left" },
                    ]}
                  >
                    {item.event}
                  </Text>
                  <Text
                    style={[
                      textColor(colorScheme),
                      { flex: 1, textAlign: "center" },
                    ]}
                  >
                    {item.time}
                  </Text>
                  <Text
                    style={[
                      textColor(colorScheme),
                      { flex: 1, textAlign: "right" },
                    ]}
                  >
                    {item.poolSize}
                  </Text>
                </Pressable>
              )}
            />
          </SectionComponent>
        ))}
      </View>
    </Fragment>
  );
}

function InputTimesModal({
  visible,
  onClose,
  currentSwimmer,
  insertTimesStatement,
}: {
  visible: boolean;
  onClose: () => void;
  currentSwimmer: string;
  insertTimesStatement: SQLiteStatement | null;
}) {
  const { refreshTimes } = useTimes();
  const colorScheme = useColorScheme();
  const [selectedStroke, setSelectedStroke] = useState<
    "Vlinderslag" | "Rugslag" | "Schoolslag" | "Vrije Slag" | "Wisselslag"
  >("Vlinderslag");
  const [distance, setDistance] = useState<
    25 | 50 | 100 | 200 | 300 | 400 | 800 | 1500 | 2000
  >(25);
  const [timeObject, setTimeObject] = useState<Time>({
    poolSize: "25m",
    swimmer: currentSwimmer,
  } as Time);
  const [time, setTime] = useState<{ m: number; s: number; h: number }>({
    m: 0,
    s: 0,
    h: 0,
  });
  const [datePickerShown, setDatePickerShown] = useState(false);
  const [date, setDate] = useState(new Date());

  return (
    <Fragment>
      <SwipeModal
        visible={visible}
        onClose={async () => {
          await insertTimesStatement?.finalizeAsync();
          onClose();
          setSelectedStroke("Vlinderslag");
        }}
        height={Dimensions.get("window").height * 0.73}
      >
        <ScrollView>
          <Text
            style={[
              textColor(colorScheme),
              {
                fontSize: 25,
                fontWeight: "bold",
                textAlign: "center",
                marginBottom: 10,
              },
            ]}
          >
            Voer Tijd informatie in
          </Text>
          <View
            style={{
              justifyContent: "space-evenly",
              flexDirection: "row",
              alignItems: "flex-end",
            }}
          >
            <Host
              matchContents={{ vertical: true }}
              style={{ width: "35%" }}
              seedColor={Colors.Orange}
            >
              <Picker
                selectedValue={`${distance}m`}
                onValueChange={(value) =>
                  setDistance(
                    parseInt(value) as
                      | 50
                      | 100
                      | 200
                      | 300
                      | 400
                      | 800
                      | 1500
                      | 2000,
                  )
                }
              >
                {(selectedStroke === "Vrije Slag"
                  ? [
                      "25m",
                      "50m",
                      "100m",
                      "200m",
                      "400m",
                      "800m",
                      "1500m",
                      "2000m",
                    ]
                  : selectedStroke === "Wisselslag"
                    ? ["100m", "200m", "300m", "400m"]
                    : ["25m", "50m", "100m", "200m"]
                ).map((distance) => (
                  <Picker.Item value={distance} label={distance} />
                ))}
              </Picker>
            </Host>
            <Host
              matchContents={{ vertical: true }}
              style={{ width: "45%" }}
              seedColor={Colors.Orange}
            >
              <Picker
                selectedValue={selectedStroke}
                onValueChange={(value) => setSelectedStroke(value)}
              >
                {[
                  "Vlinderslag",
                  "Rugslag",
                  "Schoolslag",
                  "Vrije Slag",
                  "Wisselslag",
                ].map((event) => (
                  <Picker.Item label={event} value={event} />
                ))}
              </Picker>
            </Host>
          </View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-evenly",
              marginVertical: 10,
              alignItems: "center",
              paddingHorizontal: 40,
              marginHorizontal: -30,
            }}
          >
            <Text style={[textColor(colorScheme)]}>Tijd</Text>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-around",
                alignItems: "flex-end",
                gap: 10,
              }}
            >
              <TextInputComponent
                placeholder="m"
                keyboardType="numeric"
                style={{ width: 50, textAlign: "center" }}
                onChangeText={(input) =>
                  setTime({ ...time, m: parseInt(input) })
                }
                placeholderTextColor="#808080"
              />
              <Text
                style={[
                  textColor(colorScheme),
                  { fontSize: 35, fontWeight: "bold" },
                ]}
              >
                :
              </Text>
              <TextInputComponent
                placeholder="s"
                keyboardType="numeric"
                style={{ width: 50, textAlign: "center" }}
                onChangeText={(input) =>
                  setTime({ ...time, s: parseInt(input) })
                }
                placeholderTextColor="#808080"
              />
              <Text
                style={[
                  textColor(colorScheme),
                  { fontSize: 35, fontWeight: "bold" },
                ]}
              >
                .
              </Text>
              <TextInputComponent
                placeholder="h"
                keyboardType="numeric"
                style={{ width: 50, textAlign: "center" }}
                onChangeText={(input) =>
                  setTime({ ...time, h: parseInt(input) })
                }
                placeholderTextColor="#808080"
              />
            </View>
          </View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-evenly",
              alignItems: "center",
              marginBottom: 10,
              marginHorizontal: -75,
            }}
          >
            <Text style={[textColor(colorScheme)]}>Kort bad (25m)</Text>
            <CheckBox
              onPress={() =>
                setTimeObject({
                  ...timeObject,
                  poolSize: timeObject.poolSize === "25m" ? "50m" : "25m",
                })
              }
              checked={timeObject.poolSize === "25m"}
            />
          </View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-evenly",
              alignItems: "center",
              marginBottom: 10,
              marginHorizontal: -75,
            }}
          >
            <Text style={[textColor(colorScheme)]}>FINA Punten</Text>
            <TextInputComponent
              keyboardType="numeric"
              style={{ width: 50, textAlign: "center" }}
              onChangeText={(input) =>
                setTimeObject({ ...timeObject, points: parseInt(input) })
              }
              placeholderTextColor="#808080"
            />
          </View>
          <View
            style={{
              alignItems: "center",
              marginBottom: 10,
              flexDirection: "row",
              justifyContent: "space-between",
              paddingHorizontal: 25,
            }}
          >
            <Text style={[textColor(colorScheme)]}>Zwemmer</Text>
            <TextInputComponent
              placeholder="Zwemmer"
              style={{ width: 150, textAlign: "center" }}
              value={currentSwimmer}
              onChangeText={(input) =>
                setTimeObject({ ...timeObject, swimmer: input })
              }
              placeholderTextColor="#808080"
            />
          </View>
          <View
            style={{
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10,
              flexDirection: "row",
              paddingHorizontal: 25,
            }}
          >
            <Text style={[textColor(colorScheme)]}>Datum</Text>
            {(datePickerShown || Platform.OS === "ios") && (
              <DateTimePicker
                value={date}
                onValueChange={(_, selectedDate) => {
                  setDatePickerShown(false);
                  setDate(selectedDate);

                  setTimeObject({
                    ...timeObject,
                    date: toDateString(selectedDate),
                  });
                }}
                onDismiss={() => setDatePickerShown(false)}
                mode="date"
                presentation={Platform.OS === "android" ? "dialog" : "inline"}
                accentColor={Colors.Orange}
                style={{
                  position: Platform.OS === "android" ? "absolute" : "relative",
                }}
              />
            )}
            {Platform.OS === "android" && (
              <ButtonComponent
                style={{
                  backgroundColor:
                    colorScheme === "dark"
                      ? Colors.ModalDarkBackground
                      : Colors.ModalLightBackground,
                  padding: 10,
                }}
                onPress={() => setDatePickerShown(true)}
              >
                <FontAwesome
                  name="calendar"
                  size={25}
                  color={textColor(colorScheme).color}
                />
              </ButtonComponent>
            )}
          </View>
          <View
            style={{
              justifyContent: "center",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <TextInputComponent
              placeholder="Wedstrijd"
              style={{ width: 250, textAlign: "center" }}
              onChangeText={(input) =>
                setTimeObject({ ...timeObject, meet: input })
              }
              placeholderTextColor="#808080"
            />
          </View>
          <View
            style={{
              justifyContent: "center",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <TextInputComponent
              placeholder="Locatie"
              style={{ width: 250, textAlign: "center" }}
              onChangeText={(input) =>
                setTimeObject({ ...timeObject, location: input })
              }
              placeholderTextColor="#808080"
            />
          </View>
          <ButtonComponent
            onPress={async () => {
              if (
                !timeObject.points ||
                !timeObject.poolSize ||
                (!timeObject.swimmer && !currentSwimmer) ||
                !time.h ||
                !time.s ||
                !insertTimesStatement
              )
                return console.log(
                  !timeObject.points,
                  !timeObject.poolSize,
                  !timeObject.swimmer && !currentSwimmer,
                  !time.h,
                  !time.s,
                  !insertTimesStatement,
                );

              try {
                await insertTimesStatement.executeAsync({
                  $event: `${distance}m ${selectedStroke}`,
                  $time: `${String(time.m || 0) === "0" ? "" : String(time.m || 0) + ":"}${String(time.s).padStart(2, "0")}.${String(time.h).padStart(2, "0")}`,
                  $poolSize: timeObject.poolSize,
                  $points: timeObject.points,
                  $date: timeObject.date,
                  $meet: timeObject.meet,
                  $location: timeObject.location,
                  $swimmer: timeObject.swimmer ?? currentSwimmer,
                  $isSplit: 0,
                } as any);
              } finally {
                await insertTimesStatement.finalizeAsync();
                await refreshTimes();
                onClose();
              }
            }}
            style={{
              backgroundColor:
                colorScheme === "dark"
                  ? Colors.ModalDarkBackground
                  : Colors.ModalLightBackground,
              paddingVertical: 10,
              marginHorizontal: 20,
            }}
          >
            <Text style={[textColor(colorScheme), { fontWeight: "bold" }]}>
              Voer in
            </Text>
          </ButtonComponent>
        </ScrollView>
      </SwipeModal>
    </Fragment>
  );
}

enum Tabs {
  Input = 1,
  Pbs = 2,
  Records = 3,
  Meets = 4,
  Biografy = 5,
  Speciality = 6,
}

function TimesHeader({
  profile,
  timesInputted,
  activeTab,
  setActiveTab,
  setSwimmerSelected,
  swimmerSelected,
  times,
}: {
  profile: Profile;
  timesInputted: boolean;
  activeTab: Tabs;
  setActiveTab: React.Dispatch<React.SetStateAction<Tabs>>;
  swimmerSelected: string;
  setSwimmerSelected: React.Dispatch<React.SetStateAction<string>>;
  times: Time[];
}) {
  const colorScheme = useColorScheme();
  const mainSwimmerSelected = profile.username === swimmerSelected;

  useEffect(() => {
    setActiveTab(!timesInputted ? Tabs.Input : Tabs.Pbs);
  }, [timesInputted]);
  return (
    <View
      style={{
        backgroundColor:
          colorScheme === "light"
            ? Colors.LightBackground
            : Colors.DarkBackground,
        zIndex: 2,
        height: 130,
        position: "absolute",
        top: 0,
      }}
    >
      <View
        style={{
          paddingVertical: 5,
          marginHorizontal: 50,
          marginVertical: 10,
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          borderWidth: 1,
          borderColor: mainSwimmerSelected ? Colors.Orange : Colors.Blue,
          borderRadius: 6,
          paddingHorizontal: 10,
        }}
      >
        <Host
          style={{ width: "75%" }}
          matchContents={{ vertical: true }}
          seedColor={mainSwimmerSelected ? Colors.Orange : Colors.Blue}
        >
          <Picker
            selectedValue={swimmerSelected}
            onValueChange={(value) => {
              if (value.length === 0) return;
              setSwimmerSelected(value);
            }}
            // style={{ width: "75%" }}
          >
            {times
              .map(({ swimmer }) => swimmer)
              .filter(filterDuplicates)
              .filter((v): v is string => v != undefined)
              .sort(
                profile.sortLastName === 1
                  ? (a, b) =>
                      a.split(" ").at(-1)!.localeCompare(b.split(" ").at(-1)!)
                  : undefined,
              )
              .map((swimmer) => (
                <Picker.Item label={swimmer} value={swimmer} />
              ))}
          </Picker>
        </Host>
      </View>
      <View
        style={{
          flexDirection: "row",
          borderBottomWidth: 1,
          borderColor: "grey",
          width: Dimensions.get("window").width,
          flex: 1,
          justifyContent: "space-around",
          paddingBottom: 5,
        }}
      >
        <Fragment>
          <ButtonComponent
            style={{
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderWidth: activeTab === Tabs.Input ? 2 : 1,
              borderColor: mainSwimmerSelected ? Colors.Orange : Colors.Blue,
            }}
            onPress={() => setActiveTab(Tabs.Input)}
          >
            <MaterialIcons
              name="input"
              color={textColor(colorScheme).color}
              size={20}
            />
          </ButtonComponent>
          <ButtonComponent
            style={{
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderWidth: activeTab === Tabs.Pbs ? 2 : 1,
              borderColor: !timesInputted
                ? "grey"
                : mainSwimmerSelected
                  ? Colors.Orange
                  : Colors.Blue,
            }}
            onPress={() => (!timesInputted ? null : setActiveTab(Tabs.Pbs))}
          >
            <Octicons
              name="stopwatch"
              color={!timesInputted ? "grey" : textColor(colorScheme).color}
              size={20}
            />
          </ButtonComponent>
          <ButtonComponent
            style={{
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderWidth: activeTab === Tabs.Speciality ? 2 : 1,
              borderColor: !timesInputted
                ? "grey"
                : mainSwimmerSelected
                  ? Colors.Orange
                  : Colors.Blue,
            }}
            onPress={() =>
              !timesInputted ? null : setActiveTab(Tabs.Speciality)
            }
          >
            <Octicons
              name="star"
              color={!timesInputted ? "grey" : textColor(colorScheme).color}
              size={20}
            />
          </ButtonComponent>
        </Fragment>
      </View>
    </View>
  );
}
