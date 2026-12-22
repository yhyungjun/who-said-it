import type { MetadataRoute } from "next";
import { aiPath, questionPath } from "@/lib/browse";
import { LATEST_WEEK, SITE_URL, getPool } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pool = getPool(LATEST_WEEK);
  const paths = ["", "/q", ...(pool?.models.map((m) => aiPath(m.name)) ?? []), ...(pool?.questions.map((q) => questionPath(q.slug)) ?? [])];
  return paths.map((path) => ({ url: `${SITE_URL}${path}`, lastModified: LATEST_WEEK }));
}
