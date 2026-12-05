import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface LegalSectionCardProps {
  id: string;
  title: string;
  icon: LucideIcon;
  children: ReactNode;
}

export default function LegalSectionCard({ id, title, icon: Icon, children }: LegalSectionCardProps) {
  return (
    <section id={id} className="scroll-mt-28">
      <div className="mb-6 rounded-2xl border border-[#2E425C]/80 bg-[#1A2B42] p-8 shadow-sm">
        <div className="mb-6 flex items-start gap-3">
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#356AE6]"
            aria-hidden
          >
            <Icon className="h-5 w-5" strokeWidth={2} />
          </span>
          <h2 className="text-xl font-bold leading-snug text-[#356AE6]">{title}</h2>
        </div>
        <div className="prose prose-blue max-w-none prose-headings:font-semibold prose-headings:text-[#F3F5F8] prose-p:text-slate-300 prose-li:text-slate-300 prose-strong:text-[#356AE6] prose-a:text-[#356AE6] prose-a:no-underline hover:prose-a:underline">
          {children}
        </div>
      </div>
    </section>
  );
}
