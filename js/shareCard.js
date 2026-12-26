/* Leash — Playful 1200x675 X-ready PNG share card generator (HTML5 Canvas) */

import { loadDogSvgImage } from "./dogArt.js";

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(" ");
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

export async function renderShareCard(canvas, matchResult, displayName = null) {
  if (!canvas || !matchResult) return;
  const { dog, matchPct, plan, fitLines } = matchResult;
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

  // Warm butter-cream background
  ctx.fillStyle = "#FFF9EC";
  ctx.fillRect(0, 0, W, H);

  // Playful soft corner circles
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

  // Match pill top-center inside left card
  const badgeText = `${matchPct}% MATCH`;
  ctx.font = '800 20px "Nunito", sans-serif';
  const badgeW = ctx.measureText(badgeText).width + 44;
  const badgeX = 50 + (460 - badgeW) / 2;
  drawRoundedRect(ctx, badgeX, 82, badgeW, 44, 22);
  ctx.fillStyle = dog.popColor || "#E1644B";
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, badgeX + 22, 105);

  // Mascot SVG drawn crisply onto canvas
  try {
    const img = await loadDogSvgImage(dog.id, "waiting");
    ctx.drawImage(img, 105, 146, 350, 326);
  } catch {
    // Graceful skip
  }

  // Trait pills bottom of left card
  let tx = 86;
  ctx.font = '800 17px "Nunito", sans-serif';
  for (const chip of (dog.traitChips || []).slice(0, 2)) {
    const cw = ctx.measureText(chip).width + 30;
    drawRoundedRect(ctx, tx, 498, cw, 38, 19);
    ctx.fillStyle = "#DCE7DC";
    ctx.fill();
    ctx.fillStyle = "#214132";
    ctx.fillText(chip, tx + 15, 518);
    tx += cw + 10;
  }

  // Breed line
  ctx.fillStyle = "#767D73";
  ctx.font = '800 18px "Nunito", sans-serif';
  ctx.textBaseline = "top";
  ctx.fillText(`${dog.breed}  ·  ${dog.age}`, 90, 562);

  // Right column
  const colX = 556;
  const colW = W - colX - 58;

  ctx.fillStyle = dog.popColor || "#E1644B";
  ctx.font = '900 18px "Nunito", sans-serif';
  ctx.fillText("WHICH DOG WOULD ADOPT YOU?", colX, 66);

  ctx.fillStyle = "#1E3B2E";
  ctx.font = '900 84px "Nunito", sans-serif';
  ctx.fillText(name, colX, 94);

  // Quote bubble
  ctx.fillStyle = "#4B554C";
  ctx.font = '700 24px "Nunito", sans-serif';
  const qLines = wrapText(ctx, `“${dog.bubbleQuote}”`, colW);
  let y = 198;
  for (const line of qLines.slice(0, 2)) {
    ctx.fillText(line, colX, y);
    y += 32;
  }

  // Forest-green "Why you two fit" card with golden paw bullets
  const boxY = 278;
  drawRoundedRect(ctx, colX, boxY, colW, 196, 28);
  ctx.fillStyle = "#214132";
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = '900 22px "Nunito", sans-serif';
  ctx.fillText("Why you two fit", colX + 28, boxY + 26);

  let py = boxY + 72;
  ctx.font = '700 20px "Nunito", sans-serif';
  for (const fit of fitLines.slice(0, 2)) {
    drawPaw(ctx, colX + 38, py + 11, 9, "#EAB03E");
    ctx.fillStyle = "#F4F1E6";
    const lines = wrapText(ctx, fit, colW - 88);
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
  ctx.font = '800 22px "Nunito", sans-serif';
  ctx.fillText(
    `Daily deal: ${plan.morningMin} min AM  +  ${plan.eveningMin} min PM  (~${plan.dailySteps.toLocaleString()} steps)`,
    colX + 24,
    520
  );

  // Footer branding
  drawPaw(ctx, colX + 14, 606, 11, "#214132");
  ctx.fillStyle = "#1E3B2E";
  ctx.font = '900 26px "Nunito", sans-serif';
  ctx.fillText("Leash", colX + 36, 592);

  ctx.fillStyle = "#767D73";
  ctx.font = '700 19px "Nunito", sans-serif';
  ctx.fillText("The dog you can't have yet →", colX + 124, 598);
}

export function buildShareCaption(matchResult, displayName = null, siteUrl = "") {
  const { dog, matchPct, plan } = matchResult;
  const name = (displayName || dog.name).trim() || dog.name;
  const tail = siteUrl ? `\n\nWhich dog would adopt you?\n${siteUrl}` : `\n\nWhich dog would adopt you?`;
  return `${dog.shareHook}\n\nMatch: ${name} (${dog.breed}) — ${matchPct}%\nMy daily deal: ${plan.morningMin}m morning + ${plan.eveningMin}m evening walk.${tail}`;
}

export function downloadCanvasPng(canvas, filename) {
  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
