import { SIDE_SHOP_DEFAULT_ADMIN_EMAILS } from "@/lib/side-shop/admin";

export type ShopMailEvent =
  | "submitted"
  | "needs_revision"
  | "rejected"
  | "preview_ready"
  | "published"
  | "handoff_applied"
  | "handoff_confirmed"
  | "revision_requested";

const REPLY_TO = "help@aisleshub.com";

export interface ShopMailInput {
  event: ShopMailEvent;
  brandName: string;
  contactEmail?: string | null;
  note?: string | null;
  previewUrl?: string | null;
  publicUrl?: string | null;
  storeUrl?: string | null;
  applicationId?: string | null;
  replacesPreviousLink?: boolean;
}

export interface ShopMailResult {
  ok: boolean;
  error: string | null;
}

function notifyAddress(): string {
  const fromEnv = process.env.SIDE_SHOP_NOTIFY_EMAIL?.trim();
  if (fromEnv) return fromEnv;
  return SIDE_SHOP_DEFAULT_ADMIN_EMAILS[0];
}

function fromAddress(): string {
  return process.env.SHOP_MAIL_FROM?.trim() || "Side Shop <help@aisleshub.com>";
}

function brandLabel(brandName: string): string {
  const name = brandName.trim();
  return name || "회사 홈";
}

function customerCopy(input: ShopMailInput): { subject: string; text: string } | null {
  const brand = brandLabel(input.brandName);
  const note = input.note?.trim();
  switch (input.event) {
    case "submitted":
      return {
        subject: `[Side Shop] ${brand} 제작 신청을 접수했습니다`,
        text: `${brand} 회사 홈 제작 신청을 접수했습니다.\n검토가 시작되면 이 주소로 안내합니다.`,
      };
    case "needs_revision":
      return {
        subject: `[Side Shop] ${brand} 보완을 요청드립니다`,
        text: `${brand} 신청에 보완이 필요합니다.\n\n${note || "마이페이지에서 요청 내용을 확인해 주세요."}\n\nhttps://shop.sidesync.io/my`,
      };
    case "rejected":
      return {
        subject: `[Side Shop] ${brand} 신청 결과`,
        text: `${brand} 신청은 진행하지 않기로 했습니다.\n\n${note || ""}`.trim(),
      };
    case "preview_ready":
      return {
        subject: `[Side Shop] ${brand} 미리보기가 준비되었습니다`,
        text: [
          `${brand} 회사 홈 미리보기를 확인해 주세요.`,
          input.previewUrl || "https://shop.sidesync.io/my",
          input.replacesPreviousLink
            ? "이 링크가 이전 미리보기 링크를 대체합니다. 공개 페이지는 다시 게시하기 전까지 그대로입니다."
            : "",
        ]
          .filter(Boolean)
          .join("\n"),
      };
    case "published":
      return {
        subject: `[Side Shop] ${brand} 회사 홈이 공개되었습니다`,
        text: `${brand} 회사 홈이 공개되었습니다.\n${input.publicUrl || "https://shop.sidesync.io/my"}`,
      };
    case "handoff_applied":
      return {
        subject: `[Side Shop] ${brand} 카페24 반영을 확인해 주세요`,
        text: [
          `${brand} 디자인을 카페24에 반영했습니다.`,
          input.storeUrl ? `몰: ${input.storeUrl}` : "",
          "마이페이지에서 반영 내용을 확인한 뒤 확인 버튼을 눌러 주세요.",
          "확인 후 디자인 계정 비밀번호는 서버에서 삭제됩니다. 카페24에서도 비밀번호를 변경해 주세요.",
          "https://shop.sidesync.io/my",
        ]
          .filter(Boolean)
          .join("\n"),
      };
    case "revision_requested":
      return {
        subject: `[Side Shop] ${brand} 수정 요청을 접수했습니다`,
        text: `${brand} 게시 후 수정 요청을 접수했습니다.\n\n${note || ""}\n\nhttps://shop.sidesync.io/my`.trim(),
      };
    default:
      return null;
  }
}

function adminFooter(input: ShopMailInput): string {
  const idLine = input.applicationId ? `신청 ID: ${input.applicationId}\n` : "";
  return `${idLine}https://sidesync.io/shop/admin`;
}

function adminCopy(input: ShopMailInput): { subject: string; text: string } | null {
  const brand = brandLabel(input.brandName);
  if (input.event === "submitted") {
    return {
      subject: `[Side Shop] 새 신청 · ${brand}`,
      text: `${brand} 신청이 접수되었습니다.\n연락처: ${input.contactEmail || "없음"}\n${adminFooter(input)}`,
    };
  }
  if (input.event === "handoff_confirmed") {
    return {
      subject: `[Side Shop] ${brand} 고객이 몰 반영을 확인했습니다`,
      text: `${brand} 고객이 카페24 반영을 확인했습니다.\n디자인 계정 비밀번호는 폐기했습니다.\n${adminFooter(input)}`,
    };
  }
  if (input.event === "revision_requested") {
    return {
      subject: `[Side Shop] ${brand} 게시 후 수정 요청`,
      text: `${brand} 게시 후 수정 요청\n\n${input.note?.trim() || ""}\n${adminFooter(input)}`.trim(),
    };
  }
  return null;
}

async function sendOne(to: string, subject: string, text: string): Promise<string | null> {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return "RESEND_API_KEY 없음";

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromAddress(),
      to: [to],
      reply_to: REPLY_TO,
      subject,
      text,
    }),
  });

  if (res.ok) return null;
  const body = await res.text();
  return `메일 실패(${res.status}): ${body.slice(0, 180)}`;
}

/** 발송 결과와 재발송용 내용을 신청 행에 남긴다. 상태 변경은 되돌리지 않는다. */
export async function saveShopMailResult(
  admin: { from: (table: string) => any },
  applicationId: string,
  result: ShopMailResult,
  input: ShopMailInput
): Promise<void> {
  await admin
    .from("shop_applications")
    .update({
      last_mail_error: result.error,
      last_mail_event: input.event,
      last_mail_payload: { ...input, applicationId },
      updated_at: new Date().toISOString(),
    })
    .eq("id", applicationId);
}

/** 메일을 보내고 재발송 기록을 남긴다. */
export async function deliverShopMail(
  admin: { from: (table: string) => any },
  applicationId: string,
  input: ShopMailInput
): Promise<ShopMailResult> {
  const result = await notifyShopEvent({ ...input, applicationId });
  await saveShopMailResult(admin, applicationId, result, { ...input, applicationId });
  return result;
}

/** 상태 메일. 실패해도 예외를 던지지 않는다. */
export async function notifyShopEvent(input: ShopMailInput): Promise<ShopMailResult> {
  const errors: string[] = [];
  const customer = customerCopy(input);
  const admin = adminCopy(input);
  const contact = input.contactEmail?.trim();

  if (customer && contact) {
    const error = await sendOne(contact, customer.subject, customer.text);
    if (error) errors.push(error);
  } else if (customer && !contact && input.event !== "handoff_confirmed") {
    errors.push("고객 연락 이메일 없음");
  }

  if (admin) {
    const error = await sendOne(notifyAddress(), admin.subject, admin.text);
    if (error) errors.push(error);
  }

  if (errors.length === 0) return { ok: true, error: null };
  return { ok: false, error: errors.join(" · ") };
}
