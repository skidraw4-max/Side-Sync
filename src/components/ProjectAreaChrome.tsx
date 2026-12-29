"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Breadcrumb from "@/components/Navigation/Breadcrumb";
import ProjectSubNav from "@/components/Navigation/ProjectSubNav";
import { createClient } from "@/lib/supabase/client";
import { getDemoProjectById } from "@/lib/demo-projects";
import { APPLICATION_STATUS } from "@/lib/application-status";

interface ProjectAreaChromeProps {
  projectId: string;
  initialProjectTitle: string;
  children: React.ReactNode;
}

export default function ProjectAreaChrome({
  projectId,
  initialProjectTitle,
  children,
}: ProjectAreaChromeProps) {
  const pathname = usePathname() ?? "";
  const [projectTitle, setProjectTitle] = useState(initialProjectTitle);
  const [isLeader, setIsLeader] = useState(false);
  const [isMember, setIsMember] = useState(false);

  useEffect(() => {
    setProjectTitle(initialProjectTitle);
  }, [initialProjectTitle]);

  useEffect(() => {
    if (initialProjectTitle.trim()) return;

    let cancelled = false;
    (async () => {
      const demo = getDemoProjectById(projectId);
      if (demo?.title) {
        if (!cancelled) setProjectTitle(demo.title);
        return;
      }
      const supabase = createClient();
      const { data } = await supabase.from("projects").select("title").eq("id", projectId).maybeSingle();
      const t = (data as { title?: string } | null)?.title;
      if (!cancelled && t) setProjectTitle(t);
    })();

    return () => {
      cancelled = true;
    };
  }, [projectId, initialProjectTitle]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const demo = getDemoProjectById(projectId);
      if (demo) {
        if (!cancelled) {
          setIsLeader(false);
          setIsMember(false);
        }
        return;
      }
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        if (!cancelled) {
          setIsLeader(false);
          setIsMember(false);
        }
        return;
      }
      const { data: project } = await supabase
        .from("projects")
        .select("team_leader_id")
        .eq("id", projectId)
        .maybeSingle();
      const leader = (project as { team_leader_id?: string | null } | null)?.team_leader_id === user.id;
      if (leader) {
        if (!cancelled) {
          setIsLeader(true);
          setIsMember(true);
        }
        return;
      }
      const { data: app } = await supabase
        .from("applications")
        .select("status")
        .eq("project_id", projectId)
        .eq("applicant_id", user.id)
        .maybeSingle();
      const accepted = (app as { status?: string } | null)?.status === APPLICATION_STATUS.ACCEPTED;
      if (!cancelled) {
        setIsLeader(false);
        setIsMember(accepted);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [projectId]);

  const isWorkspace = pathname.includes("/workspace");

  return (
    <div className="project-area-chrome">
      <div className="page-content-scale">
        <div className="sticky top-14 z-40 border-b border-[#2E425C] bg-[#223550]/95 px-4 py-2.5 backdrop-blur-sm md:px-8 lg:px-12">
          <Breadcrumb projectId={projectId} projectTitle={projectTitle} />
        </div>
        {!isWorkspace ? (
          <ProjectSubNav projectId={projectId} isLeader={isLeader} isMember={isMember} />
        ) : null}
      </div>
      {children}
    </div>
  );
}
