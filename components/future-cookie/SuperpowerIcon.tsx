import type { ReactNode } from "react";

const ICONS: Record<string, ReactNode> = {
  efficienza: (
    <>
      <path d="M13 3 5 14h7l-1 7 8-11h-7l1-7Z" />
    </>
  ),
  tempo: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4.2L15 14" />
    </>
  ),
  fiducia: (
    <>
      <circle cx="8" cy="9" r="2.2" />
      <circle cx="16" cy="9" r="2.2" />
      <path d="M4.5 17.5c.6-2.4 2.2-3.6 3.5-3.6s2.9 1.2 3.5 3.6" />
      <path d="M12.5 17.5c.6-2.4 2.2-3.6 3.5-3.6s2.9 1.2 3.5 3.6" />
    </>
  ),
  curiosita: (
    <>
      <circle cx="11" cy="11" r="6.2" />
      <path d="m16 16 4 4" />
      <path d="M11 8.2v.2" />
      <path d="M9.4 11.2c.3-1.3 1.2-2 2.1-2 1 0 1.8.7 1.8 1.7 0 1.4-1.8 1.6-1.8 2.8" />
    </>
  ),
  innovazione: (
    <>
      <path d="M12 3.5 14.2 8l4.8.4-3.6 3.2 1.1 4.7L12 14.2 7.5 16.3l1.1-4.7L5 8.4 9.8 8 12 3.5Z" />
    </>
  ),
  creativita: (
    <>
      <path d="M5 16.5 14.8 6.7a2 2 0 0 1 2.8 2.8L7.8 19.3 5 19.8l.2-3.3Z" />
      <path d="m13.4 8.1 2.5 2.5" />
    </>
  ),
  focus: (
    <>
      <circle cx="12" cy="12" r="7.5" />
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2.8v2.2M12 19v2.2M2.8 12h2.2M19 12h2.2" />
    </>
  ),
  coraggio: (
    <>
      <path d="M12 20s-6.5-4.1-6.5-9A3.7 3.7 0 0 1 12 8.2 3.7 3.7 0 0 1 18.5 11c0 4.9-6.5 9-6.5 9Z" />
    </>
  ),
  equilibrio: (
    <>
      <path d="M12 4v16" />
      <path d="M5 8h14" />
      <path d="M7 8 5 13h4L7 8Z" />
      <path d="M17 8 15 13h4l-2-5Z" />
    </>
  ),
  cambiamento: (
    <>
      <path d="M7 7h8.5L13 4.5" />
      <path d="M17 17H8.5L11 19.5" />
      <path d="M17.5 7A7 7 0 0 1 19 12" />
      <path d="M6.5 17A7 7 0 0 1 5 12" />
    </>
  ),
  semplificazione: (
    <>
      <rect x="4.5" y="4.5" width="15" height="15" rx="2.2" />
      <path d="M8 12h8" />
    </>
  ),
  "pensiero-critico": (
    <>
      <path d="M12 4.5a5.2 5.2 0 0 1 3.4 9.1c-.8.7-1.3 1.4-1.3 2.4h-4.2c0-1-.5-1.7-1.3-2.4A5.2 5.2 0 0 1 12 4.5Z" />
      <path d="M10.2 18.2h3.6" />
      <path d="M10.6 20.2h2.8" />
    </>
  ),
  umanita: (
    <>
      <circle cx="12" cy="8" r="2.6" />
      <path d="M6.2 18.2c.8-3.2 2.8-4.8 5.8-4.8s5 1.6 5.8 4.8" />
    </>
  ),
  sperimentazione: (
    <>
      <path d="M9 4h6" />
      <path d="M10 4v5.2L6.4 16A3 3 0 0 0 9 20.2h6a3 3 0 0 0 2.6-4.2L14 9.2V4" />
      <path d="M8.2 14.5h7.6" />
    </>
  ),
  benessere: (
    <>
      <path d="M12 19c4.5-2.8 7-6 7-9.2A3.8 3.8 0 0 0 12 7.2 3.8 3.8 0 0 0 5 9.8C5 13 7.5 16.2 12 19Z" />
    </>
  ),
};

