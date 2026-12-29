import Link from "next/link";
import { cn } from "@/lib/cn";
import type { ProjectRecruitmentState } from "@/lib/project-recruitment-state";
import { formatDurationMonths } from "@/lib/project-card-meta";

export interface ExploreProjectCardProps {
  id: string;
  title: string;
  description?: string;
  techStack: string[];
  mannerTemperature: string;
  recruitmentState?: ProjectRecruitmentState;
  recruitmentRoles?: string[];
  durationMonths?: number | null;
  showWorkspaceLink?: boolean;
  /** 실제 등록 이미지가 있을 때만 전달. 없으면 이미지 영역을 그리지 않음 */
  imageUrl?: string | null;
}

const RECRUITMENT_BADGE: Record<
  ProjectRecruitmentState,
  { label: string; className: string }
> = {
  recruiting: {
    label: "모집 중",
    className: "bg-[#16A085]/10 text-[#16A085] ring-1 ring-[#16A085]/25",
  },
  urgent: {
    label: "급구",
    className: "bg-orange-500/15 text-orange-300 ring-1 ring-orange-400/30",
  },
  full: {
    label: "모집완료",
    className: "bg-[#223550] text-slate-400 ring-1 ring-[#2E425C]",
  },
  closed: {
    label: "완료",
    className: "bg-[#16A085]/10 text-[#16A085] ring-1 ring-[#16A085]/25",
  },
};

export default function ExploreProjectCard({
  id,
  title,
  description = "",
  techStack,
  mannerTemperature,
  recruitmentState = "recruiting",
  recruitmentRoles = [],
  durationMonths = null,
  showWorkspaceLink = false,
  imageUrl = null,
}: ExploreProjectCardProps) {
  const badge = RECRUITMENT_BADGE[recruitmentState] ?? RECRUITMENT_BADGE.recruiting;
  const durationLabel = formatDurationMonths(durationMonths);
  const hasImage = typeof imageUrl === "string" && imageUrl.trim().length > 0;

  return (
    <article
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-xl border border-[#2E425C] bg-[#1A2B42] transition-colors",
        "hover:border-[#356AE6]",
        recruitmentState === "full" && "opacity-90"
      )}
    >
      {hasImage ? (
        <Link href={`/projects/${id}`} className="block shrink-0">
          <img
            src={imageUrl}
            alt=""
            className="h-28 w-full object-cover"
          />
        </Link>
      ) : null}

      <div className="flex flex-1 flex-col px-3.5 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center rounded-lg px-2 py-0.5 text-[10px] font-bold",
              badge.className
            )}
          >
            {badge.label}
          </span>
          {durationLabel ? (
            <span className="text-[11px] text-slate-500">{durationLabel}</span>
          ) : null}
        </div>

        <h3 className="mt-2 text-[0.95rem] font-bold leading-snug tracking-tight text-[#F3F5F8]">
          <Link href={`/projects/${id}`} className="hover:text-[#356AE6]">
            {title}
          </Link>
        </h3>

        {description ? (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-400">
            {description}
          </p>
        ) : null}

        <div className="mt-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            모집 직군
          </p>
          {recruitmentRoles.length > 0 ? (
            <div className="mt-1 flex flex-wrap gap-1.5">
              {recruitmentRoles.slice(0, 4).map((role) => (
                <span
                  key={role}
                  className="inline-flex items-center rounded-lg bg-[#223550] px-2 py-0.5 text-[11px] font-medium text-slate-300 ring-1 ring-[#2E425C]"
                >
                  {role}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-1 text-[11px] text-slate-500">등록된 모집 직군 없음</p>
          )}
        </div>

        <div className="mt-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            기술 스택
          </p>
          {techStack.length > 0 ? (
            <div className="mt-1 flex flex-wrap gap-1.5">
              {techStack.slice(0, 5).map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center rounded-lg bg-[#14263D] px-2 py-0.5 text-[10px] font-semibold text-slate-300 ring-1 ring-[#2E425C]"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-1 text-[11px] text-slate-500">등록된 기술 스택 없음</p>
          )}
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>
            협업 온도{" "}
            <span className="font-semibold tabular-nums text-[#F3F5F8]">{mannerTemperature}</span>
          </span>
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-3">
          <Link
            href={`/projects/${id}`}
            className="text-xs font-semibold text-[#356AE6] hover:underline"
          >
            상세 보기
          </Link>
          {showWorkspaceLink ? (
            <Link
              href={`/projects/${id}/workspace`}
              className="text-xs font-semibold text-slate-300 hover:text-[#F3F5F8] hover:underline"
            >
              워크스페이스
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  );
}
