import type { Metadata } from "next";

/** 팀장·참여자 전용 화면 — 색인 제외, 상위 프로젝트 canonical 상속 해제 */
export const metadata: Metadata = {
  alternates: { canonical: null },
  robots: { index: false, follow: false },
};

export default function ProjectSubLayout({ children }: { children: React.ReactNode }) {
  return children;
}
