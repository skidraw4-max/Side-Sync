import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "내 근무",
  description:
    "지원·확정·완료된 시프트와 내가 올린 공고, 지원자 현황을 Side-Sync에서 한눈에 관리하세요.",
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
