import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/metadata";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/lean-human",
        "/lean-academy/accesso",
        "/lean-academy/registrazione",
        "/lean-academy/verifica-email",
        "/lean-academy/recupero-password",
        "/lean-academy/nuova-password",
        "/lean-academy/invito",
        "/lean-academy/area",
        "/lean-academy/staff",
        "/lean-academy/organizzazione",
        "/lean-academy/premium",
        "/api/auth",
        "/api/lean-academy",
        "/api/teresa",
        "/wp-admin",
        "/wp-includes",
        "/wp-content",
        "/wp-json",
        "/xmlrpc.php",
        "/wp-login.php",
        "/*.php$",
        "/.env",
        "/@fs/",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
