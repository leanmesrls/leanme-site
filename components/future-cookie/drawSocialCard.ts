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
  return { size: minSize, lines: wrapLines(ctx, text, maxWidth) };
}

function fitCommitmentLines(
  ctx: CanvasRenderingContext2D,
  commitments: string[],
  maxWidth: number,
  maxHeight: number,
  sans: string
): { size: number; lines: string[]; gap: number } {
  for (let size = 22; size >= 11; size -= 1) {
    const gap = Math.max(3, Math.round(size * 0.28));
    ctx.font = `700 ${size}px ${sans}`;
    const lines = commitments.flatMap((commitment) => wrapLines(ctx, commitment, maxWidth));
    const height = lines.length * size + Math.max(0, lines.length - 1) * gap;
    if (
      height <= maxHeight &&
      lines.every((line) => ctx.measureText(line).width <= maxWidth)
    ) {
      return { size, lines, gap };
    }
  }
  ctx.font = `700 11px ${sans}`;
  return {
    size: 11,
    lines: commitments.flatMap((commitment) => wrapLines(ctx, commitment, maxWidth)),
    gap: 2,
  };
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

function drawSpark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x, y + size);
  ctx.moveTo(x - size, y);
  ctx.lineTo(x + size, y);
  ctx.stroke();
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.moveTo(x - size * 0.42, y - size * 0.42);
  ctx.lineTo(x + size * 0.42, y + size * 0.42);
  ctx.moveTo(x + size * 0.42, y - size * 0.42);
  ctx.lineTo(x - size * 0.42, y + size * 0.42);
  ctx.stroke();
  ctx.restore();
}

