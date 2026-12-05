"use client";

import Link from "next/link";
import { WORKSPACE } from "@/lib/constants/contents";
import type { KanbanColumnWikiItem } from "@/types/kanban";

export interface KanbanWikiListProps {
  projectId: string;
  /** 해당 칸반 컬럼(단계)에 속한 위키만 전달 */
  items: KanbanColumnWikiItem[];
}

/**
 * 칸반 컬럼 하단: 단계별 연결 위키 링크 목록
 */
export default function KanbanWikiList({ projectId, items }: KanbanWikiListProps) {
  if (items.length === 0) return null;

  return (
    <div className="mt-3 rounded-xl border border-[#2E425C] bg-[#223550]/90 px-3 py-3">
      <p className="mb-2 text-xs font-semibold text-slate-400">{WORKSPACE.kanbanWikiListHeading}</p>
      <ul className="list-disc space-y-1.5 pl-5 text-sm text-[#E2E8F0] marker:text-[#356AE6]">
        {items.map((w) => (
          <li key={w.id} className="leading-snug">
            <Link
              href={`/projects/${projectId}/workspace/wiki/${w.id}`}
              className="rounded-sm text-[#E2E8F0] outline-none transition-colors hover:text-[#356AE6] hover:underline focus-visible:ring-2 focus-visible:ring-[#356AE6] focus-visible:ring-offset-2"
            >
              {w.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
