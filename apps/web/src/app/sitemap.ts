import type { MetadataRoute } from "next";
import { EI_ACTIF, NEWS_ACTIF } from "@/lib/modules-actifs";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/formations",
    "/verifier-etablissement",
    "/a-propos",
    "/a-propos/notre-mission",
    "/a-propos/comment-ca-marche",
    "/plateforme/auto-evaluation",
    "/plateforme/auto-evaluation-eh",
    "/plateforme/auto-evaluation-espc",
    // Modules retirés (lib/modules-actifs.ts) : pages absentes du plan du site.
    ...(NEWS_ACTIF ? ["/plateforme/score-news"] : []),
    ...(EI_ACTIF ? ["/plateforme/evenements-indesirables"] : []),
    "/login",
    "/inscription",
    "/conditions-utilisation",
    "/politique-confidentialite",
    "/mentions-legales",
  ];

  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.6,
  }));
}
