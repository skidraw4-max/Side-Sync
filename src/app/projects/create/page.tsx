"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import type { Database, RecruitmentStatusRow } from "@/types/database";
import {
  RECRUITMENT_ROLE_PRESETS,
  createRecruitmentEntry,
  entriesToRecruitmentStatusRows,
  recruitmentEntriesValidationMessage,
  type RecruitmentEntry,
} from "@/lib/project-recruitment-form";

const STATUS_OPTIONS: { value: RecruitmentStatusRow["status"]; label: string }[] = [
  { value: "recruiting", label: "모집중" },
  { value: "urgent", label: "급구" },
];

export default function CreateProjectPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [goal, setGoal] = useState("");
  const [techStack, setTechStack] = useState<string[]>(["React", "TypeScript", "TailwindCSS"]);
  const [techInput, setTechInput] = useState("");
  const [recruitments, setRecruitments] = useState<RecruitmentEntry[]>([
    createRecruitmentEntry({ role: "기획자 (Planner)", count: 1 }),
    createRecruitmentEntry({ role: "개발자 (Developer)", count: 2, status: "urgent" }),
    createRecruitmentEntry({ role: "디자이너 (Designer)", count: 1 }),
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const addTech = () => {
    const t = techInput.trim();
    if (t && !techStack.includes(t)) {
      setTechStack((prev) => [...prev, t]);
      setTechInput("");
    }
  };

  const removeTech = (tech: string) => {
    setTechStack((prev) => prev.filter((x) => x !== tech));
  };

  const addRecruitment = useCallback(() => {
    setRecruitments((prev) => [...prev, createRecruitmentEntry()]);
  }, []);

  const removeRecruitment = useCallback((id: string) => {
    setRecruitments((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const updateRecruitment = useCallback(
    (id: string, field: keyof RecruitmentEntry, value: string | number) => {
      setRecruitments((prev) =>
        prev.map((r) => (r.id === id ? { ...r, [field]: value } : r))
      );
    },
    []
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("프로젝트 제목을 입력해주세요.");
      return;
    }
    if (title.trim().length < 3) {
      toast.error("프로젝트 제목은 3자 이상 입력해주세요.");
      return;
    }

    const recruitErr = recruitmentEntriesValidationMessage(recruitments);
    if (recruitErr) {
      toast.error(recruitErr);
      return;
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supabaseUrl || supabaseUrl.includes("placeholder")) {
      toast.error("Supabase 환경 변수가 설정되지 않았습니다. Vercel 설정을 확인해주세요.");
      return;
    }

    setIsLoading(true);
    const abortController = new AbortController();
    const timeoutId = window.setTimeout(() => abortController.abort(), 45_000);

    try {
      const recruitmentStatus: RecruitmentStatusRow[] = entriesToRecruitmentStatusRows(recruitments);

      const payload: Pick<
        Database["public"]["Tables"]["projects"]["Insert"],
        "title" | "description" | "goal" | "tech_stack" | "recruitment_status"
      > = {
        title: title.trim(),
        description: description.trim() || null,
        goal: goal.trim() || null,
        tech_stack: techStack,
        recruitment_status: recruitmentStatus,
      };

      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        signal: abortController.signal,
        body: JSON.stringify(payload),
      });

      const json = (await res.json().catch(() => ({}))) as { id?: string; error?: string };

      if (!res.ok) {
        const msg = json.error ?? `요청 실패 (${res.status})`;
        toast.error(msg);
        if (res.status === 401) {
          router.push("/login");
        }
        return;
      }

      if (json.id) {
        toast.success("프로젝트가 등록되었습니다!");
        void queryClient.invalidateQueries({ queryKey: ["projects", "mine"] });
        router.push(`/projects/${json.id}`);
        router.refresh();
      } else {
        toast.error("저장은 되었으나 결과를 확인할 수 없습니다. 내 프로젝트 목록을 확인해 주세요.");
        router.push("/projects");
        router.refresh();
      }
    } catch (err) {
      console.error("[create project]", err);
      if (err instanceof Error && err.name === "AbortError") {
        toast.error("요청 시간이 초과되었습니다. 네트워크와 Supabase 설정을 확인해 주세요.");
      } else {
        const msg = err instanceof Error ? err.message : "저장 중 오류가 발생했습니다.";
        toast.error(msg);
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <Header />

      <main className="page-content-scale px-6 pb-16 pt-8 md:px-12 lg:px-24">
        <div className="mx-auto max-w-2xl">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-[#F3F5F8]">프로젝트 등록</h1>
            <p className="mt-1 text-gray-500">
              사이드 프로젝트 소개와 필요한 역할을 정해 함께할 사람을 모집하세요.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="rounded-2xl border border-[#2E425C] bg-[#1A2B42] p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-[#F3F5F8]">프로젝트 정보</h2>
              <div className="mt-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300">프로젝트 제목</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="예: 솔로프리너 커뮤니티 앱"
                    className="mt-1.5 w-full rounded-lg border border-[#2E425C] px-4 py-2.5 text-[#F3F5F8] placeholder:text-gray-400 focus:border-[#356AE6] focus:outline-none focus:ring-1 focus:ring-[#356AE6]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300">한 줄 소개</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="프로젝트 목표와 현재 상황을 한 줄로 적어 주세요"
                    rows={2}
                    className="mt-1.5 w-full resize-none rounded-lg border border-[#2E425C] px-4 py-2.5 text-[#F3F5F8] placeholder:text-gray-400 focus:border-[#356AE6] focus:outline-none focus:ring-1 focus:ring-[#356AE6]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300">상세 설명·목표</label>
                  <textarea
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder="배경, 기대 역할, 진행 방식, 일정 등을 적어 주세요."
                    rows={5}
                    className="mt-1.5 w-full resize-y rounded-lg border border-[#2E425C] px-4 py-2.5 text-[#F3F5F8] placeholder:text-gray-400 focus:border-[#356AE6] focus:outline-none focus:ring-1 focus:ring-[#356AE6]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300">기술 스택·태그</label>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {techStack.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-1 rounded-full bg-[#356AE6]/10 px-3 py-1 text-sm font-medium text-[#356AE6]"
                      >
                        {tech}
                        <button
                          type="button"
                          onClick={() => removeTech(tech)}
                          className="rounded p-0.5 hover:bg-[#356AE6]/20"
                          aria-label={`${tech} 제거`}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 6 6 18" /><path d="m6 6 12 12" />
                          </svg>
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      value={techInput}
                      onChange={(e) => setTechInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTech())}
                      placeholder="Figma, Node.js 등 추가"
                      className="flex-1 rounded-lg border border-[#2E425C] px-4 py-2.5 text-sm focus:border-[#356AE6] focus:outline-none focus:ring-1 focus:ring-[#356AE6]"
                    />
                    <button
                      type="button"
                      onClick={addTech}
                      className="rounded-lg border border-[#2E425C] px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-[#223550]"
                    >
                      추가
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 직군별 모집 설정 */}
            <div className="rounded-2xl border border-[#2E425C] bg-[#1A2B42] p-6 shadow-sm">
              <div className="mb-6 flex items-center gap-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#356AE6"
                  strokeWidth="2"
                  className="shrink-0"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <line x1="19" y1="8" x2="19" y2="14" />
                  <line x1="22" y1="11" x2="16" y2="11" />
                </svg>
                <h2 className="text-lg font-semibold text-[#F3F5F8]">역할별 인력 모집</h2>
              </div>

              <div className="space-y-4">
                <datalist id="recruitment-role-suggestions">
                  {RECRUITMENT_ROLE_PRESETS.map((opt) => (
                    <option key={opt.value} value={opt.label} />
                  ))}
                </datalist>
                <div className="grid grid-cols-[1fr_80px_100px_40px] gap-4 text-sm font-medium text-gray-500 md:grid-cols-[1fr_100px_120px_48px]">
                  <span>모집 분야</span>
                  <span>모집 인원</span>
                  <span>모집 상태</span>
                  <span />
                </div>

                {recruitments.map((r) => (
                  <div
                    key={r.id}
                    className="grid grid-cols-[1fr_80px_100px_40px] items-center gap-4 md:grid-cols-[1fr_100px_120px_48px]"
                  >
                    <input
                      type="text"
                      list="recruitment-role-suggestions"
                      value={r.role}
                      onChange={(e) => updateRecruitment(r.id, "role", e.target.value)}
                      placeholder="직군명 입력 (예: 마케터, PM)"
                      autoComplete="off"
                      className="min-w-0 rounded-lg border border-[#2E425C] bg-[#1A2B42] px-3 py-2 text-sm text-[#F3F5F8] placeholder:text-gray-400 focus:border-[#356AE6] focus:outline-none focus:ring-1 focus:ring-[#356AE6]"
                    />
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min={1}
                        value={r.count}
                        onChange={(e) =>
                          updateRecruitment(r.id, "count", Math.max(1, parseInt(e.target.value, 10) || 1))
                        }
                        className="w-full rounded-lg border border-[#2E425C] bg-[#1A2B42] px-3 py-2 text-sm text-[#F3F5F8] focus:border-[#356AE6] focus:outline-none focus:ring-1 focus:ring-[#356AE6]"
                      />
                      <span className="text-sm text-gray-500">명</span>
                    </div>
                    <select
                      value={r.status}
                      onChange={(e) => {
                        const v = e.target.value;
                        updateRecruitment(
                          r.id,
                          "status",
                          v === "urgent" ? "urgent" : "recruiting"
                        );
                      }}
                      className="rounded-lg border border-[#2E425C] bg-[#1A2B42] px-3 py-2 text-sm text-[#F3F5F8] focus:border-[#356AE6] focus:outline-none focus:ring-1 focus:ring-[#356AE6]"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => removeRecruitment(r.id)}
                      className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                      aria-label="삭제"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M3 6h18" />
                        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                        <line x1="10" y1="11" x2="10" y2="17" />
                        <line x1="14" y1="11" x2="14" y2="17" />
                      </svg>
                    </button>
                  </div>
                ))}

                <div className="flex justify-center pt-4">
                  <button
                    type="button"
                    onClick={addRecruitment}
                    className="flex items-center gap-2 rounded-lg border-2 border-dashed border-gray-300 bg-[#1A2B42] px-4 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:border-[#356AE6] hover:bg-blue-50 hover:text-[#356AE6]"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M5 12h14" />
                      <path d="M12 5v14" />
                    </svg>
                    분야 추가
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Link
                href="/projects"
                className="rounded-lg border border-[#2E425C] px-5 py-2.5 text-sm font-medium text-slate-300 hover:bg-[#223550]"
              >
                취소
              </Link>
              <button
                type="submit"
                disabled={isLoading}
                className="rounded-lg bg-[#356AE6] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#2B5AD4] disabled:opacity-70"
              >
                {isLoading ? "등록 중..." : "프로젝트 등록"}
              </button>
            </div>
          </form>
        </div>
      </main>

      <Footer variant="compact" />
    </div>
  );
}
