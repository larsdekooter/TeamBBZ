import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Profile } from "../enums";
import { useTeamBBZSQLite } from "./TeamBBZSQLiteContext";
import TeamBBZSQLite from "../TeamBBZSQLite";

interface ProfileContextType {
  profile: Profile | null;
  refreshProfile: () => Promise<void>;
}

const ProfileContext = createContext<ProfileContextType>({
  profile: null,
  refreshProfile: async () => {},
});

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const { isReady } = useTeamBBZSQLite();

  const refreshProfile = useCallback(async () => {
    if (!isReady) return;
    if (profile === null) await checkTable();
    const pr = await TeamBBZSQLite.db.getFirstAsync<Profile>(
      "SELECT * FROM profile",
    );
    setProfile(pr);
  }, [isReady]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  return (
    <ProfileContext.Provider value={{ profile, refreshProfile }}>
      {children}
    </ProfileContext.Provider>
  );
}

export const useProfile = () => useContext(ProfileContext);

async function checkTable() {
  const count = ((await TeamBBZSQLite.db.getFirstAsync<{
    "COUNT(*)": number;
  }>(
    "SELECT COUNT(*) FROM pragma_table_info('profile') WHERE name='ratelimitWait'",
  )!) ?? {})["COUNT(*)"];
  if (count === 0) {
    await TeamBBZSQLite.sql`ALTER TABLE profile ADD ratelimitWait NUMBER NULL`;
  }
}
