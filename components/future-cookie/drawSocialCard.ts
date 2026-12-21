import { superpowerIconSvg } from "@/components/future-cookie/SuperpowerIcon";
import {
  FUTURE_COOKIE,
  formatDisplayName,
  type Superpower,
} from "@/lib/future-cookie";

const SIZE = 1080;

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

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

function drawLock(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.strokeStyle = "#1a1204";
  ctx.fillStyle = "#1a1204";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(x, y - 6, 9, Math.PI, 0);
  ctx.stroke();
  roundRect(ctx, x - 14, y - 4, 28, 22, 5);
  ctx.fill();
  ctx.fillStyle = "#e0b84a";
  ctx.beginPath();
  ctx.arc(x, y + 6, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCrown(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.28);
  ctx.fillStyle = "#f3d48a";
  ctx.strokeStyle = "#c9962e";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-28, 8);
  ctx.lineTo(-22, -16);
  ctx.lineTo(-8, -2);
  ctx.lineTo(0, -24);
  ctx.lineTo(8, -2);
  ctx.lineTo(22, -16);
  ctx.lineTo(28, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawBrush(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x + width * 0.28, y - 8, x + width * 0.62, y + 7, x + width, y - 2);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 5);
  ctx.bezierCurveTo(x + width * 0.4, y + 1, x + width * 0.72, y + 8, x + width - 10, y + 3);
  ctx.stroke();
  ctx.restore();
}

function drawTornPaper(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number
) {
  const right = x + width;
  const bottom = y + height;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 6);
  ctx.lineTo(right - 18, y);
  ctx.lineTo(right, y + 16);
  ctx.lineTo(right - 10, y + height * 0.38);
  ctx.lineTo(right + 4, y + height * 0.62);
  ctx.lineTo(right - 14, bottom - 8);
  ctx.lineTo(x + 22, bottom);
  ctx.lineTo(x, bottom - 18);
  ctx.lineTo(x + 12, y + height * 0.55);
  ctx.lineTo(x - 4, y + 22);
  ctx.closePath();
  ctx.fillStyle = "#f7f4ee";
  ctx.fill();
}

function drawBrokenCookie(
  ctx: CanvasRenderingContext2D,
  cookie: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number
) {
  const drawHalf = (clipLeft: boolean, dx: number, dy: number, rotation: number) => {
    ctx.save();
    ctx.translate(x + width / 2 + dx, y + height / 2 + dy);
    ctx.rotate(rotation);
    ctx.beginPath();
    if (clipLeft) {
      ctx.rect(-width / 2, -height / 2, width * 0.52, height);
    } else {
      ctx.rect(-width * 0.02, -height / 2, width * 0.54, height);
    }
    ctx.clip();
    ctx.drawImage(cookie, -width / 2, -height / 2, width, height);
    ctx.restore();
  };
  drawHalf(true, -18, 8, -0.22);
  drawHalf(false, 16, 12, 0.18);
}

