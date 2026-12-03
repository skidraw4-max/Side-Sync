import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "시프트 공고 올리기",
  description:
    "날짜·장소·시급과 모집 인원을 정해 Side-Sync에서 단기 시프트 공고를 올리세요.",
};

export default function CreateProjectLayout({ children }: { children: React.ReactNode }) {
  return children;
}
