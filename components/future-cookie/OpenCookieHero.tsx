import Image from "next/image";
import { FUTURE_COOKIE } from "@/lib/future-cookie";

export function OpenCookieHero({ broken }: { broken: boolean }) {
  return (
    <div className={`fc-open-cookie ${broken ? "is-broken" : ""}`}>
      <Image
        src={FUTURE_COOKIE.locked.cookieSrc}
        alt={
          broken
            ? "Biscotto della fortuna aperto, con il bigliettino LeanMe"
            : FUTURE_COOKIE.locked.cookieAlt
        }
        width={850}
        height={660}
        className="fc-open-cookie-img fc-open-cookie-left"
        unoptimized
      />
      <Image
        src={FUTURE_COOKIE.locked.cookieSrc}
        alt=""
        width={850}
        height={660}
        className="fc-open-cookie-img fc-open-cookie-right"
        unoptimized
        aria-hidden="true"
      />
    </div>
  );
}