function drawCorner(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scaleX: number,
  scaleY: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scaleX, scaleY);
  ctx.strokeStyle = "#f3d48a";
  ctx.lineWidth = 4;
  ctx.lineCap = "square";
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.lineTo(0, 0);
  ctx.lineTo(34, 0);
  ctx.stroke();
  ctx.fillStyle = "#e6007e";
  ctx.beginPath();
  ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFrame(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.strokeStyle = "#e0b84a";
  ctx.lineWidth = 7;
  roundRect(ctx, 22, 22, SIZE - 44, SIZE - 44, 26);
  ctx.stroke();

  ctx.strokeStyle = "#e6007e";
  ctx.lineWidth = 2.5;
  roundRect(ctx, 38, 38, SIZE - 76, SIZE - 76, 18);
  ctx.stroke();

  ctx.strokeStyle = "rgb(243 212 138 / 0.45)";
  ctx.lineWidth = 1.5;
  roundRect(ctx, 48, 48, SIZE - 96, SIZE - 96, 14);
  ctx.stroke();

  drawCorner(ctx, 58, 58, 1, 1);
  drawCorner(ctx, SIZE - 58, 58, -1, 1);
  drawCorner(ctx, 58, SIZE - 58, 1, -1);
  drawCorner(ctx, SIZE - 58, SIZE - 58, -1, -1);

  const dots = [180, 300, 420, 660, 780, 900];
  ctx.fillStyle = "#f3d48a";
  for (const x of dots) {
    ctx.beginPath();
    ctx.arc(x, 30, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, SIZE - 30, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const y of dots) {
    ctx.beginPath();
    ctx.arc(30, y, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(SIZE - 30, y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  drawSpark(ctx, 92, 168, 11, "#f3d48a");
  drawSpark(ctx, SIZE - 92, 168, 9, "#e6007e");
  drawSpark(ctx, 108, 930, 8, "#e6007e");
  drawSpark(ctx, SIZE - 104, 918, 12, "#f3d48a");
  ctx.restore();
}

function drawCrumbs(ctx: CanvasRenderingContext2D, shift = 0) {
  const crumbs = [
    [248, 812, 5],
    [268, 836, 3.5],
    [236, 858, 4],
    [286, 790, 3],
  ] as const;
  ctx.save();
  ctx.fillStyle = "#d7a15a";
  for (const [x, y, r] of crumbs) {
    ctx.beginPath();
    ctx.ellipse(x, y + shift, r, r * 0.72, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBackdrop(ctx: CanvasRenderingContext2D, sans: string) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(52, 52, SIZE - 104, SIZE - 104);
  ctx.clip();

  ctx.strokeStyle = "rgb(243 212 138 / 0.16)";
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(860, 250, 210, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgb(230 0 126 / 0.18)";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(180, 760, 168, 0, Math.PI * 2);
  ctx.stroke();

  ctx.translate(560, 640);
  ctx.rotate(-0.16);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `800 320px ${sans}`;
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgb(243 212 138 / 0.28)";
  ctx.strokeText("2027", 0, 0);
  ctx.fillStyle = "rgb(243 212 138 / 0.08)";
  ctx.fillText("2027", 0, 0);

  ctx.font = `800 42px ${sans}`;
  ctx.fillStyle = "rgb(230 0 126 / 0.22)";
  ctx.fillText("THE FUTURE COOKIE", 0, -210);
  ctx.restore();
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

  const veil = ctx.createRadialGradient(540, 420, 80, 540, 540, 620);
  veil.addColorStop(0, "rgb(255 255 255 / 0.03)");
  veil.addColorStop(1, "transparent");
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, SIZE, SIZE);

  const goldGlow = ctx.createRadialGradient(180, 860, 10, 180, 860, 260);
  goldGlow.addColorStop(0, "rgb(224 184 74 / 0.16)");
  goldGlow.addColorStop(1, "transparent");
  ctx.fillStyle = goldGlow;
  ctx.fillRect(0, 0, SIZE, SIZE);

  const vignette = ctx.createRadialGradient(540, 540, 280, 540, 540, 760);
  vignette.addColorStop(0, "transparent");
  vignette.addColorStop(1, "rgb(0 0 0 / 0.38)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, SIZE, SIZE);

  drawBackdrop(ctx, sans);

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 38px ${sans}`;
  ctx.fillText("THE FUTURE COOKIE", 468, 108);
  ctx.fillStyle = "#e6007e";
  ctx.fillText("// 2027", 742, 108);

  const banner = ctx.createLinearGradient(140, 0, 940, 0);
  banner.addColorStop(0, "#f0d27a");
  banner.addColorStop(1, "#c9962e");
  ctx.fillStyle = banner;
  roundRect(ctx, 148, 132, 784, 60, 10);
  ctx.fill();
  drawLock(ctx, 196, 162);
  ctx.fillStyle = "#1a1204";
  ctx.font = `800 24px ${sans}`;
  ctx.fillText(
    many ? FUTURE_COOKIE.card.unlockedMany : FUTURE_COOKIE.card.unlocked,
    568,
    170
  );

  ctx.save();
  ctx.shadowColor = superpower.color;
  ctx.shadowBlur = 28;
  ctx.beginPath();
  ctx.arc(188, 304, 76, 0, Math.PI * 2);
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
  ctx.arc(188, 304, 76, Math.PI * 0.7, Math.PI * 1.35);
  ctx.stroke();
  ctx.restore();
  ctx.drawImage(icon, 144, 260, 88, 88);

  const powerLabel = many
    ? superpowers.map((item) => item.name).join(" · ")
    : superpower.name;
  const powerFit = fitWrapped(
    ctx,
    powerLabel,
    many ? 700 : 640,
    many ? 6 : 1,
    many ? 30 : 70,
    many ? 15 : 24,
    "italic 800",
    sans
  );
  ctx.fillStyle = "#ffffff";
  ctx.font = `italic 800 ${powerFit.size}px ${sans}`;
  ctx.textAlign = "left";
  const powerTop = many ? 268 : 308;
  const powerStep = powerFit.size + (many ? 2 : 4);
  powerFit.lines.forEach((line, index) => {
    ctx.fillText(line, 292, powerTop + index * powerStep);
  });
  const underlineY = powerTop + powerFit.lines.length * powerStep + 6;
  drawBrush(ctx, 292, underlineY, many ? 400 : 430, superpower.color);

  const name = formatDisplayName(personName);
  const oneLineName = fitWrapped(ctx, name, 560, 1, 58, 34, "italic 800", sans);
  ctx.font = `italic 800 ${oneLineName.size}px ${sans}`;
  const nameFitsOneLine =
    oneLineName.lines.join(" ") === name && ctx.measureText(name).width <= 560;
  const nameFit = nameFitsOneLine
    ? oneLineName
    : fitWrapped(ctx, name, 560, 2, 48, 22, "italic 800", sans);
  const nameTop = Math.max(many ? 360 : 392, underlineY + (many ? 26 : 28));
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
  drawCrown(ctx, 800, nameTop - 4);

  const purposeY = nameTop + nameHeight + (many ? 28 : 42);
  ctx.strokeStyle = "#e6007e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(188, purposeY - 8);
  ctx.lineTo(268, purposeY - 8);
  ctx.moveTo(812, purposeY - 8);
  ctx.lineTo(892, purposeY - 8);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 22px ${sans}`;
  ctx.textAlign = "center";
  ctx.fillText(
    many ? FUTURE_COOKIE.card.purposeLabelMany : FUTURE_COOKIE.card.purposeLabel,
    540,
    purposeY
  );

  const paperTop = purposeY + (many ? 12 : 18);
  const paperMaxBottom = many ? 888 : 812;
  let purposeSize: number;
  let purposeLines: string[];
  let lineGap: number;
  if (many) {
    const fitted = fitCommitmentLines(
      ctx,
      superpowers.map((item) => item.commitment),
      600,
      Math.max(120, paperMaxBottom - paperTop - 50),
      sans
    );
    purposeSize = fitted.size;
    purposeLines = fitted.lines;
    lineGap = fitted.gap;
  } else {
    const purposeFit = fitWrapped(
      ctx,
      superpower.commitment,
      580,
      2,
      40,
      20,
      "800",
      sans
    );
    purposeSize = purposeFit.size;
    purposeLines = purposeFit.lines;
    lineGap = 8;
  }
  const paperHeight = many
    ? 28 + purposeLines.length * purposeSize + Math.max(0, purposeLines.length - 1) * lineGap + 18
    : 86 + purposeLines.length * (purposeSize + lineGap);
  drawTornPaper(ctx, 228, paperTop, 660, paperHeight);
  ctx.fillStyle = "#111111";
  ctx.font = `${many ? "700" : "800"} ${purposeSize}px ${sans}`;
  purposeLines.forEach((line, index) => {
    const lineY = many
      ? paperTop + 22 + purposeSize + index * (purposeSize + lineGap)
      : paperTop + 34 + purposeSize + index * (purposeSize + lineGap);
    ctx.fillText(line, 558, lineY);
  });
  if (!many) {
    drawBrush(ctx, 410, paperTop + paperHeight - 24, 240, superpower.color);
  }

  const paperBottom = paperTop + paperHeight;
  const claimY = paperBottom + 46;
  if (!many) {
    ctx.fillStyle = "#ffffff";
    ctx.font = `600 36px ${hand}, cursive`;
    ctx.textAlign = "center";
    ctx.fillText(superpower.claim, 560, claimY);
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
  }

  const cookieShift = many
    ? Math.min(48, Math.max(0, paperBottom - 790))
    : Math.min(36, Math.max(0, paperBottom - 748));
  const cookieScale = many && paperBottom > 800 ? 0.82 : 1;
  drawBrokenCookie(
    ctx,
    cookie,
    62,
    768 + cookieShift,
    196 * cookieScale,
    154 * cookieScale
  );
  drawCrumbs(ctx, cookieShift);

  const pillY = Math.min(
    936,
    Math.max(852, many ? paperBottom + 14 : claimY + 24)
  );
  ctx.strokeStyle = "#e6007e";
  ctx.lineWidth = 3;
  roundRect(ctx, 292, pillY, 656, 54, 27);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 21px ${sans}`;
  ctx.textAlign = "center";
  ctx.fillText(FUTURE_COOKIE.card.together, 620, pillY + 35);

  ctx.textAlign = "left";
  ctx.fillStyle = "#e6007e";
  ctx.font = `800 18px ${sans}`;
  ctx.fillText(FUTURE_COOKIE.hashtags.join("  "), 78, 1004);
  ctx.fillStyle = "rgb(255 255 255 / 0.45)";
  ctx.fillRect(430, 982, 2, 30);
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 18px ${sans}`;
  ctx.fillText(FUTURE_COOKIE.siteLabel, 452, 1004);

  const logoWidth = 156;
  const logoHeight = (logo.height / logo.width) * logoWidth;
  ctx.drawImage(logo, SIZE - 72 - logoWidth, 996 - logoHeight, logoWidth, logoHeight);

  drawFrame(ctx);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error("Esportazione PNG non riuscita"));
    }, "image/png");
  });

  return blob;
}
