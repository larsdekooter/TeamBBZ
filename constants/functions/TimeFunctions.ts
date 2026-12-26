import { Time } from "../enums";
import { DateRegexes } from "../regex";

export function convertTimestringToNumber(time: string) {
  if (time.length > 5) {
    const [minutes, seconds] = time.split(":") as string[];
    return parseInt(minutes) * 60 + parseFloat(seconds);
  } else {
    return parseFloat(time);
  }
}

export function convertTimeNumberToString(time: string | number) {
  if (typeof time === "string") time = parseFloat(time);

  const minutes = Math.floor(time / 60);
  const seconds = (time - minutes * 60).toFixed(2);
  return `${minutes}:${seconds.length === 5 ? seconds : `0${seconds}`}`;
}

export function isImprovement(time: string, pb: string) {
  const timeNumber = convertTimestringToNumber(time);
  const pbNumber = convertTimestringToNumber(pb);
  return timeNumber < pbNumber;
}

export function getFastestFromArray(times: Time[]) {
  return times
    .map((time) => ({ ...time, time: convertTimestringToNumber(time.time) }))
    .sort((a, b) => a.time - b.time)[0];
}

export function isFastestFromYear(time: Time, index: number, times: Time[]) {
  const yearTimes = times
    .filter(
      (t) =>
        t.event === time.event &&
        t.poolSize === time.poolSize &&
        t.date?.match(DateRegexes.Number4Regex)?.[0] ===
          time.date?.match(DateRegexes.Number4Regex)?.[0],
    )
    .sort(
      (a, b) =>
        convertTimestringToNumber(a.time) - convertTimestringToNumber(b.time),
    );

  return yearTimes[0].time === time.time;
}

export function findMultipleEntries(times: Time[]) {
  const counts = new Map<string, number>();

  for (const { event, poolSize } of times) {
    const key = `${event}|${poolSize}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return times.filter(
    ({ event, poolSize }) => (counts.get(`${event}|${poolSize}`) ?? 0) > 1,
  );
}

export function getEventComparisonEvents(
  times: Time[],
  swimmerSelected: string,
) {
  return findMultipleEntries(
    times
      .filter(({ swimmer }) => swimmer === swimmerSelected)
      .filter(isFastestFromYear),
  )
    .map(
      ({ event, poolSize }) => `${event} ${poolSize === "25m" ? "SC" : "LC"}`,
    )
    .filter((e) => !e.includes("Lap"))
    .filter((event, index, array) => array.indexOf(event) === index);
}

export function formatEvent(event: string) {
  if (event.length === 0) return event;
  const digits = event.match(/\d+/g)![0];
  const name = event.substring(digits.length + 1, event.length);
  return `${digits}m ${name
    .split(/\s/g)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ")}`;
}

export function getFastestPerEvent(times: Time[]) {
  const map = new Map<string, Time>();
  for (const time of times) {
    const key = `${time.event}_${time.poolSize}`;
    if (!map.has(key)) {
      map.set(key, time);
      continue;
    }
    const currentFastestTime = map.get(key)!;
    if (
      convertTimestringToNumber(currentFastestTime.time) >
      convertTimestringToNumber(time.time)
    ) {
      map.set(key, time);
    }
  }
  return [...map.values()];
}

export function getLatestPerEvent(times: Time[]) {
  const map = new Map<string, Time>();
  for (const time of times) {
    const key = `${time.event}_${time.poolSize}`;
    if (!map.has(key)) {
      map.set(key, time);
      continue;
    }
    const currentLatestTime = map.get(key)!;
    if (
      getDate(currentLatestTime.date!).getTime() < getDate(time.date!).getTime()
    ) {
      map.set(key, time);
    }
  }

  return [...map.values()];
}

function getDate(dateString: string) {
  const [day, month, year] = dateString.split("-");
  const date = new Date();
  date.setDate(parseInt(day));
  date.setMonth(parseInt(month) - 1);
  date.setFullYear(parseInt(year));
  return date;
}

export function getSpecialityDataFromTimes(times: Time[]) {
  const points = times
    .filter(filterFastestFromArray)
    .map(({ points, event, poolSize }) => ({ event, points, poolSize }))
    .filter(({ points, event }) => points > 0 && !event.includes("Lap"))
    .sort((a, b) => b.points - a.points);

  const pointsPerStroke = {
    butterfly: { count: 0, amount: 0 },
    backstroke: { count: 0, amount: 0 },
    breaststroke: { count: 0, amount: 0 },
    freestyle: { count: 0, amount: 0 },
    medley: { count: 0, amount: 0 },
  };

  points.forEach(({ points, event }) => {
    if (event.toLowerCase().includes("vlinderslag")) {
      pointsPerStroke.butterfly.count += points;
      pointsPerStroke.butterfly.amount++;
    } else if (event.toLowerCase().includes("rugslag")) {
      pointsPerStroke.backstroke.count += points;
      pointsPerStroke.backstroke.amount++;
    } else if (event.toLowerCase().includes("schoolslag")) {
      pointsPerStroke.breaststroke.count += points;
      pointsPerStroke.breaststroke.amount++;
    } else if (event.toLowerCase().includes("vrije slag")) {
      pointsPerStroke.freestyle.count += points;
      pointsPerStroke.freestyle.amount++;
    } else if (event.toLowerCase().includes("wisselslag")) {
      pointsPerStroke.medley.count += points;
      pointsPerStroke.medley.amount++;
    }
  });

  Object.entries(pointsPerStroke).forEach((p) => {
    pointsPerStroke[p[0] as keyof typeof pointsPerStroke].count =
      p[1].count / (p[1].amount || 1) / (points[0].points || 1);
  });

  return Object.values(pointsPerStroke).map(({ count }) => count);
}

export function filterFastestFromArray(
  time: Time,
  index: number,
  times: Time[],
) {
  const currentTime = time.time;
  const sameEventTimes = times
    .filter((t) => t.event === time.event && t.poolSize === time.poolSize)
    .sort(
      (a, b) =>
        convertTimestringToNumber(a.time) - convertTimestringToNumber(b.time),
    );
  return (
    currentTime === sameEventTimes[0].time && time.id === sameEventTimes[0].id
  );
}

export function filterLatestFromArray(
  time: Time,
  index: number,
  times: Time[],
) {
  const sameEventTimes = times
    .filter((t) => t.event === time.event && t.poolSize === time.poolSize)
    .sort(
      ({ date: dateA }, { date: dateB }) =>
        getDate(dateB!).getTime() - getDate(dateA!).getTime(),
    );
  return (
    time.id === sameEventTimes[0].id && time.date === sameEventTimes[0].date
  );
}
