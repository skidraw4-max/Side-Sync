"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

interface ProjectSubNavProps {
  projectId: string;
  isLeader: boolean;
  isMember: boolean;
}

const linkBase =
  "whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors";

export default function ProjectSubNav({ projectId, isLeader, isMember }: ProjectSubNavProps) {
  const pathname = usePathname() ?? "";
  const base = `/projects/${projectId}`;
  const canUseTeamTools = isLeader || isMember;

  const items: { href: string; label: string; match: (p: string) => boolean }[] = [
    {
      href: base,
      label: "개요",
      match: (p) => p === base || p === `${base}/`,
    },
  ];

  if (isLeader) {
    items.push(
      {
        href: `${base}/manage`,
        label: "팀 관리",
        match: (p) => p.startsWith(`${base}/manage`),
      },
      {
        href: `${base}/edit`,
        label: "프로젝트 수정",
        match: (p) => p.startsWith(`${base}/edit`),
      }
    );
  }

  if (canUseTeamTools) {
    items.push(
      {
        href: `${base}/workspace/tasks`,
        label: "워크스페이스",
        match: (p) => p.includes(`${base}/workspace`),
      },
      {
        href: `${base}/evaluate`,
        label: "상호 평가",
        match: (p) => p.startsWith(`${base}/evaluate`),
      }
    );
  }

  return (
    <nav
      aria-label="프로젝트 메뉴"
      className="flex flex-wrap items-center gap-1 border-b border-[#2E425C] bg-[#1A2B42] px-4 py-2 md:px-8 lg:px-12"
    >
      {items.map((item) => {
        const active = item.match(pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={clsx(
              linkBase,
              active ? "bg-[#223550] text-[#356AE6]" : "text-slate-400 hover:bg-[#223550] hover:text-[#F3F5F8]"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
