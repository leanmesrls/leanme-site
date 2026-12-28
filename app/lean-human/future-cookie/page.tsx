import { FutureCookieInbox } from "@/components/lean-human/FutureCookieInbox";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "Future Cookie",
  description: "Partecipazioni salvate di The Future Cookie 2027.",
  path: "/lean-human/future-cookie",
  noIndex: true,
});

export default function FutureCookieAdminPage() {
  return <FutureCookieInbox />;
}
