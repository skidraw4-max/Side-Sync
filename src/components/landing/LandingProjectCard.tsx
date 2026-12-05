import Link from "next/link";
import type { ProjectRecruitmentState } from "@/lib/project-recruitment-state";

export interface LandingProjectCardProps {
  id: string;
  title: string;
  techStack: string[];
  recruitmentState?: ProjectRecruitmentState;
  recruitmentRoles?: string[];
  durationMonths?: number | null;
}

const STATUS_LABEL: Record<ProjectRecruitmentState, { label: string; className: string }> = {
  recruiting: {
    label: "모집 중",
    className: "bg-[#16A085]/12 text-[#16A085]",
  },
  urgent: {
    label: "급구",
    className: "bg-orange-500/15 text-orange-300",
  },
  full: {
    label: "모집완료",
    className: "bg-[#223550] text-slate-400",
  },
  closed: {
    label: "완료",
    className: "bg-[#223550] text-slate-400",
  },
};

/** 랜딩 Discovery용 컴팩트 카드 — 와이어프레임 레이아웃 */
export default function LandingProjectCard({
  id,
  title,
  techStack,
  recruitmentState = "recruiting",
  recruitmentRoles = [],
  durationMonths = null,
}: LandingProjectCardProps) {
  const status = STATUS_LABEL[recruitmentState] ?? STATUS_LABEL.recruiting;
  const rolesLine =
    recruitmentRoles.length > 0
      ? `${recruitmentRoles.slice(0, 3).join(" · ")} 모집`
      : null;
  const metaParts = [
    techStack.length > 0 ? techStack.slice(0, 4).join(" · ") : null,
    typeof durationMonths === "number" && durationMonths > 0
      ? `예상 ${Math.round(durationMonths)}개월`
      : null,
  ].filter(Boolean);

  return (
    <Link
      href={`/projects/${id}`}
      className="flex h-full flex-col rounded-xl border border-[#2E425C] bg-[#1A2B42] p-4 transition hover:border-[#356AE6]/35 hover:shadow-[0_6px_18px_rgba(20,38,61,0.06)] sm:p-5"
    >
      <span
        className={`inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${status.className}`}
      >
        {status.label}
      </span>
      <h3 className="mt-2.5 text-base font-bold tracking-tight text-[#F3F5F8] sm:text-lg">
        {title}
      </h3>
      {rolesLine ? (
        <p className="mt-1 text-sm text-slate-400">{rolesLine}</p>
      ) : (
        <p className="mt-1 text-sm text-slate-500">모집 역할 정보 없음</p>
      )}
      <div className="mt-3 border-t border-[#2E425C]/80 pt-2.5">
        <p className="text-xs text-slate-400">
          {metaParts.length > 0 ? metaParts.join(" · ") : "등록된 기술 스택 없음"}
        </p>
      </div>
    </Link>
  );
}
