import { connection } from "next/server";
import { FutureCookieExperience } from "@/components/future-cookie/FutureCookieExperience";
import { createFutureCookiePreviewToken } from "@/lib/future-cookie-preview";
import { createPageMetadata } from "@/lib/metadata";

export const dynamic = "force-dynamic";

export const metadata = createPageMetadata({
  title: "Anteprima The Future Cookie 2027",
  description: "Anteprima interna del gioco The Future Cookie 2027.",
  path: "/future-cookie/anteprima",
  image: "/future-cookie/og.jpg",
  noIndex: true,
});

export default async function FutureCookiePreviewPage() {
  await connection();

  return (
    <FutureCookieExperience
      serverNowMs={Date.now()}
      initiallyUnlocked
      previewActive
      previewToken={createFutureCookiePreviewToken()}
      summary={[]}
    />
  );
}
