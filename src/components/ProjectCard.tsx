import Link from "next/link";
import { cn } from "@/lib/cn";
import type { ProjectRecruitmentState } from "@/lib/project-recruitment-state";

/** 프로젝트 카드 Props — DB에 있는 필드만 표시 */
export interface ProjectCardProps {
  title: string;
  techStack: string[];
  mannerTemperature: string;
  id?: string;
  description?: string;
  gradient?: string;
  showWorkspaceLink?: boolean;
  recruitmentState?: ProjectRecruitmentState;
  completedPostAction?: "evaluate" | "certificate" | null;
  /** recruitment_status.role */
  recruitmentRoles?: string[];
  /** projects.duration_months */
  durationMonths?: number | null;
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

function cardShellClasses(recruitmentState: ProjectRecruitmentState) {
  return cn(
    "flex h-full flex-col overflow-hidden rounded-xl border border-[#2E425C] bg-[#1A2B42] transition duration-200",
    "hover:border-[#356AE6]/35 hover:shadow-[0_6px_20px_rgba(20,38,61,0.06)]",
    recruitmentState === "full" && "opacity-85",
    recruitmentState === "closed" && "border-[#2E425C]"
  );
}

export default function ProjectCard({
  title,
  techStack,
  mannerTemperature,
  id,
  description = "",
  gradient = "from-[#223550] via-[#1A2B42] to-[#356AE6]/25",
  showWorkspaceLink = false,
  recruitmentState = "recruiting",
  completedPostAction = null,
  recruitmentRoles = [],
  durationMonths = null,
}: ProjectCardProps) {
  const badge = RECRUITMENT_BADGE[recruitmentState] ?? RECRUITMENT_BADGE.recruiting;
  const durationLabel =
    typeof durationMonths === "number" && durationMonths > 0
      ? `예상 ${Math.round(durationMonths)}개월`
      : null;
  const roles = recruitmentRoles.length > 0 ? recruitmentRoles : [];

  const metaRow = (
    <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500">
      <span
        className={cn(
          "inline-flex items-center rounded-lg px-2 py-0.5 text-[10px] font-bold",
          badge.className
        )}
      >
        {badge.label}
      </span>
      {roles.length > 0 ? (
        <span className="truncate font-medium text-slate-400">{roles.slice(0, 3).join(" · ")}</span>
      ) : null}
      {durationLabel ? (
        <>
          <span className="text-slate-300" aria-hidden>
            ·
          </span>
          <span>{durationLabel}</span>
        </>
      ) : null}
      <span className="text-slate-300" aria-hidden>
        ·
      </span>
      <span className="tabular-nums">협업 {mannerTemperature}</span>
    </div>
  );

  const titleBlock = (
    <>
      <h3 className="text-base font-bold leading-snug tracking-tight text-[#F3F5F8] sm:text-[1.05rem]">
        {title}
      </h3>
      {description ? (
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-400">{description}</p>
      ) : null}
      {metaRow}
    </>
  );

  const techFooter = (
    <div className="mt-auto border-t border-[#2E425C]/80 px-4 py-3 sm:px-5">
      {techStack.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {techStack.slice(0, 5).map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center rounded-lg bg-[#223550] px-2 py-0.5 text-[10px] font-semibold text-slate-300 ring-1 ring-[#2E425C]"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-[11px] text-slate-400">등록된 기술 스택 없음</p>
      )}
    </div>
  );

  const heroVisual = (
    <div
      className={cn(
        "relative h-24 shrink-0 overflow-hidden bg-gradient-to-br sm:h-28",
        gradient
      )}
    >
      <div className="absolute inset-0 bg-[#14263D]/10" aria-hidden />
      <span className="absolute bottom-3 left-4 text-2xl font-bold text-white/70" aria-hidden>
        {title.slice(0, 1)}
      </span>
    </div>
  );

  const shell = cardShellClasses(recruitmentState);
  const bodyPadding = "px-4 pb-2 pt-4 sm:px-5";

  if (id && showWorkspaceLink) {
    return (
      <article className={cn(shell, "h-full")}>
        {heroVisual}
        <div className={bodyPadding}>{titleBlock}</div>
        {techFooter}
        <div className="space-y-2 border-t border-[#2E425C]/80 px-4 py-3 sm:px-5">
          <Link
            href={`/projects/${id}`}
            className="block w-full rounded-xl border border-[#2E425C] bg-[#1A2B42] py-2 text-center text-xs font-semibold text-[#F3F5F8] hover:bg-[#223550] sm:text-sm"
            onClick={(e) => e.stopPropagation()}
          >
            상세 보기
          </Link>
          <Link
            href={`/projects/${id}/workspace`}
            className="block w-full rounded-xl bg-[#356AE6] py-2 text-center text-xs font-bold text-white hover:bg-[#2B5AD4] sm:text-sm"
            onClick={(e) => e.stopPropagation()}
          >
            워크스페이스 이동
          </Link>
          {completedPostAction === "evaluate" ? (
            <Link
              href={`/projects/${id}/evaluate`}
              className="block w-full rounded-xl border border-[#16A085] bg-[#16A085]/10 py-2 text-center text-xs font-bold text-[#16A085] hover:bg-[#16A085]/15 sm:text-sm"
              onClick={(e) => e.stopPropagation()}
            >
              평가하기
            </Link>
          ) : null}
          {completedPostAction === "certificate" ? (
            <Link
              href={`/certificates/${id}`}
              className="block w-full rounded-xl bg-[#16A085] py-2 text-center text-xs font-bold text-white hover:bg-[#138d75] sm:text-sm"
              onClick={(e) => e.stopPropagation()}
            >
              증명서 발급
            </Link>
          ) : null}
        </div>
      </article>
    );
  }

  const content = (
    <>
      {heroVisual}
      <div className={bodyPadding}>{titleBlock}</div>
      {techFooter}
      <div className="border-t border-[#2E425C]/80 px-4 py-3 sm:px-5">
        <span className="flex w-full items-center justify-center rounded-xl border border-[#2E425C] py-2 text-center text-xs font-semibold text-[#F3F5F8] transition group-hover:border-[#356AE6]/40 group-hover:text-[#356AE6] sm:text-sm">
          상세 보기
        </span>
      </div>
    </>
  );

  const linkClass = cn("group block h-full", shell);

  if (id) {
    return (
      <Link href={`/projects/${id}`} className={linkClass}>
        {content}
      </Link>
    );
  }

  return <article className={linkClass}>{content}</article>;
}

export type { ProjectRecruitmentState } from "@/lib/project-recruitment-state";
