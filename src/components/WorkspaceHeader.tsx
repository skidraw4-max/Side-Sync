import Link from "next/link";
import { BrandLogoMark } from "@/components/BrandLogo";

interface WorkspaceHeaderProps {
  activeNav?: "dashboard" | "notices" | "tasks";
}

export default function WorkspaceHeader({ activeNav = "notices" }: WorkspaceHeaderProps) {
  const navItems = [
    { id: "dashboard" as const, label: "Dashboard", href: "#" },
    { id: "notices" as const, label: "Notices", href: "/workspace/notices/new" },
    { id: "tasks" as const, label: "Tasks", href: "#" },
  ];

  return (
    <header className="flex items-center justify-between border-b border-[#2E425C] bg-[#1A2B42] px-8 py-4">
      <Link href="/workspace/files" className="flex items-center gap-0.5">
        <BrandLogoMark size={77} />
        <span className="text-xl font-semibold text-[#E2E8F0]">Side-Sync Workspace</span>
      </Link>
      <nav className="flex items-center gap-8">
        {navItems.map((item) => {
          const isActive = activeNav === item.id;
          return (
            <Link
              key={item.id}
              href={item.href}
              className={`text-sm font-medium transition-colors ${
                isActive
                  ? "text-[#356AE6] border-b-2 border-[#356AE6] pb-0.5"
                  : "text-slate-400 hover:text-[#F3F5F8]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
        <div className="h-8 w-8 rounded-full bg-gray-200" />
      </nav>
    </header>
  );
}
