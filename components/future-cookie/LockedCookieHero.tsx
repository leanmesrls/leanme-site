import Image from "next/image";
import { FUTURE_COOKIE } from "@/lib/future-cookie";

export function LockedCookieHero() {
  return (
    <div className="fc-locked-stage">
      <div className="fc-locked-halo" aria-hidden="true" />
      <div className="fc-locked-particles" aria-hidden="true">
        {Array.from({ length: 14 }).map((_, index) => (
          <span
            key={index}
            className="fc-locked-particle"
            style={{
              left: `${8 + ((index * 17) % 84)}%`,
              top: `${10 + ((index * 23) % 76)}%`,
              animationDelay: `${index * 0.28}s`,
              animationDuration: `${3.4 + (index % 4) * 0.45}s`,
            }}
          />
        ))}
      </div>
      <div className="fc-locked-cookie">
        <Image
          src={FUTURE_COOKIE.locked.cookieSrc}
          alt={FUTURE_COOKIE.locked.cookieAlt}
          width={850}
          height={660}
          className="fc-locked-cookie-img"
          priority
          unoptimized
        />
        <span className="fc-locked-shadow" aria-hidden="true" />
        <span className="fc-locked-lock" aria-hidden="true">
          <svg viewBox="0 0 48 48" width="42" height="42">
            <rect
              x="12"
              y="22"
              width="24"
              height="18"
              rx="4"
              fill="#140f08"
              stroke="#f3d48a"
              strokeWidth="2"
            />
            <path
              d="M17 22v-6a7 7 0 0 1 14 0v6"
              fill="none"
              stroke="#f3d48a"
              strokeWidth="2.2"
            />
            <circle cx="24" cy="31" r="2.2" fill="#f3d48a" />
          </svg>
        </span>
      </div>
    </div>
  );
}
