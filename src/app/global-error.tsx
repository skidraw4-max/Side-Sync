"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isChunkLoadError = String(error?.message ?? "").includes("ChunkLoadError");
  return (
    <html lang="ko">
      <body className="antialiased font-sans bg-[#223550] min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-xl bg-[#1A2B42] p-8 shadow-sm border border-[#2E425C] text-center">
          <h1 className="text-xl font-bold text-[#F3F5F8] mb-2">오류가 발생했습니다</h1>
          <p className="text-slate-400 text-sm mb-6">
            클라이언트에서 예기치 않은 오류가 발생했습니다.
          </p>
          <div className="text-left bg-[#223550] rounded-lg p-4 text-xs text-gray-500 mb-6">
            <p className="font-medium text-slate-300 mb-2">확인해보세요:</p>
            {isChunkLoadError ? (
              <ul className="list-disc list-inside space-y-1">
                <li>이 페이지의 스크립트/청크 로딩이 실패했습니다.</li>
                <li>브라우저 캐시를 지우고 새로고침해 주세요.</li>
                <li>불가하면 시크릿 모드로 다시 접속해 보세요.</li>
              </ul>
            ) : (
              <ul className="list-disc list-inside space-y-1">
                <li>Vercel 대시보드에서 환경 변수 설정 (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY)</li>
                <li>Supabase anon key는 JWT 형식(eyJ로 시작)이어야 합니다</li>
                <li>환경 변수 변경 후 재배포가 필요합니다</li>
              </ul>
            )}
          </div>
          <button
            onClick={() => {
              reset();
              // ChunkLoadError 같은 배포/캐시 불일치 케이스에서 manifest/청크를 다시 받아오도록 새로고침
              if (isChunkLoadError) window.location.reload();
            }}
            className="w-full py-2.5 px-4 rounded-lg bg-[#356AE6] text-white font-medium hover:bg-[#2B5AD4] transition-colors"
          >
            다시 시도
          </button>
        </div>
      </body>
    </html>
  );
}
