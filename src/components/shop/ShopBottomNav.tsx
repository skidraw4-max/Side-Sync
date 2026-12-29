"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { label: "홈", href: "/shop" },
  { label: "템플릿", href: "/shop/templates" },
  { label: "신청", href: "/shop/apply" },
  { label: "내 신청", href: "/shop/my" },
] as const;

function isActive(pathname: string, href: string): boolean {
  const normalized = pathname.startsWith("/shop") ? pathname : `/shop${pathname === "/" ? "" : pathname}`;
  if (href === "/shop") return normalized === "/shop" || normalized === "/shop/";
  return normalized === href || normalized.startsWith(`${href}/`);
}

export default function ShopBottomNav() {
  const pathname = usePathname() ?? "";

  return (
    <nav
      aria-label="Side Shop 메뉴"
      className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t border-[#2E425C] bg-[#1A2B42] px-2 pb-safe md:hidden"
    >
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex min-w-[64px] flex-col items-center justify-center py-2 text-xs font-semibold ${
              active ? "text-[#356AE6]" : "text-slate-400"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
