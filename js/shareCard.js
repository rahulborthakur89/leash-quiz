/* Leash — Playful 1200x675 X-ready PNG share card generator (HTML5 Canvas, localized) */

import { loadDogSvgImage } from "./dogArt.js";
import { getLang, getLocalizedDog, getShareStrings, t } from "./i18n/index.js?v=13";

function loadImageUrl(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth, isCjk = false) {
  if (isCjk) {
    const lines = [];
    let current = "";
    for (const ch of String(text)) {
      const test = current + ch;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = ch;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  const words = String(text).split(" ");
  const lines = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawPaw(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx - r * 0.72, cy - r * 0.45, r * 0.34, 0, Math.PI * 2);
  ctx.arc(cx, cy - r * 0.85, r * 0.34, 0, Math.PI * 2);
  ctx.arc(cx + r * 0.72, cy - r * 0.45, r * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.2, r * 0.72, r * 0.56, 0, 0, Math.PI * 2);
  ctx.fill();
}

export async function renderShareCard(canvas, matchResult, displayName = null, localizedFits = null) {
  if (!canvas || !matchResult) return;
  const lang = getLang();
  const isCjk = lang === "zh";
  const fontFam = isCjk ? '"Noto Sans SC", "Nunito", sans-serif' : '"Nunito", "Noto Sans SC", sans-serif';
  const s = getShareStrings();
  const dog = matchResult.dog?.isHonorary ? matchResult.dog : getLocalizedDog(matchResult.dog);
  const { matchPct, plan } = matchResult;
  const fitLines = localizedFits || matchResult.fitLines;
  const name = (displayName || dog.name).trim() || dog.name;

  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Fallback font fine
    }
  }

  const W = 1200;
  const H = 675;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#FFF9EC";
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = dog.popSoft || "#FCE8E3";
  ctx.beginPath();
  ctx.arc(120, 110, 210, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#DCE7DC";
  ctx.beginPath();
  ctx.arc(1080, 560, 220, 0, Math.PI * 2);
  ctx.fill();

  // Left white mascot card
  drawRoundedRect(ctx, 50, 52, 460, 571, 36);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#ECE2CF";
  ctx.stroke();

  // Match pill
  const badgeTemplate = dog.isHonorary
    ? (dog.isDisguise ? t("honoraryShareDisguiseBadge", { pct: matchPct }) : t("honoraryShareBadge", { pct: matchPct }))
    : s.matchBadge.replace("{pct}", String(matchPct));
  const badgeText = badgeTemplate;
  ctx.font = `800 20px ${fontFam}`;
  const badgeW = ctx.measureText(badgeText).width + 44;
  const badgeX = 50 + (460 - badgeW) / 2;
  drawRoundedRect(ctx, badgeX, 82, badgeW, 44, 22);
  ctx.fillStyle = dog.isDisguise ? "#EAB03E" : (dog.popColor || "#E1644B");
  ctx.fill();
  ctx.fillStyle = dog.isDisguise ? "#1E3B2E" : "#FFFFFF";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, badgeX + 22, 105);

  try {
    if (dog.isHonorary && dog.image) {
      const img = await loadImageUrl(dog.image);
      const px = 115;
      const py = 148;
      const ps = 330;
      ctx.save();
      drawRoundedRect(ctx, px, py, ps, ps, 28);
      ctx.clip();
      ctx.drawImage(img, px, py, ps, ps);
      if (dog.isDisguise && dog.disguisedLabel) {
        ctx.translate(px + ps * 0.5, py + ps * 0.692);
        ctx.rotate(-0.044);
        ctx.font = `900 15px ${fontFam}`;
        ctx.fillStyle = "#3D2C1C";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(dog.disguisedLabel, 0, 0, ps * 0.23);
      }
      ctx.restore();
    } else {
      const img = await loadDogSvgImage(dog.id, "waiting");
      ctx.drawImage(img, 105, 146, 350, 326);
    }
  } catch {
    // Graceful skip
  }

  // Trait pills
  let tx = 86;
  ctx.font = `800 17px ${fontFam}`;
  for (const chip of (dog.traitChips || []).slice(0, 2)) {
    const cw = ctx.measureText(chip).width + 30;
    if (tx + cw > 480) break;
    drawRoundedRect(ctx, tx, 498, cw, 38, 19);
    ctx.fillStyle = "#DCE7DC";
    ctx.fill();
    ctx.fillStyle = "#214132";
    ctx.fillText(chip, tx + 15, 518);
    tx += cw + 10;
  }

  ctx.fillStyle = "#767D73";
  ctx.font = `800 18px ${fontFam}`;
  ctx.textBaseline = "top";
  ctx.fillText(`${dog.breed}  ·  ${dog.age}`, 90, 562);

  // Right column
  const colX = 556;
  const colW = W - colX - 58;

  ctx.fillStyle = dog.popColor || "#E1644B";
  ctx.font = `900 18px ${fontFam}`;
  ctx.fillText(s.eyebrow, colX, 66);

  ctx.fillStyle = "#1E3B2E";
  ctx.font = `900 80px ${fontFam}`;
  ctx.fillText(name, colX, 94);

  ctx.fillStyle = "#4B554C";
  ctx.font = `700 23px ${fontFam}`;
  const qLines = wrapText(ctx, `“${dog.bubbleQuote}”`, colW, isCjk);
  let y = 198;
  for (const line of qLines.slice(0, 2)) {
    ctx.fillText(line, colX, y);
    y += 32;
  }

  // Forest-green "Why you two fit" card
  const boxY = 278;
  drawRoundedRect(ctx, colX, boxY, colW, 196, 28);
  ctx.fillStyle = "#214132";
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = `900 22px ${fontFam}`;
  ctx.fillText(s.whyTitle, colX + 28, boxY + 26);

  let py = boxY + 72;
  ctx.font = `700 19px ${fontFam}`;
  for (const fit of fitLines.slice(0, 2)) {
    drawPaw(ctx, colX + 38, py + 11, 9, "#EAB03E");
    ctx.fillStyle = "#F4F1E6";
    const lines = wrapText(ctx, fit, colW - 88, isCjk);
    for (const line of lines.slice(0, 2)) {
      ctx.fillText(line, colX + 60, py);
      py += 26;
    }
    py += 10;
  }

  // Honey daily routine pill box
  drawRoundedRect(ctx, colX, 496, colW, 74, 22);
  ctx.fillStyle = "#F3E4C3";
  ctx.fill();
  ctx.fillStyle = "#844E12";
  ctx.font = `800 20px ${fontFam}`;
  const dailyStr = s.dailyLabel
    .replace("{am}", String(plan.morningMin))
    .replace("{pm}", String(plan.eveningMin))
    .replace("{steps}", plan.dailySteps.toLocaleString());
  const dLines = wrapText(ctx, dailyStr, colW - 44, isCjk);
  ctx.fillText(dLines[0] || dailyStr, colX + 22, 522);

  // Footer branding
  drawPaw(ctx, colX + 14, 606, 11, "#214132");
  ctx.fillStyle = "#1E3B2E";
  ctx.font = `900 26px ${fontFam}`;
  ctx.fillText("Leash", colX + 36, 592);

  ctx.fillStyle = "#767D73";
  ctx.font = `700 18px ${fontFam}`;
  ctx.fillText(s.footerTag, colX + 124, 598);
}

