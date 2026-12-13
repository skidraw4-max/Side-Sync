import { revalidatePath, revalidateTag } from "next/cache";

/**
 * 프로젝트 생성·수정·종료 직후 공개 캐시(홈 카드·sitemap·상세)를 즉시 갱신합니다.
 * (60초 ISR을 기다리지 않고 바로 반영)
 */
export function revalidatePublicProjects(projectId?: string): void {
  try {
    revalidateTag("projects", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/sitemap.xml");
    if (projectId) revalidatePath(`/projects/${projectId}`);
  } catch (e) {
    // 캐시 갱신 실패가 요청 자체를 실패시키지 않도록 함 (60초 후 자동 갱신)
    console.warn("[revalidatePublicProjects]", e);
  }
}
