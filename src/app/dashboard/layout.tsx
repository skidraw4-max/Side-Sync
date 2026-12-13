import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "내 프로젝트",
  robots: { index: false, follow: false },
  description:
    "지원·참여·완료한 사이드 프로젝트와 내가 올린 모집, 지원자 현황을 Side-Sync에서 한눈에 관리하세요.",
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
