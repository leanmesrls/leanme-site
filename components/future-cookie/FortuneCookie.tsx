interface FortuneCookieProps {
  locked?: boolean;
  broken?: boolean;
  labelledBy?: string;
}

export function FortuneCookie({
  locked = false,
  broken = false,
  labelledBy,
}: FortuneCookieProps) {
  return (
    <svg
      className={`fc-cookie-svg ${broken ? "fc-cookie-break" : "fc-cookie-idle"}`}
      viewBox="0 0 320 240"
      role="img"
      aria-labelledby={labelledBy}
      aria-hidden={labelledBy ? undefined : true}
    >
      {labelledBy ? <title id={labelledBy}>Biscotto della fortuna dorato</title> : null}
      <defs>
        <radialGradient id="fc-gold-body" cx="38%" cy="28%" r="75%">
          <stop offset="0%" stopColor="#ffe9a8" />
          <stop offset="45%" stopColor="#e0b84a" />
          <stop offset="100%" stopColor="#9a6a16" />
        </radialGradient>
        <linearGradient id="fc-gold-hollow" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#8a5a12" />
          <stop offset="100%" stopColor="#5c3b0c" />
        </linearGradient>
        <filter id="fc-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#000" floodOpacity="0.35" />
        </filter>
      </defs>
      <ellipse cx="160" cy="214" rx="118" ry="11" fill="rgb(0 0 0 / 0.38)" />
      <g className="fc-half-left" filter="url(#fc-soft)">
        <path
          d="M160 58C92 42 28 78 26 124c-1 28 28 46 62 42 10 22 40 34 72 28V58Z"
          fill="url(#fc-gold-body)"
        />
        <path
          d="M48 112c18-28 52-46 96-50"
          fill="none"
          stroke="#fff4c8"
          strokeWidth="5"
          opacity="0.38"
        />
      </g>
      <g className="fc-half-right" filter="url(#fc-soft)">
        <path
          d="M160 58c68-16 132 20 134 66 1 28-28 46-62 42-10 22-40 34-72 28V58Z"
          fill="url(#fc-gold-body)"
        />
        <path
          d="M272 112c-18-28-52-46-96-50"
          fill="none"
          stroke="#fff4c8"
          strokeWidth="4"
          opacity="0.22"
        />
      </g>
      {!broken ? (
        <>
          <path
            d="M92 166c18 24 46 36 68 36s50-12 68-36c-20 10-44 16-68 16s-48-6-68-16Z"
            fill="url(#fc-gold-hollow)"
          />
          <path
            d="M160 62v108"
            fill="none"
            stroke="#7a5210"
            strokeWidth="3.5"
            opacity="0.5"
          />
        </>
      ) : (
        <g>
          <rect x="122" y="100" width="76" height="50" rx="3" fill="#fff6e4" />
          <path d="M132 116h56M132 128h40" stroke="#c9a36a" strokeWidth="2" />
        </g>
      )}
      {locked ? (
        <g transform="translate(160 118)">
          <rect x="-16" y="-2" width="32" height="26" rx="5" fill="#1a1408" stroke="#f3d48a" strokeWidth="2" />
          <path d="M-9-2v-8a9 9 0 0 1 18 0v8" fill="none" stroke="#f3d48a" strokeWidth="2.4" />
          <circle cx="0" cy="12" r="3" fill="#f3d48a" />
        </g>
      ) : null}
    </svg>
  );
}
