/** 카페24 몰 반영 체크 */
export interface ShopHandoffChecklist {
  login: boolean;
  main: boolean;
  brand: boolean;
}

export const EMPTY_HANDOFF_CHECKLIST: ShopHandoffChecklist = {
  login: false,
  main: false,
  brand: false,
};

export function parseHandoffChecklist(value: unknown): ShopHandoffChecklist {
  const source = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return {
    login: source.login === true,
    main: source.main === true,
    brand: source.brand === true,
  };
}

export function isHandoffChecklistComplete(checklist: ShopHandoffChecklist): boolean {
  return checklist.login && checklist.main && checklist.brand;
}
