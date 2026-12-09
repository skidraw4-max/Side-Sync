export const SHOP_ASSETS_BUCKET = "shop-assets";

export const SHOP_ASSET_MAX_BYTES = 5 * 1024 * 1024; // 5MB
export const SHOP_ASSET_ACCEPT = "image/png,image/jpeg,image/webp,image/svg+xml";

export function isAllowedShopImage(file: File): boolean {
  if (file.size > SHOP_ASSET_MAX_BYTES) return false;
  return ["image/png", "image/jpeg", "image/webp", "image/svg+xml"].includes(file.type);
}
