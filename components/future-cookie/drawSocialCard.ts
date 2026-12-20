import { superpowerIconSvg } from "@/components/future-cookie/SuperpowerIcon";
import {
  FUTURE_COOKIE,
  formatDisplayName,
  type Superpower,
} from "@/lib/future-cookie";

const SIZE = 1080;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Impossibile caricare ${src}`));
    image.src = src;
  });
}

function svgImage(svg: string): Promise<HTMLImageElement> {
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  return loadImage(url).finally(() => URL.revokeObjectURL(url));
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function fitWrapped(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
  startSize: number,
  minSize: number,
  weight: string,
  family: string
): { size: number; lines: string[] } {
  let size = startSize;
  while (size >= minSize) {
    ctx.font = `${weight} ${size}px ${family}`;
    const lines = wrapLines(ctx, text, maxWidth);
    if (lines.length <= maxLines && lines.every((line) => ctx.measureText(line).width <= maxWidth)) {
      return { size, lines };
    }
    size -= 2;
  }
  ctx.font = `${weight} ${minSize}px ${family}`;
  return { size: minSize, lines: wrapLines(ctx, text, maxWidth).slice(0, maxLines) };
}

function drawPattern(
  ctx: CanvasRenderingContext2D,
  pattern: Superpower["pattern"],
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.16;
  ctx.lineWidth = 2;

  switch (pattern) {
    case "circuit":
      for (let x = 80; x < SIZE; x += 90) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, SIZE);
        ctx.stroke();
      }
      for (let y = 120; y < SIZE; y += 110) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(SIZE, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(220, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case "orbit":
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath();
        ctx.arc(860, 220, 50 + i * 38, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    case "nodes":
      [
        [140, 180],
        [260, 260],
        [180, 340],
        [900, 760],
        [980, 860],
      ].forEach(([x, y], index, list) => {
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fill();
        const next = list[index + 1];
        if (next) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(next[0], next[1]);
          ctx.stroke();
        }
      });
      break;
    case "constellation":
      for (let i = 0; i < 28; i += 1) {
        const x = 70 + ((i * 97) % 940);
        const y = 80 + ((i * 151) % 900);
        ctx.beginPath();
        ctx.arc(x, y, i % 4 === 0 ? 3.2 : 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case "hex":
      for (let row = 0; row < 8; row += 1) {
        for (let col = 0; col < 7; col += 1) {
          const x = 80 + col * 150 + (row % 2) * 70;
          const y = 90 + row * 130;
          ctx.beginPath();
          for (let i = 0; i < 6; i += 1) {
            const angle = (Math.PI / 3) * i;
            const px = x + Math.cos(angle) * 28;
            const py = y + Math.sin(angle) * 28;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }
      break;
    case "stroke":
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(40, 240);
      ctx.bezierCurveTo(220, 80, 420, 360, 700, 180);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(200, 900);
      ctx.bezierCurveTo(420, 760, 680, 980, 1040, 820);
      ctx.stroke();
      break;
    case "rings":
      for (let i = 1; i <= 6; i += 1) {
        ctx.beginPath();
        ctx.arc(540, 430, i * 48, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    case "chevron":
      for (let i = 0; i < 7; i += 1) {
        ctx.beginPath();
        ctx.moveTo(80, 160 + i * 120);
        ctx.lineTo(160, 210 + i * 120);
        ctx.lineTo(80, 260 + i * 120);
        ctx.stroke();
      }
      break;
    case "wave":
      for (let i = 0; i < 6; i += 1) {
        ctx.beginPath();
        for (let x = 0; x <= SIZE; x += 12) {
          const y = 140 + i * 150 + Math.sin(x / 46) * 18;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      break;
    case "shift":
      for (let i = 0; i < 9; i += 1) {
        ctx.beginPath();
        ctx.moveTo(40 + i * 30, 80);
        ctx.lineTo(200 + i * 30, 1000);
        ctx.stroke();
      }
      break;
    case "grid":
      ctx.globalAlpha = 0.1;
      for (let i = 0; i <= 12; i += 1) {
        ctx.beginPath();
        ctx.moveTo(i * 90, 0);
        ctx.lineTo(i * 90, SIZE);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * 90);
        ctx.lineTo(SIZE, i * 90);
        ctx.stroke();
      }
      break;
    case "asks":
      ctx.font = "700 120px sans-serif";
      ctx.globalAlpha = 0.08;
      ctx.fillText("?", 80, 260);
      ctx.fillText("?", 860, 820);
      ctx.fillText("?", 780, 240);
      break;
    case "people":
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath();
        ctx.arc(180 + i * 180, 900, 54, Math.PI, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(180 + i * 180, 830, 22, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    case "sparks":
      for (let i = 0; i < 18; i += 1) {
        const x = 90 + ((i * 73) % 900);
        const y = 90 + ((i * 119) % 860);
        ctx.beginPath();
        ctx.moveTo(x, y - 10);
        ctx.lineTo(x, y + 10);
        ctx.moveTo(x - 10, y);
        ctx.lineTo(x + 10, y);
        ctx.stroke();
      }
      break;
    case "breath":
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.ellipse(540, 540, 180 + i * 70, 90 + i * 40, 0.4, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    default:
      break;
  }
  ctx.restore();
}

export async function drawSocialCard(options: {
  canvas: HTMLCanvasElement;
  superpower: Superpower;
  personName: string;
}): Promise<Blob> {
  const { canvas, superpower, personName } = options;
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas non disponibile");
  }

  await document.fonts.ready;
  try {
    await document.fonts.load("600 34px Caveat");
  } catch {
    // Il fallback corsivo resta accettabile se Caveat non è ancora pronto.
  }

  const sans =
    getComputedStyle(document.body).fontFamily || "Geist, ui-sans-serif, sans-serif";
  const root = document.querySelector(".fc-root");
  const hand =
    (root
      ? getComputedStyle(root).getPropertyValue("--font-future-cookie-hand").trim()
      : "") || "cursive";

  const [logo, icon] = await Promise.all([
    loadImage("/assets/official/logo-official_pink-white.png"),
    svgImage(superpowerIconSvg(superpower.id, superpower.color)),
  ]);

  ctx.fillStyle = "#050505";
  ctx.fillRect(0, 0, SIZE, SIZE);

  const glow = ctx.createRadialGradient(540, 280, 40, 540, 280, 520);
  glow.addColorStop(0, `${superpower.color}33`);
  glow.addColorStop(1, "transparent");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, SIZE, SIZE);

  const brandGlow = ctx.createRadialGradient(180, 80, 10, 180, 80, 280);
  brandGlow.addColorStop(0, "rgb(230 0 126 / 0.22)");
  brandGlow.addColorStop(1, "transparent");
  ctx.fillStyle = brandGlow;
  ctx.fillRect(0, 0, SIZE, SIZE);

  drawPattern(ctx, superpower.pattern, superpower.color);

  ctx.strokeStyle = "rgb(230 0 126 / 0.55)";
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, SIZE - 72, SIZE - 72);
  ctx.strokeStyle = `${superpower.color}99`;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(48, 48, SIZE - 96, SIZE - 96);

  ctx.fillStyle = "#e0b84a";
  ctx.font = `700 22px ${sans}`;
  ctx.textAlign = "center";
  ctx.fillText(FUTURE_COOKIE.card.kicker, 540, 108);

  ctx.fillStyle = "#e6007e";
  ctx.font = `800 20px ${sans}`;
  ctx.fillText(FUTURE_COOKIE.card.unlocked, 540, 148);

  ctx.drawImage(icon, 492, 176, 96, 96);

  const powerFit = fitWrapped(ctx, superpower.name, 900, 2, 64, 36, "800", sans);
  ctx.fillStyle = superpower.color;
  ctx.font = `800 ${powerFit.size}px ${sans}`;
  powerFit.lines.forEach((line, index) => {
    ctx.fillText(line, 540, 330 + index * (powerFit.size + 8));
  });

  const nameFit = fitWrapped(
    ctx,
    formatDisplayName(personName),
    900,
    2,
    78,
    36,
    "800",
    sans
  );
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 ${nameFit.size}px ${sans}`;
  const nameTop = 330 + powerFit.lines.length * (powerFit.size + 8) + 28;
  nameFit.lines.forEach((line, index) => {
    ctx.fillText(line, 540, nameTop + index * (nameFit.size + 6));
  });

  const afterName = nameTop + nameFit.lines.length * (nameFit.size + 6) + 36;
  ctx.fillStyle = "#e0b84a";
  ctx.font = `700 20px ${sans}`;
  ctx.fillText(FUTURE_COOKIE.card.purposeLabel, 540, afterName);

  const purposeFit = fitWrapped(
    ctx,
    superpower.commitment,
    860,
    3,
    36,
    24,
    "600",
    sans
  );
  ctx.fillStyle = "#ffffff";
  ctx.font = `600 ${purposeFit.size}px ${sans}`;
  purposeFit.lines.forEach((line, index) => {
    ctx.fillText(line, 540, afterName + 48 + index * (purposeFit.size + 10));
  });

  const claimY = afterName + 48 + purposeFit.lines.length * (purposeFit.size + 10) + 18;
  ctx.fillStyle = superpower.color;
  ctx.font = `600 34px ${hand}, cursive`;
  ctx.fillText(superpower.claim, 540, Math.min(claimY, 860));

  ctx.fillStyle = "rgb(255 255 255 / 0.78)";
  ctx.font = `600 28px ${hand}, cursive`;
  ctx.fillText(FUTURE_COOKIE.card.together, 540, Math.min(claimY + 46, 904));

  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 22px ${sans}`;
  ctx.fillText(FUTURE_COOKIE.hashtags.join("  "), 72, 990);
  ctx.fillStyle = "rgb(255 255 255 / 0.7)";
  ctx.font = `600 20px ${sans}`;
  ctx.fillText(FUTURE_COOKIE.siteLabel, 72, 1022);

  const logoWidth = 210;
  const logoHeight = (logo.height / logo.width) * logoWidth;
  ctx.drawImage(logo, SIZE - 72 - logoWidth, 1008 - logoHeight, logoWidth, logoHeight);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error("Esportazione PNG non riuscita"));
    }, "image/png");
  });

  return blob;
}
