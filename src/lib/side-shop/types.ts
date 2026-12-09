import type { SideShopApplicationStatus } from "@/lib/side-shop/constants";

export interface ShopApplicationInsert {
  user_id: string;
  status: SideShopApplicationStatus;
  template_id: string;
  cafe24_store_url: string;
  business_name: string;
  ceo_name: string;
  business_registration_number: string;
  mail_order_number: string | null;
  business_address: string;
  contact_phone: string;
  contact_email: string;
  contact_channel: string | null;
  industry: string | null;
  brand_name: string;
  tagline: string;
  about_body: string;
  primary_color: string | null;
  tone: string | null;
  logo_path: string | null;
  hero_image_paths: string[];
  highlights: string[];
  cta_shop_url: string | null;
  cta_inquiry: string | null;
  submitted_at: string;
  updated_at: string;
}
