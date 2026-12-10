"use client";

import { useEffect, type ReactNode } from "react";

interface ShopModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}

/** 간단한 축 예시 팝업 */
export function ShopModal({ open, title, onClose, children, wide }: ShopModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label="닫기"
        className="absolute inset-0 bg-black/70"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-xl border border-[#2E425C] bg-[#0F1A2A] sm:rounded-xl ${
          wide ? "sm:max-w-4xl" : "sm:max-w-2xl"
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#2E425C] px-4 py-3">
          <h2 className="text-sm font-bold text-[#F3F5F8]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-2 py-1 text-xs font-semibold text-slate-400 hover:bg-[#1A2B42] hover:text-[#F3F5F8]"
          >
            닫기
          </button>
        </div>
        <div className="overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
