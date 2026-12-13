"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";

/**
 * undefined = 아직 모름(클라이언트에서 확인 중), null = 비로그인, Session = 로그인.
 * 루트 레이아웃은 정적 캐시를 위해 세션을 읽지 않으므로 기본값은 undefined 입니다.
 */
const AuthSessionContext = createContext<Session | null | undefined>(undefined);

export function AuthSessionProvider({
  children,
  initialSession,
}: {
  children: ReactNode;
  initialSession?: Session | null;
}) {
  return (
    <AuthSessionContext.Provider value={initialSession}>{children}</AuthSessionContext.Provider>
  );
}

export function useServerHydratedSession(): Session | null | undefined {
  return useContext(AuthSessionContext);
}
