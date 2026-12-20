import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Time } from "../enums";
import TeamBBZSQLite from "../TeamBBZSQLite";
import { useTeamBBZSQLite } from "./TeamBBZSQLiteContext";

interface TimeContextType {
  times: Time[];
  refreshTimes: () => Promise<void>;
}

const TimeContext = createContext<TimeContextType>({
  times: [],
  refreshTimes: async () => {},
});

export function TimeProvider({ children }: { children: ReactNode }) {
  const [times, setTimes] = useState([] as Time[]);
  const { isReady } = useTeamBBZSQLite();

  const refreshTimes = useCallback(async () => {
    if (!isReady) return;
    if (times.length === 0)
      await fixNames(await TeamBBZSQLite.sql<Time>`SELECT * FROM times`);
    setTimes(await TeamBBZSQLite.sql<Time>`SELECT * FROM times`);
  }, [isReady]);

  useEffect(() => {
    refreshTimes();
  }, [refreshTimes]);

  return (
    <TimeContext.Provider value={{ times, refreshTimes }}>
      {children}
    </TimeContext.Provider>
  );
}

export const useTimes = () => useContext(TimeContext);

async function fixNames(times: Time[]) {
  for (const time of times) {
    const { swimmer } = time;
    const fixedSwimmer = swimmer
      .replace(/\&eacute;/g, "é")
      .replace(/\&ouml;/g, "ö")
      .replace(/\&euml;/g, "ë");

    if (swimmer === fixedSwimmer) continue;
    try {
      await TeamBBZSQLite.sql`UPDATE times SET swimmer = ${fixedSwimmer} WHERE id = ${time.id}`;
    } catch (error) {
      if (`${error}`.includes("UNIQUE constraint failed")) {
        await TeamBBZSQLite.sql`DELETE FROM times WHERE id = ${time.id}`;
      }
    }
  }
}
