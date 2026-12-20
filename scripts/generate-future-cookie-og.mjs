import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "future-cookie");
const logoPath = join(root, "public", "assets", "official", "logo-official_pink-white.png");

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="g1" cx="30%" cy="20%" r="70%">
      <stop offset="0%" stop-color="#e6007e" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#050505" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="gold" cx="40%" cy="35%" r="70%">
      <stop offset="0%" stop-color="#ffe9a8"/>
      <stop offset="55%" stop-color="#e0b84a"/>
      <stop offset="100%" stop-color="#9a6a16"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#050505"/>
  <rect width="1200" height="630" fill="url(#g1)"/>
  <circle cx="1040" cy="90" r="8" fill="#e0b84a" opacity="0.45"/>
  <circle cx="980" cy="150" r="4" fill="#e6007e" opacity="0.55"/>
  <circle cx="1100" cy="180" r="6" fill="#ffb347" opacity="0.35"/>
  <text x="72" y="168" fill="#e6007e" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" letter-spacing="4">LEANME PRESENTS</text>
  <text x="72" y="250" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="64" font-weight="800">THE FUTURE COOKIE</text>
  <text x="72" y="310" fill="#f3d48a" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" letter-spacing="3">2027 — MAKE IT HAPPEN.</text>
  <text x="72" y="380" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="26">Il futuro non si predice. Si progetta.</text>
  <text x="72" y="430" fill="#d4d4d8" font-family="Arial, Helvetica, sans-serif" font-size="20">Sblocca il tuo superpotere. Crea la tua card.</text>
  <text x="72" y="560" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="20">#LeanMe  #My2027Commitment</text>
  <ellipse cx="930" cy="468" rx="150" ry="16" fill="#000" opacity="0.35"/>
  <path d="M930 188c-78 8-138 62-138 118 0 52 58 88 138 96 8-70 8-150 0-214Z" fill="url(#gold)"/>
  <path d="M930 188c78 8 138 62 138 118 0 52-58 88-138 96-8-70-8-150 0-214Z" fill="url(#gold)"/>
  <path d="M800 300c40-18 86-10 130 8 44-18 90-26 130-8" fill="none" stroke="#fff3c4" stroke-width="6" opacity="0.35"/>
  <path d="M930 196c-8 36-8 150 0 210" fill="none" stroke="#8a5d12" stroke-width="4" opacity="0.5"/>
  <rect x="906" y="292" width="48" height="38" rx="7" fill="#1a1408" stroke="#f3d48a" stroke-width="3"/>
  <path d="M916 292v-12a14 14 0 0 1 28 0v12" fill="none" stroke="#f3d48a" stroke-width="3"/>
</svg>`;

await mkdir(outDir, { recursive: true });

const base = await sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toBuffer();
const logo = await sharp(logoPath).resize({ width: 280 }).png().toBuffer();

await sharp(base)
  .composite([{ input: logo, left: 72, top: 56 }])
  .jpeg({ quality: 90 })
  .toFile(join(outDir, "og.jpg"));

console.log("Wrote public/future-cookie/og.jpg");
