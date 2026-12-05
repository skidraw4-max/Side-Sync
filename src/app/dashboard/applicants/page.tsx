"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import EmptyState from "@/components/EmptyState";
import { Skeleton } from "@/components/Skeleton";

interface ApplicantProfile {
  full_name: string | null;
  avatar_url: string | null;
  tech_stack: string[];
  email?: string | null;
}

function normalizeProfileEmbed(raw: unknown): ApplicantProfile | null {
  if (raw == null) return null;
  const node = Array.isArray(raw) ? raw[0] : raw;
  if (!node || typeof node !== "object") return null;
  const o = node as Record<string, unknown>;
  const ts = o.tech_stack;
  return {
    full_name: typeof o.full_name === "string" ? o.full_name : null,
    avatar_url: typeof o.avatar_url === "string" ? o.avatar_url : null,
    tech_stack: Array.isArray(ts) ? (ts as string[]) : [],
    email: typeof o.email === "string" ? o.email : null,
  };
}

interface ApplicationWithProfile {
  id: string;
  project_id: string;
  project_title: string;
  applicant_id: string;
  message: string | null;
  role: string | null;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
  applicant: ApplicantProfile | null;
}

export default function ApplicantsDashboardPage() {
  const router = useRouter();
  const [applications, setApplications] = useState<ApplicationWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    setLoading(true);
    setError(null);

    const { data: myProjectsData } = await supabase
      .from("projects")
      .select("id, title")
      .eq("team_leader_id", user.id);
    const myProjects = (myProjectsData ?? []) as Array<{ id: string; title: string }>;

    if (!myProjects.length) {
      setApplications([]);
      setLoading(false);
      return;
    }

    const projectIds = myProjects.map((p) => p.id);
    const projectMap = new Map(myProjects.map((p) => [p.id, p.title]));

    const embeddedSelect = `
      id,
      project_id,
      applicant_id,
      message,
      role,
      status,
      created_at,
      profiles (
        full_name,
        avatar_url,
        email,
        tech_stack
      )
    `;

    let { data: appRowsData, error: appError } = await supabase
      .from("applications")
      .select(embeddedSelect)
      .in("project_id", projectIds)
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (appError) {
      console.warn("[dashboard applicants] embedded select failed, falling back:", appError.message);
      const fb = await supabase
        .from("applications")
        .select("*")
        .in("project_id", projectIds)
        .eq("status", "pending")
        .order("created_at", { ascending: false });
      appRowsData = fb.data;
      appError = fb.error;
    }

    if (appError) {
      setError(appError.message);
      setApplications([]);
      setLoading(false);
      return;
    }

    console.log("Applications data:", appRowsData);

    type AppRow = {
      id: string;
      project_id: string;
      applicant_id: string;
      message: string | null;
      role: string | null;
      status: "pending" | "accepted" | "rejected";
      created_at: string;
      _profilesRaw?: unknown;
    };
    const appRows = (appRowsData ?? []).map((row) => {
      const r = row as Record<string, unknown>;
      return {
        id: String(r.id),
        project_id: String(r.project_id),
        applicant_id: String(r.applicant_id),
        message: (typeof r.message === "string" ? r.message : null) as string | null,
        role: typeof r.role === "string" ? r.role : null,
        status: r.status as AppRow["status"],
        created_at: String(r.created_at),
        _profilesRaw: r.profiles,
      };
    });

    const needsProfileFetch = appRows.some(
      (a) => normalizeProfileEmbed(a._profilesRaw) == null && a.applicant_id
    );
    let profileMap = new Map<string, ApplicantProfile>();
    if (needsProfileFetch) {
      const applicantIds = [...new Set(appRows.map((a) => a.applicant_id))];
      if (applicantIds.length > 0) {
        const { data: profilesData } = await supabase
          .from("profiles")
          .select("id, full_name, avatar_url, email, tech_stack")
          .in("id", applicantIds);
        const profiles = (profilesData ?? []) as Array<{
          id: string;
          full_name: string | null;
          avatar_url: string | null;
          email: string | null;
          tech_stack: string[];
        }>;
        profileMap = new Map(
          profiles.map((p) => [
            p.id,
            {
              full_name: p.full_name,
              avatar_url: p.avatar_url,
              email: p.email,
              tech_stack: Array.isArray(p.tech_stack) ? p.tech_stack : [],
            },
          ])
        );
      }
    }

    setApplications(
      appRows.map((a): ApplicationWithProfile => {
        const fromEmbed = normalizeProfileEmbed(a._profilesRaw);
        const applicant = fromEmbed ?? profileMap.get(a.applicant_id) ?? null;
        const { _profilesRaw: _, ...rest } = a;
        return {
          ...rest,
          status: a.status as "pending" | "accepted" | "rejected",
          project_title: projectMap.get(a.project_id) ?? "Unknown",
          applicant,
        };
      })
    );
    setLoading(false);
  }, [router]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleStatusUpdate = async (
    applicationId: string,
    projectId: string,
    status: "accepted" | "rejected"
  ) => {
    setUpdatingId(applicationId);

    const res = await fetch(
      `/api/projects/${projectId}/applications/${applicationId}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }
    );

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "처리에 실패했습니다.");
      setUpdatingId(null);
      return;
    }

    setApplications((prev) => prev.filter((a) => a.id !== applicationId));
    setUpdatingId(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#0F1A2A]">
      <Header />
      <main className="page-content-scale px-6 py-12 md:px-12 lg:px-24">
        <div className="mx-auto max-w-5xl">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-[#F3F5F8]">
                지원자 관리 대시보드
              </h1>
              <p className="mt-1 text-gray-500">
                내 프로젝트에 지원한 대기 중인 지원자를 한눈에 확인하고 수락/거절할 수 있습니다.
              </p>
            </div>
            <Link
              href="/projects"
              className="rounded-lg border border-[#2E425C] bg-[#1A2B42] px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-[#223550]"
            >
              프로젝트 목록
            </Link>
          </div>

          {error && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex flex-col gap-4 rounded-xl border border-[#2E425C] bg-[#1A2B42] p-6 shadow-sm sm:flex-row sm:items-center sm:gap-6"
                >
                  <Skeleton className="h-12 w-12 shrink-0" rounded="full" />
                  <div className="min-w-0 flex-1 space-y-3">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                  <div className="flex gap-2">
                    <Skeleton className="h-10 w-20" rounded="lg" />
                    <Skeleton className="h-10 w-16" rounded="lg" />
                  </div>
                </div>
              ))}
            </div>
          ) : applications.length === 0 ? (
            <EmptyState
              icon={
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              }
              title="대기 중인 지원자가 없습니다"
              description="내 프로젝트에 지원한 대기 중인 지원자가 없어요. 프로젝트를 홍보하거나 조금 더 기다려보세요."
              actions={[
                { label: "프로젝트 둘러보기", href: "/projects", primary: true },
                { label: "새 프로젝트 만들기", href: "/projects/create", primary: false },
              ]}
            />
          ) : (
            <div className="space-y-4">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="flex flex-col gap-4 rounded-xl border border-[#2E425C] bg-[#1A2B42] p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex flex-1 items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#223550]">
                      {app.applicant?.avatar_url ? (
                        <img
                          src={app.applicant.avatar_url}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-lg font-semibold text-slate-400">
                          {(app.applicant?.full_name ?? "?")[0].toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[#F3F5F8]">
                        {app.applicant?.full_name ?? "Unknown"}
                      </p>
                      {app.applicant?.email ? (
                        <p className="text-xs text-gray-500">{app.applicant.email}</p>
                      ) : null}
                      <p className="text-sm text-gray-500">
                        {app.role ?? "General"} · {app.project_title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-sm text-slate-400">
                        {app.message?.slice(0, 120)}
                        {app.message && app.message.length > 120 ? "…" : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2 sm:flex-col">
                    <button
                      type="button"
                      onClick={() =>
                        handleStatusUpdate(app.id, app.project_id, "accepted")
                      }
                      disabled={updatingId === app.id}
                      className="rounded-lg bg-[#356AE6] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2B5AD4] disabled:opacity-60"
                    >
                      {updatingId === app.id ? "처리 중" : "수락"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleStatusUpdate(app.id, app.project_id, "rejected")
                      }
                      disabled={updatingId === app.id}
                      className="rounded-lg border border-gray-300 bg-[#1A2B42] px-4 py-2.5 text-sm font-semibold text-slate-300 transition-colors hover:bg-[#223550] disabled:opacity-60"
                    >
                      거절
                    </button>
                    <Link
                      href={`/projects/${app.project_id}/manage`}
                      className="text-center text-sm font-medium text-[#356AE6] hover:underline"
                    >
                      상세 관리
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer variant="stitch" />
    </div>
  );
}