const ICON_PATHS: Record<string, string> = {
  efficienza: `<path d="M13 3 5 14h7l-1 7 8-11h-7l1-7Z"/>`,
  tempo: `<circle cx="12" cy="12" r="8"/><path d="M12 8v4.2L15 14"/>`,
  fiducia: `<circle cx="8" cy="9" r="2.2"/><circle cx="16" cy="9" r="2.2"/><path d="M4.5 17.5c.6-2.4 2.2-3.6 3.5-3.6s2.9 1.2 3.5 3.6"/><path d="M12.5 17.5c.6-2.4 2.2-3.6 3.5-3.6s2.9 1.2 3.5 3.6"/>`,
  curiosita: `<circle cx="11" cy="11" r="6.2"/><path d="m16 16 4 4"/><path d="M9.4 11.2c.3-1.3 1.2-2 2.1-2 1 0 1.8.7 1.8 1.7 0 1.4-1.8 1.6-1.8 2.8"/>`,
  innovazione: `<path d="M12 3.5 14.2 8l4.8.4-3.6 3.2 1.1 4.7L12 14.2 7.5 16.3l1.1-4.7L5 8.4 9.8 8 12 3.5Z"/>`,
  creativita: `<path d="M5 16.5 14.8 6.7a2 2 0 0 1 2.8 2.8L7.8 19.3 5 19.8l.2-3.3Z"/><path d="m13.4 8.1 2.5 2.5"/>`,
  focus: `<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.2M12 19v2.2M2.8 12h2.2M19 12h2.2"/>`,
  coraggio: `<path d="M12 20s-6.5-4.1-6.5-9A3.7 3.7 0 0 1 12 8.2 3.7 3.7 0 0 1 18.5 11c0 4.9-6.5 9-6.5 9Z"/>`,
  equilibrio: `<path d="M12 4v16"/><path d="M5 8h14"/><path d="M7 8 5 13h4L7 8Z"/><path d="M17 8 15 13h4l-2-5Z"/>`,
  cambiamento: `<path d="M7 7h8.5L13 4.5"/><path d="M17 17H8.5L11 19.5"/><path d="M17.5 7A7 7 0 0 1 19 12"/><path d="M6.5 17A7 7 0 0 1 5 12"/>`,
  semplificazione: `<rect x="4.5" y="4.5" width="15" height="15" rx="2.2"/><path d="M8 12h8"/>`,
  "pensiero-critico": `<path d="M12 4.5a5.2 5.2 0 0 1 3.4 9.1c-.8.7-1.3 1.4-1.3 2.4h-4.2c0-1-.5-1.7-1.3-2.4A5.2 5.2 0 0 1 12 4.5Z"/><path d="M10.2 18.2h3.6"/><path d="M10.6 20.2h2.8"/>`,
  umanita: `<circle cx="12" cy="8" r="2.6"/><path d="M6.2 18.2c.8-3.2 2.8-4.8 5.8-4.8s5 1.6 5.8 4.8"/>`,
  sperimentazione: `<path d="M9 4h6"/><path d="M10 4v5.2L6.4 16A3 3 0 0 0 9 20.2h6a3 3 0 0 0 2.6-4.2L14 9.2V4"/><path d="M8.2 14.5h7.6"/>`,
  benessere: `<path d="M12 19c4.5-2.8 7-6 7-9.2A3.8 3.8 0 0 0 12 7.2 3.8 3.8 0 0 0 5 9.8C5 13 7.5 16.2 12 19Z"/>`,
};

interface SuperpowerIconProps {
  id: string;
  className?: string;
}

export function SuperpowerIcon({ id, className }: SuperpowerIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {ICONS[id] ?? ICONS.focus}
    </svg>
  );
}

export function superpowerIconSvg(id: string, color: string): string {
  const paths = ICON_PATHS[id] ?? ICON_PATHS.focus;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}
