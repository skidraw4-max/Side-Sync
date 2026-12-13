import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { isShopHost, SIDE_SHOP_ORIGIN } from "@/lib/side-shop/constants";
import { getPublicProjects } from "@/lib/server/public-projects";

const BASE = "https://sidesync.io";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const host = (await headers()).get("host") ?? "";

  if (isShopHost(host)) {
    return [
      { url: `${SIDE_SHOP_ORIGIN}/`, changeFrequency: "weekly", priority: 1 },
      { url: `${SIDE_SHOP_ORIGIN}/templates`, changeFrequency: "weekly", priority: 0.8 },
      { url: `${SIDE_SHOP_ORIGIN}/cafe24`, changeFrequency: "monthly", priority: 0.6 },
      { url: `${SIDE_SHOP_ORIGIN}/apply`, changeFrequency: "monthly", priority: 0.7 },
    ];
  }

  const projects = await getPublicProjects(500);

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/explore`, changeFrequency: "daily", priority: 0.95 },
    { url: `${BASE}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/announcements`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${BASE}/terms`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/privacy`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const projectPages: MetadataRoute.Sitemap = projects.map((p) => ({
    url: `${BASE}/projects/${p.id}`,
    lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticPages, ...projectPages];
}
