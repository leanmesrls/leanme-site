import { connection } from "next/server";
import { FutureCookieExperience } from "@/components/future-cookie/FutureCookieExperience";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSeoInPocheParole } from "@/lib/content";
import {
  FUTURE_COOKIE,
  isFutureCookiePreviewAllowed,
  isFutureCookieUnlocked,
} from "@/lib/future-cookie";
import { createPageMetadata, SITE_URL } from "@/lib/metadata";
import { breadcrumbSchema } from "@/lib/structured-data";

export const dynamic = "force-dynamic";

export const metadata = createPageMetadata({
  title: FUTURE_COOKIE.seo.title,
  description: FUTURE_COOKIE.seo.description,
  path: FUTURE_COOKIE.path,
  image: "/future-cookie/og.jpg",
  keywords: FUTURE_COOKIE.seo.keywords,
});

interface PageProps {
  searchParams: Promise<{ preview?: string }>;
}

export default async function FutureCookiePage({ searchParams }: PageProps) {
  await connection();
  const params = await searchParams;
  const serverNowMs = Date.now();
  const previewAvailable = isFutureCookiePreviewAllowed();
  const previewActive = previewAvailable && params.preview === "1";
  const initiallyUnlocked = isFutureCookieUnlocked(serverNowMs, previewActive);
  const summary = getSeoInPocheParole(FUTURE_COOKIE.path);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "The Future Cookie 2027", path: FUTURE_COOKIE.path },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: FUTURE_COOKIE.seo.title,
            description: FUTURE_COOKIE.seo.description,
            url: `${SITE_URL}${FUTURE_COOKIE.path}`,
            inLanguage: "it-IT",
            isPartOf: { "@id": `${SITE_URL}/#website` },
            about: { "@id": `${SITE_URL}/#organization` },
            primaryImageOfPage: {
              "@type": "ImageObject",
              url: `${SITE_URL}/future-cookie/og.jpg`,
            },
          },
        ]}
      />
      <FutureCookieExperience
        serverNowMs={serverNowMs}
        initiallyUnlocked={initiallyUnlocked}
        previewActive={previewActive}
        summary={summary}
      />
    </>
  );
}
