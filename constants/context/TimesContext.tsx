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
    setTimes(await TeamBBZSQLite.sql<Time>`SELECT * FROM times`);
    console.log("running", isReady);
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
