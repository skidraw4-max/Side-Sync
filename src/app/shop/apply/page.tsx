import type { Metadata } from "next";
import Link from "next/link";
import { ShopApplyForm } from "@/components/shop/ShopApplyForm";

export const metadata: Metadata = {
  title: "제작 신청",
  alternates: { canonical: "/apply" },
  description: "색·폰트·UI 조합과 회사 정보로 Side Shop 회사 홈 제작을 신청합니다.",
};

interface PageProps {
  searchParams: Promise<{
    edit?: string;
    color?: string;
    font?: string;
    ui?: string;
    template?: string;
  }>;
}

/** 제작 신청 폼 */
export default async function ShopApplyPage({ searchParams }: PageProps) {
  const { edit, color, font, ui, template } = await searchParams;

  // 구 template 쿼리 → ui 축으로 매핑
  let initialUi = ui ?? null;
  if (!initialUi && template === "brand-story") initialUi = "brand";
  if (!initialUi && template === "b2b-intro") initialUi = "b2b";
  if (!initialUi && template === "minimal-store") initialUi = "minimal";

  return (
    <div className="px-4 py-10 md:px-6 lg:px-8">
      <div className="mx-auto max-w-[800px]">
        <p className="text-xs font-bold tracking-wide text-[#356AE6]">STEP 2</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#F3F5F8]">
          {edit ? "신청 수정·재접수" : "제작 신청"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          색상·폰트·UI를 고르고 회사 정보를 입력해 주세요. 접수 후 운영 검토로 넘어갑니다.
        </p>
        <p className="mt-3 text-sm">
          <Link
            href="/shop/templates"
            className="font-semibold text-[#356AE6] hover:text-[#2B5AD4]"
          >
            템플릿 조합 미리보기
          </Link>
          {" · "}
          <Link href="/shop/cafe24" className="font-semibold text-[#356AE6] hover:text-[#2B5AD4]">
            카페24 가이드
          </Link>
          {" · "}
          <Link href="/shop/my" className="font-semibold text-[#356AE6] hover:text-[#2B5AD4]">
            내 신청
          </Link>
        </p>

        <div className="mt-8">
          <ShopApplyForm
            editId={edit ?? null}
            initialColor={color ?? null}
            initialFont={font ?? null}
            initialUi={initialUi}
          />
        </div>
      </div>
    </div>
  );
}
