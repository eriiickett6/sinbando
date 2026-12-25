import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/rectificar", "/admin", "/cuenta", "/auth/", "/ir/", "/foro/nuevo"] }],
    sitemap: [`${SITE.url}/sitemap.xml`, `${SITE.url}/noticias-sitemap.xml`],
  };
}
