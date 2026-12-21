import { Caveat } from "next/font/google";
import "@/styles/future-cookie.css";

const caveat = Caveat({
  subsets: ["latin", "latin-ext"],
  variable: "--font-future-cookie-hand",
  display: "swap",
});

export default function FutureCookieLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className={caveat.variable}>{children}</div>;
}