export function buildShareCaption(matchResult, displayName = null, siteUrl = "") {
  const s = getShareStrings();
  const dog = matchResult.dog?.isHonorary ? matchResult.dog : getLocalizedDog(matchResult.dog);
  const { matchPct, plan } = matchResult;
  const name = (displayName || dog.name).trim() || dog.name;
  const lineMatch = s.captionMatch
    .replace("{name}", name)
    .replace("{breed}", dog.breed)
    .replace("{pct}", String(matchPct));
  const lineDeal = s.captionDeal
    .replace("{am}", String(plan.morningMin))
    .replace("{pm}", String(plan.eveningMin));
  const tail = siteUrl ? `\n\n${s.captionTail}\n${siteUrl}` : `\n\n${s.captionTail}`;
  return `${dog.shareHook}\n\n${lineMatch}\n${lineDeal}${tail}`;
}

export function buildReplyText(matchResult, displayName = null) {
  const s = getShareStrings();
  const dog = matchResult.dog?.isHonorary ? matchResult.dog : getLocalizedDog(matchResult.dog);
  const { matchPct, plan } = matchResult;
  const name = (displayName || dog.name).trim() || dog.name;
  const template = s.replyTemplate || "I got {name} ({breed}, {pct}% match) — {am}m AM + {pm}m PM walks 🐾";
  return template
    .replace("{name}", name)
    .replace("{breed}", dog.breed)
    .replace("{pct}", String(matchPct))
    .replace("{am}", String(plan.morningMin))
    .replace("{pm}", String(plan.eveningMin));
}

export function downloadCanvasPng(canvas, filename) {
  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function canvasToPngBlob(canvas) {
  return new Promise((resolve, reject) => {
    if (!canvas || typeof canvas.toBlob !== "function") {
      reject(new Error("Canvas toBlob unavailable"));
      return;
    }
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Failed to export PNG"));
    }, "image/png");
  });
}
