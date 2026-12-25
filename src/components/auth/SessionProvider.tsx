"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { NavSession } from "@/types/api";

type SessionContextValue = {
  /** `undefined` only while a client-side session check is pending. */
  session: NavSession | null | undefined;
  setSession: (session: NavSession | null) => void;
};

const SessionContext = createContext<SessionContextValue>({
  session: null,
  setSession: () => {}
});

export function SessionProvider({
  initialSession,
  children
}: {
  initialSession: NavSession | null;
  children: ReactNode;
}) {
  const [session, setSession] = useState<NavSession | null | undefined>(initialSession);

  return (
    <SessionContext.Provider value={{ session, setSession }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  return useContext(SessionContext);
}
