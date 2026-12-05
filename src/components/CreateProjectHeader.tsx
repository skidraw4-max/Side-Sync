import { BrandLogoWordmark } from "@/components/BrandLogo";

export default function CreateProjectHeader() {
  return (
    <header className="flex items-center justify-between border-b border-[#2E425C] bg-[#1A2B42] px-6 py-4 md:px-12 lg:px-24">
      <BrandLogoWordmark
        size={77}
        textClassName="text-xl font-semibold text-[#E2E8F0]"
      />

      <nav className="flex shrink-0 items-center gap-4">
        <button
          type="button"
          className="rounded-lg p-2 text-gray-500 hover:bg-[#223550] hover:text-slate-300 transition-colors"
          aria-label="알림"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
        </button>
        <button
          type="button"
          className="rounded-full bg-gray-200 h-9 w-9 hover:bg-gray-300 transition-colors"
          aria-label="프로필"
        />
        <button
          type="button"
          className="rounded-lg p-2 text-gray-500 hover:bg-[#223550] hover:text-slate-300 transition-colors"
          aria-label="도움말"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
            <path d="M12 17h.01" />
          </svg>
        </button>
      </nav>
    </header>
  );
}
