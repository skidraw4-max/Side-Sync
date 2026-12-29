"use client";

import { useEffect, useState } from "react";

interface ProjectStats {
  recruiting: number;
  inProgress: number;
  completed: number;
}

export default function AboutStatsStrip() {
  const [stats, setStats] = useState<ProjectStats | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/stats/projects")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ProjectStats | null) => {
        if (!cancelled && data) setStats(data);
      })
      .catch(() => {
        if (!cancelled) setStats(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!stats) return null;

  const items = [
    { value: stats.recruiting, label: "모집 중" },
    { value: stats.inProgress, label: "진행 중" },
    { value: stats.completed, label: "완료" },
  ];

  return (
    <section
      className="border-b border-[#2E425C] bg-[#1A2B42] px-6 py-14 md:px-10 md:py-16 lg:px-16 xl:px-24"
      aria-label="프로젝트 현황"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-8 md:gap-12">
        {items.map((item) => (
          <div key={item.label} className="text-center sm:text-left">
            <p className="text-xl font-bold tracking-tight text-[#F3F5F8] md:text-2xl lg:text-[1.65rem]">
              {item.value}
            </p>
            <p className="mt-2 text-sm text-gray-500">{item.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
