// Small canvas drawing helpers shared by every scene painter.
// All coordinates live in the scene space: 800 x 600.

export function fillCircle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function fillEllipse(ctx, x, y, rx, ry, color, rotation = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
}

export function fillRect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function fillRoundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fill();
}

export function fillTriangle(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fill();
}

export function strokeLine(ctx, x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function skyGradient(ctx, top, middle, bottom, height = 600) {
  const g = ctx.createLinearGradient(0, 0, 0, height);
  g.addColorStop(0, top);
  g.addColorStop(0.55, middle);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 800, height);
}

export function drawCloud(ctx, x, y, scale, color) {
  fillEllipse(ctx, x, y, 46 * scale, 20 * scale, color);
  fillEllipse(ctx, x - 34 * scale, y + 6 * scale, 32 * scale, 15 * scale, color);
  fillEllipse(ctx, x + 36 * scale, y + 6 * scale, 34 * scale, 16 * scale, color);
  fillEllipse(ctx, x + 2 * scale, y - 13 * scale, 30 * scale, 17 * scale, color);
}

export function drawBird(ctx, x, y, scale, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.4 * scale;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(x - 11 * scale, y, 11 * scale, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 11 * scale, y, 11 * scale, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
}

export function drawStar(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export function drawPineTree(ctx, x, y, scale, trunk, leaves) {
  fillRect(ctx, x - 5 * scale, y - 26 * scale, 10 * scale, 26 * scale, trunk);
  fillTriangle(ctx, x, y - 118 * scale, x - 34 * scale, y - 58 * scale, x + 34 * scale, y - 58 * scale, leaves);
  fillTriangle(ctx, x, y - 92 * scale, x - 42 * scale, y - 24 * scale, x + 42 * scale, y - 24 * scale, leaves);
}

export function drawLantern(ctx, x, y, glowColor, capColor) {
  const glow = ctx.createRadialGradient(x, y, 2, x, y, 34);
  glow.addColorStop(0, glowColor);
  glow.addColorStop(1, "rgba(255,220,140,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 34, 0, Math.PI * 2);
  ctx.fill();
  fillRoundRect(ctx, x - 9, y - 13, 18, 26, 5, glowColor);
  fillRect(ctx, x - 11, y - 17, 22, 6, capColor);
  fillRect(ctx, x - 11, y + 11, 22, 5, capColor);
}

export function drawWindow(ctx, x, y, w, h, lit, frame) {
  fillRect(ctx, x - 3, y - 3, w + 6, h + 6, frame);
  fillRect(ctx, x, y, w, h, lit ? "#ffd98a" : "#33506b");
  strokeLine(ctx, x + w / 2, y, x + w / 2, y + h, frame, 3);
  strokeLine(ctx, x, y + h / 2, x + w, y + h / 2, frame, 3);
}

export function drawFlag(ctx, x, y, color, flip = 1) {
  strokeLine(ctx, x, y, x, y + 44, "#5b4632", 4);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + 2);
  ctx.quadraticCurveTo(x + 22 * flip, y - 4, x + 40 * flip, y + 6);
  ctx.quadraticCurveTo(x + 22 * flip, y + 14, x, y + 20);
  ctx.closePath();
  ctx.fill();
}