export async function drawSocialCard(options: {
  canvas: HTMLCanvasElement;
  superpowers: Superpower[];
  personName: string;
}): Promise<Blob> {
  const { canvas, superpowers, personName } = options;
  const superpower = superpowers[0];
  if (!superpower) {
    throw new Error("Nessun superpotere selezionato");
  }
  const many = superpowers.length > 1;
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

  const [logo, icon, cookie] = await Promise.all([
    loadImage("/assets/official/logo-official_pink-white.png"),
    svgImage(superpowerIconSvg(superpower.id, superpower.color)),
    loadImage(FUTURE_COOKIE.locked.cookieSrc),
  ]);

  const background = ctx.createLinearGradient(0, 0, SIZE, SIZE);
  background.addColorStop(0, "#1a0614");
  background.addColorStop(0.45, "#07040a");
  background.addColorStop(1, "#120814");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, SIZE, SIZE);

  const glow = ctx.createRadialGradient(280, 340, 20, 280, 340, 420);
  glow.addColorStop(0, `${superpower.color}55`);
  glow.addColorStop(1, "transparent");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, SIZE, SIZE);

  const brandGlow = ctx.createRadialGradient(860, 980, 10, 860, 980, 280);
  brandGlow.addColorStop(0, "rgb(230 0 126 / 0.28)");
  brandGlow.addColorStop(1, "transparent");
  ctx.fillStyle = brandGlow;
  ctx.fillRect(0, 0, SIZE, SIZE);

  drawPattern(ctx, superpower.pattern, superpower.color);

  ctx.save();
  ctx.strokeStyle = "#e6007e";
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(20, 40);
  ctx.lineTo(90, 150);
  ctx.moveTo(1040, 20);
  ctx.lineTo(980, 120);
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 40px ${sans}`;
  ctx.fillText("THE FUTURE COOKIE", 455, 78);
  ctx.fillStyle = "#e6007e";
  ctx.fillText("// 2027", 748, 78);
  ctx.strokeStyle = "#f3d48a";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(930, 42);
  ctx.lineTo(948, 28);
  ctx.moveTo(948, 52);
  ctx.lineTo(972, 42);
  ctx.moveTo(952, 68);
  ctx.lineTo(976, 66);
  ctx.stroke();

  const banner = ctx.createLinearGradient(120, 0, 960, 0);
  banner.addColorStop(0, "#f0d27a");
  banner.addColorStop(1, "#c9962e");
  ctx.fillStyle = banner;
  roundRect(ctx, 118, 104, 844, 64, 8);
  ctx.fill();
  drawLock(ctx, 168, 136);
  ctx.fillStyle = "#1a1204";
  ctx.font = `800 26px ${sans}`;
  ctx.fillText(
    many ? FUTURE_COOKIE.card.unlockedMany : FUTURE_COOKIE.card.unlocked,
    560,
    146
  );

  ctx.save();
  ctx.shadowColor = superpower.color;
  ctx.shadowBlur = 28;
  ctx.beginPath();
  ctx.arc(168, 286, 82, 0, Math.PI * 2);
  ctx.fillStyle = "#071018";
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = superpower.color;
  ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = "#e6007e";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(168, 286, 82, Math.PI * 0.7, Math.PI * 1.35);
  ctx.stroke();
  ctx.restore();
  ctx.drawImage(icon, 120, 238, 96, 96);

  const powerLabel = many
    ? superpowers.map((item) => item.name).join(" · ")
    : superpower.name;
  const powerFit = fitWrapped(
    ctx,
    powerLabel,
    700,
    many ? 3 : 1,
    many ? 40 : 78,
    26,
    "italic 800",
    sans
  );
  ctx.fillStyle = "#ffffff";
  ctx.font = `italic 800 ${powerFit.size}px ${sans}`;
  ctx.textAlign = "left";
  const powerTop = many ? 268 : 292;
  powerFit.lines.forEach((line, index) => {
    ctx.fillText(line, 278, powerTop + index * (powerFit.size + 4));
  });
  const underlineY = powerTop + powerFit.lines.length * (powerFit.size + 4) + 8;
  drawBrush(ctx, 278, underlineY, many ? 420 : 460, superpower.color);

  const name = formatDisplayName(personName);
  const nameFit = fitWrapped(ctx, name, 560, 2, 58, 30, "italic 800", sans);
  const nameTop = Math.max(372, underlineY + 28);
  const nameHeight = 36 + nameFit.lines.length * (nameFit.size + 2);
  ctx.save();
  ctx.translate(548, nameTop + nameHeight / 2);
  ctx.rotate(-0.035);
  ctx.fillStyle = "#e6007e";
  ctx.beginPath();
  ctx.moveTo(-300, -nameHeight / 2 + 6);
  ctx.lineTo(292, -nameHeight / 2);
  ctx.lineTo(308, nameHeight / 2 - 4);
  ctx.lineTo(-286, nameHeight / 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = `italic 800 ${nameFit.size}px ${sans}`;
  ctx.textAlign = "center";
  nameFit.lines.forEach((line, index) => {
    const lineY =
      -((nameFit.lines.length - 1) * (nameFit.size + 2)) / 2 +
      index * (nameFit.size + 2) +
      nameFit.size * 0.34;
    ctx.fillText(line, 0, lineY);
  });
  ctx.restore();
  drawCrown(ctx, 820, nameTop - 4);

  const purposeY = nameTop + nameHeight + 42;
  ctx.strokeStyle = "#e6007e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(168, purposeY - 8);
  ctx.lineTo(248, purposeY - 8);
  ctx.moveTo(832, purposeY - 8);
  ctx.lineTo(912, purposeY - 8);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 22px ${sans}`;
  ctx.textAlign = "center";
  ctx.fillText(
    many ? FUTURE_COOKIE.card.purposeLabelMany : FUTURE_COOKIE.card.purposeLabel,
    540,
    purposeY
  );

  const purposeText = superpowers.map((item) => item.commitment).join(" ");
  const purposeFit = fitWrapped(
    ctx,
    purposeText,
    680,
    many ? 4 : 2,
    many ? 28 : 40,
    20,
    "800",
    sans
  );
  const paperTop = purposeY + 18;
  const lineGap = purposeFit.size + 8;
  const paperHeight = 86 + purposeFit.lines.length * lineGap;
  drawTornPaper(ctx, 210, paperTop, 700, paperHeight);
  ctx.fillStyle = "#111111";
  ctx.font = `800 ${purposeFit.size}px ${sans}`;
  purposeFit.lines.forEach((line, index) => {
    ctx.fillText(line, 560, paperTop + 34 + purposeFit.size + index * lineGap);
  });
  drawBrush(
    ctx,
    410,
    paperTop + paperHeight - 24,
    240,
    superpower.color
  );

  const claim = many ? "Più impegni, un solo anno da progettare." : superpower.claim;
  const claimY = Math.min(paperTop + paperHeight + 52, 812);
  ctx.fillStyle = "#ffffff";
  ctx.font = `600 36px ${hand}, cursive`;
  ctx.textAlign = "center";
  ctx.fillText(claim, 560, claimY);
  ctx.strokeStyle = "#e0b84a";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(700, claimY + 16);
  ctx.quadraticCurveTo(760, claimY + 28, 812, claimY + 10);
  ctx.lineTo(798, claimY + 8);
  ctx.moveTo(812, claimY + 10);
  ctx.lineTo(800, claimY + 22);
  ctx.stroke();

  drawBrokenCookie(ctx, cookie, 18, 788, 214, 168);

  const pillY = 868;
  ctx.strokeStyle = "#e6007e";
  ctx.lineWidth = 3;
  roundRect(ctx, 268, pillY, 700, 58, 29);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 22px ${sans}`;
  ctx.textAlign = "center";
  ctx.fillText(FUTURE_COOKIE.card.together, 618, pillY + 37);

  ctx.textAlign = "left";
  ctx.fillStyle = "#e6007e";
  ctx.font = `800 20px ${sans}`;
  ctx.fillText(FUTURE_COOKIE.hashtags.join("  "), 56, 1032);
  ctx.fillStyle = "rgb(255 255 255 / 0.45)";
  ctx.fillRect(430, 1008, 2, 32);
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 20px ${sans}`;
  ctx.fillText(FUTURE_COOKIE.siteLabel, 456, 1032);

  const logoWidth = 176;
  const logoHeight = (logo.height / logo.width) * logoWidth;
  ctx.drawImage(logo, SIZE - 42 - logoWidth, 1022 - logoHeight, logoWidth, logoHeight);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error("Esportazione PNG non riuscita"));
    }, "image/png");
  });

  return blob;
}
