import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { getStorefrontUrl, isAdminHostname, normalizeHostname } from "@/lib/admin/domain";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const hdrs = await headers();
  const host = normalizeHostname(hdrs.get("x-forwarded-host") ?? hdrs.get("host"));

  if (isAdminHostname(host)) {
    return {
      rules: [{ userAgent: "*", disallow: "/" }],
    };
  }

  const siteUrl = getStorefrontUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/", "/account/", "/checkout", "/cart"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
