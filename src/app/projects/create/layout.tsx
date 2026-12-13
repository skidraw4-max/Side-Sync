import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "프로젝트 등록",
  robots: { index: false, follow: true },
  description:
    "사이드 프로젝트 제목·소개·필요 역할을 정해 Side-Sync에서 함께할 사람을 모집하세요.",
};

export default function CreateProjectLayout({ children }: { children: React.ReactNode }) {
  return children;
}
