// Three original hand-drawn scenes, each painted twice: once plain and
// once with a set of small changes switched on. A difference is just an
// id in a Set; the painters ask `changed(id)` before drawing that detail.

import {
  fillCircle, fillEllipse, fillRect, fillRoundRect, fillTriangle,
  strokeLine, skyGradient, drawCloud, drawBird, drawStar,
  drawPineTree, drawLantern, drawWindow, drawFlag,
} from "./shapes.js";

export const DIFFS = {
  "h-flag":     { x: 118, y: 128, r: 42, label: "The lighthouse flag changed colour" },
  "h-suncloud": { x: 640, y: 105, r: 58, label: "A cloud is nibbling the sun" },
  "h-gull":     { x: 392, y: 128, r: 42, label: "One gull flew away" },
  "h-sail":     { x: 548, y: 322, r: 56, label: "The big sail swapped its stripe" },
  "h-window":   { x: 386, y: 338, r: 40, label: "A cottage window went dark" },
  "h-lantern":  { x: 604, y: 492, r: 42, label: "The dock lantern turned green" },
  "h-crate":    { x: 176, y: 532, r: 46, label: "A crate vanished from the dock" },
  "h-boat":     { x: 252, y: 466, r: 54, label: "The little boat was repainted" },
  "h-roof":     { x: 492, y: 300, r: 48, label: "A roof changed its tiles" },
  "h-buoy":     { x: 688, y: 512, r: 42, label: "The buoy lost its stripes" },
  "h-cat":      { x: 438, y: 548, r: 42, label: "The dock cat slipped away" },
  "h-lamp":     { x: 98,  y: 168, r: 40, label: "The lighthouse lamp dimmed" },

  "g-awning":   { x: 196, y: 268, r: 56, label: "The market awning changed stripes" },
  "g-sunflower":{ x: 716, y: 386, r: 46, label: "A sunflower lost its face" },
  "g-butterfly":{ x: 512, y: 196, r: 42, label: "The butterfly changed wings" },
  "g-pot":      { x: 330, y: 486, r: 44, label: "A flower pot wandered off" },
  "g-birdhouse":{ x: 612, y: 252, r: 44, label: "The birdhouse roof was repainted" },
  "g-bee":      { x: 430, y: 320, r: 40, label: "The bee went home early" },
  "g-can":      { x: 118, y: 508, r: 44, label: "The watering can turned purple" },
  "g-apples":   { x: 676, y: 168, r: 54, label: "The apples ripened overnight" },
  "g-bunting":  { x: 398, y: 158, r: 52, label: "The bunting lost a flag" },
  "g-stone":    { x: 470, y: 544, r: 44, label: "A stepping stone sank" },
  "g-lantern":  { x: 268, y: 356, r: 40, label: "The stall lantern went out" },
  "g-cloud":    { x: 300, y: 84,  r: 56, label: "A cloud grew a second head" },

  "o-moon":     { x: 662, y: 96,  r: 56, label: "The moon took a bite of itself" },
  "o-comet":    { x: 190, y: 104, r: 58, label: "The comet slipped away" },
  "o-window":   { x: 614, y: 392, r: 42, label: "The cabin window lit up" },
  "o-lantern":  { x: 452, y: 500, r: 42, label: "A path lantern turned blue" },
  "o-owl":      { x: 106, y: 300, r: 44, label: "The owl left its branch" },
  "o-star":     { x: 452, y: 120, r: 44, label: "A new bright star appeared" },
  "o-dome":     { x: 300, y: 252, r: 58, label: "The dome stripe changed colour" },
  "o-satellite":{ x: 540, y: 176, r: 48, label: "The satellite swapped a panel" },
  "o-door":     { x: 300, y: 438, r: 42, label: "The observatory door was repainted" },
  "o-pine":     { x: 726, y: 452, r: 50, label: "A little pine sprang up" },
  "o-scope":    { x: 520, y: 468, r: 48, label: "The little telescope tilted" },
  "o-sign":     { x: 168, y: 496, r: 42, label: "The star sign flipped its arrow" },
};

export const LEVELS = [
  { name: "Harbor Dawn", scene: "harbor", variant: 0, seconds: 150,
    diffs: ["h-flag", "h-gull", "h-sail", "h-window", "h-lantern", "h-crate", "h-cat"],
    tip: "Flags, sails, windows, gulls and lanterns all like to wander." },
  { name: "Garden Market", scene: "garden", variant: 0, seconds: 150,
    diffs: ["g-awning", "g-butterfly", "g-pot", "g-can", "g-apples", "g-bunting", "g-lantern", "g-cloud"],
    tip: "The market is busy — awnings and apples hide the sneaky ones." },
  { name: "Observatory Night", scene: "observatory", variant: 0, seconds: 145,
    diffs: ["o-moon", "o-comet", "o-window", "o-owl", "o-dome", "o-satellite", "o-door", "o-lantern", "o-sign"],
    tip: "Starlight is dim. Sweep the sky first, then the path." },
  { name: "Harbor Dusk", scene: "harbor", variant: 1, seconds: 140,
    diffs: ["h-flag", "h-suncloud", "h-gull", "h-sail", "h-window", "h-lantern", "h-boat", "h-roof", "h-buoy", "h-lamp"],
    tip: "Same harbor, deeper light, ten quiet changes." },
  { name: "Garden After Rain", scene: "garden", variant: 1, seconds: 135,
    diffs: ["g-awning", "g-sunflower", "g-butterfly", "g-pot", "g-birdhouse", "g-bee", "g-can", "g-apples", "g-bunting", "g-stone", "g-cloud"],
    tip: "Everything glistens. The bee and the stone are the hard ones." },
  { name: "Comet Watch", scene: "observatory", variant: 1, seconds: 130,
    diffs: ["o-moon", "o-comet", "o-window", "o-lantern", "o-owl", "o-star", "o-dome", "o-satellite", "o-door", "o-pine", "o-scope", "o-sign"],
    tip: "Twelve changes under the comet. Trust the sweep, not the glance." },
];

export function drawScene(ctx, level, changedIds) {
  const changed = (id) => changedIds.has(id);
  if (level.scene === "harbor") paintHarbor(ctx, level.variant, changed);
  else if (level.scene === "garden") paintGarden(ctx, level.variant, changed);
  else paintObservatory(ctx, level.variant, changed);
}

// ---------------------------------------------------------------- harbor

function paintHarbor(ctx, variant, changed) {
  const dusk = variant === 1;
  skyGradient(ctx, dusk ? "#3d4a7a" : "#7ec3e8", dusk ? "#c96f4a" : "#bfe3f2", dusk ? "#f2a65a" : "#fdeecb", 392);
  // sun and its nibbling cloud
  fillCircle(ctx, 640, 105, 58, dusk ? "rgba(255,170,90,.35)" : "rgba(255,225,140,.4)");
  fillCircle(ctx, 640, 105, 42, dusk ? "#ff9e57" : "#ffd94d");
  if (changed("h-suncloud")) drawCloud(ctx, 612, 92, 0.85, dusk ? "#8a5a6b" : "#ffffff");
  drawCloud(ctx, 212, 78, 1, dusk ? "#7a5a72" : "#ffffff");
  drawCloud(ctx, 452, 56, 0.75, dusk ? "#8a6480" : "#f4fbff");
  drawCloud(ctx, 716, 196, 0.7, dusk ? "#7a5a72" : "#ffffff");
  // gulls
  drawBird(ctx, 300, 150, 1, "#33506b");
  if (!changed("h-gull")) drawBird(ctx, 392, 128, 1.15, "#33506b");
  drawBird(ctx, 486, 168, 0.85, "#33506b");
  drawBird(ctx, 170, 196, 0.8, "#33506b");
  // far hills
  ctx.fillStyle = dusk ? "#4a4468" : "#6f9db8";
  ctx.beginPath();
  ctx.moveTo(0, 392); ctx.lineTo(150, 300); ctx.lineTo(300, 368); ctx.lineTo(470, 292);
  ctx.lineTo(620, 362); ctx.lineTo(800, 308); ctx.lineTo(800, 392); ctx.closePath(); ctx.fill();
  // sea (clipped below the horizon so the sky stays dawn-lit)
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 392, 800, 208); ctx.clip();
  skyGradient(ctx, dusk ? "#2e4a6b" : "#3f8fb5", dusk ? "#27405e" : "#2f7ba3", dusk ? "#1d3249" : "#256b8f", 600);
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % 780 + 10;
    const y = 404 + ((i * 67) % 150);
    strokeLine(ctx, x, y, x + 26 + (i % 4) * 8, y, "rgba(255,255,255,.35)", 3);
  }
  // sun path on the water
  for (let i = 0; i < 9; i++) {
    const y = 402 + i * 18;
    const w = 30 + i * 9;
    strokeLine(ctx, 640 - w / 2 + (i % 3) * 8, y, 640 + w / 2, y, dusk ? "rgba(255,170,90,.55)" : "rgba(255,225,140,.55)", 5);
  }
  ctx.restore();

  paintLighthouse(ctx, changed);
  paintHarborHouses(ctx, dusk, changed);
  paintBigBoat(ctx, changed);
  paintSmallBoat(ctx, changed);
  // buoy
  fillTriangle(ctx, 688, 478, 664, 524, 712, 524, changed("h-buoy") ? "#e8e2d2" : "#d64541");
  if (!changed("h-buoy")) fillRect(ctx, 672, 500, 32, 10, "#ffffff");
  fillEllipse(ctx, 688, 528, 34, 7, "rgba(255,255,255,.4)");

  // dock foreground
  fillRect(ctx, 0, 534, 800, 66, "#8a6544");
  for (let x = 0; x < 800; x += 64) strokeLine(ctx, x, 534, x, 600, "#6f4f33", 4);
  strokeLine(ctx, 0, 536, 800, 536, "#a67c52", 5);
  for (const px of [60, 330, 760]) fillRect(ctx, px, 500, 14, 52, "#6f4f33");
  // crates
  paintCrate(ctx, 108, 496, "#c99a5b");
  if (!changed("h-crate")) paintCrate(ctx, 158, 502, "#b8894a");
  paintCrate(ctx, 132, 458, "#d9ad6d");
  // barrels and rope coil
  fillRoundRect(ctx, 700, 500, 40, 44, 8, "#7a5636");
  strokeLine(ctx, 700, 514, 740, 514, "#5b4632", 4);
  strokeLine(ctx, 700, 530, 740, 530, "#5b4632", 4);
  ctx.strokeStyle = "#d9c08a"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(560, 562, 34, 11, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(560, 558, 22, 7, 0, 0, Math.PI * 2); ctx.stroke();
  // dock lanterns on posts
  fillRect(ctx, 356, 486, 8, 58, "#5b4632");
  drawLantern(ctx, 360, 476, "#ffd98a", "#33506b");
  fillRect(ctx, 600, 492, 8, 52, "#5b4632");
  drawLantern(ctx, 604, 482, changed("h-lantern") ? "#8fe8a8" : "#ffd98a", "#33506b");
  // the dock cat
  if (!changed("h-cat")) paintCat(ctx, 438, 548, "#3a3f4a");
}

function paintLighthouse(ctx, changed) {
  fillEllipse(ctx, 98, 402, 86, 20, "#5d7a5e");
  ctx.fillStyle = "#f6f1e2";
  ctx.beginPath();
  ctx.moveTo(72, 398); ctx.lineTo(84, 196); ctx.lineTo(114, 196); ctx.lineTo(126, 398);
  ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(72, 398); ctx.lineTo(84, 196); ctx.lineTo(114, 196); ctx.lineTo(126, 398);
  ctx.closePath(); ctx.clip();
  fillRect(ctx, 66, 238, 66, 34, "#d64541");
  fillRect(ctx, 66, 316, 66, 34, "#d64541");
  ctx.restore();
  drawWindow(ctx, 92, 282, 15, 20, true, "#33506b");
  fillRect(ctx, 78, 182, 42, 16, "#33506b");
  fillRect(ctx, 84, 152, 30, 32, changed("h-lamp") ? "#8aa0b2" : "#ffe28a");
  strokeLine(ctx, 99, 152, 99, 184, "#33506b", 4);
  fillTriangle(ctx, 74, 154, 124, 154, 99, 122, "#b03a36");
  drawFlag(ctx, 99, 104, changed("h-flag") ? "#1fa8a0" : "#d64541");
  fillRoundRect(ctx, 88, 356, 22, 42, 9, "#33506b");
}

function paintHarborHouses(ctx, dusk, changed) {
  const houses = [
    { x: 236, w: 104, h: 84, wall: "#f2d8a7", roof: "#b0563a" },
    { x: 352, w: 96, h: 100, wall: "#f6ead2", roof: "#7a8ba0" },
    { x: 456, w: 104, h: 88, wall: "#eec9a3", roof: changed("h-roof") ? "#3f7a6b" : "#b0563a" },
  ];
  for (const h of houses) {
    const top = 394 - h.h;
    fillRect(ctx, h.x, top, h.w, h.h, h.wall);
    fillTriangle(ctx, h.x - 10, top + 4, h.x + h.w + 10, top + 4, h.x + h.w / 2, top - 44, h.roof);
    fillRect(ctx, h.x + h.w - 26, top - 38, 14, 30, "#9a8a7a");
  }
  drawWindow(ctx, 262, 336, 22, 26, true, "#5b4632");
  drawWindow(ctx, 302, 336, 22, 26, false, "#5b4632");
  drawWindow(ctx, 376, 324, 22, 26, !changed("h-window"), "#5b4632");
  drawWindow(ctx, 410, 356, 20, 24, true, "#5b4632");
  drawWindow(ctx, 482, 332, 22, 26, true, "#5b4632");
  drawWindow(ctx, 520, 332, 22, 26, false, "#5b4632");
  fillRoundRect(ctx, 278, 356, 24, 38, 10, "#7a4b2a");
  fillRoundRect(ctx, 494, 356, 24, 38, 10, "#33506b");
  if (dusk) for (const x of [250, 440, 566]) drawLantern(ctx, x, 386, "#ffd98a", "#5b4632");
}

function paintBigBoat(ctx, changed) {
  strokeLine(ctx, 548, 448, 548, 238, "#5b4632", 7);
  // main sail with its stripe
  ctx.fillStyle = "#fff8e6";
  ctx.beginPath();
  ctx.moveTo(556, 248); ctx.lineTo(556, 432); ctx.lineTo(648, 432);
  ctx.quadraticCurveTo(600, 340, 556, 248); ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(556, 248); ctx.lineTo(556, 432); ctx.lineTo(648, 432);
  ctx.quadraticCurveTo(600, 340, 556, 248); ctx.closePath(); ctx.clip();
  fillRect(ctx, 550, 322, 110, 30, changed("h-sail") ? "#1fa8a0" : "#d64541");
  ctx.restore();
  // jib
  ctx.fillStyle = "#f2e3c2";
  ctx.beginPath();
  ctx.moveTo(540, 262); ctx.lineTo(540, 432); ctx.lineTo(466, 432);
  ctx.quadraticCurveTo(505, 345, 540, 262); ctx.closePath(); ctx.fill();
  drawFlag(ctx, 548, 222, "#ffd94d");
  // hull
  ctx.fillStyle = "#8a4b2f";
  ctx.beginPath();
  ctx.moveTo(452, 438); ctx.lineTo(664, 438); ctx.lineTo(632, 482); ctx.lineTo(486, 482);
  ctx.closePath(); ctx.fill();
  fillRect(ctx, 452, 438, 212, 12, "#a65f3a");
  for (const x of [500, 548, 596]) fillCircle(ctx, x, 462, 9, "#ffd98a");
  fillEllipse(ctx, 558, 492, 104, 9, "rgba(255,255,255,.35)");
}

function paintSmallBoat(ctx, changed) {
  strokeLine(ctx, 252, 468, 252, 392, "#5b4632", 5);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(258, 400); ctx.lineTo(258, 460); ctx.lineTo(310, 460);
  ctx.quadraticCurveTo(284, 428, 258, 400); ctx.closePath(); ctx.fill();
  ctx.fillStyle = changed("h-boat") ? "#7a5fb0" : "#1fa8a0";
  ctx.beginPath();
  ctx.moveTo(196, 464); ctx.lineTo(316, 464); ctx.lineTo(294, 494); ctx.lineTo(220, 494);
  ctx.closePath(); ctx.fill();
  fillEllipse(ctx, 256, 502, 66, 7, "rgba(255,255,255,.35)");
}

function paintCrate(ctx, x, y, color) {
  fillRect(ctx, x, y, 44, 40, color);
  ctx.strokeStyle = "#8a6544"; ctx.lineWidth = 4;
  ctx.strokeRect(x + 2, y + 2, 40, 36);
  strokeLine(ctx, x, y, x + 44, y + 40, "#8a6544", 3);
  strokeLine(ctx, x + 44, y, x, y + 40, "#8a6544", 3);
}

function paintCat(ctx, x, y, color) {
  fillEllipse(ctx, x, y + 12, 24, 15, color);
  fillCircle(ctx, x + 20, y - 2, 13, color);
  fillTriangle(ctx, x + 10, y - 12, x + 16, y - 24, x + 20, y - 10, color);
  fillTriangle(ctx, x + 22, y - 12, x + 30, y - 22, x + 32, y - 8, color);
  ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 22, y + 14);
  ctx.quadraticCurveTo(x - 42, y + 6, x - 36, y - 14);
  ctx.stroke();
  fillCircle(ctx, x + 24, y - 4, 2.4, "#ffd98a");
}

// ---------------------------------------------------------------- garden

function paintGarden(ctx, variant, changed) {
  const rainy = variant === 1;
  skyGradient(ctx, rainy ? "#7fa8c9" : "#8fd0f2", rainy ? "#b8d2e2" : "#cdeffb", rainy ? "#e8f0e4" : "#fdf3d0", 430);
  fillCircle(ctx, 112, 92, 52, "rgba(255,225,140,.4)");
  fillCircle(ctx, 112, 92, 38, "#ffd94d");
  drawCloud(ctx, 300, 84, 1, "#ffffff");
  if (changed("g-cloud")) drawCloud(ctx, 352, 62, 0.8, "#ffffff");
  drawCloud(ctx, 560, 64, 0.8, "#f4fbff");
  drawCloud(ctx, 716, 128, 0.65, "#ffffff");
  drawBird(ctx, 452, 140, 0.9, "#33506b");
  drawBird(ctx, 640, 196, 0.75, "#33506b");
  // hills and lawn
  fillEllipse(ctx, 170, 470, 360, 130, rainy ? "#6fae6b" : "#8fce7a");
  fillEllipse(ctx, 660, 480, 380, 140, rainy ? "#5f9e5e" : "#7cc46a");
  fillRect(ctx, 0, 452, 800, 148, rainy ? "#69a862" : "#86c96f");
  // bunting between two poles
  strokeLine(ctx, 292, 118, 292, 250, "#8a6544", 6);
  strokeLine(ctx, 506, 118, 506, 250, "#8a6544", 6);
  ctx.strokeStyle = "#5b4632"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(292, 122); ctx.quadraticCurveTo(399, 176, 506, 122); ctx.stroke();
  const flagColors = ["#d64541", "#ffd94d", "#1fa8a0", "#f28c28", "#7a5fb0", "#d64541", "#ffd94d"];
  for (let i = 0; i < 7; i++) {
    if (changed("g-bunting") && i === 3) continue;
    const t = (i + 0.5) / 7;
    const x = 292 + t * 214;
    const y = 122 + Math.sin(t * Math.PI) * 40;
    fillTriangle(ctx, x - 13, y, x + 13, y, x, y + 30, flagColors[i]);
  }
  paintMarketStall(ctx, 96, changed, rainy);
  paintMarketStall(ctx, 330, changed, rainy, true);
  paintAppleTree(ctx, changed);
  // fence
  for (let x = 16; x < 800; x += 52) {
    fillRect(ctx, x, 428, 12, 52, "#e8dcc0");
    fillTriangle(ctx, x, 428, x + 12, 428, x + 6, 414, "#e8dcc0");
  }
  fillRect(ctx, 0, 442, 800, 8, "#d9cba8");
  fillRect(ctx, 0, 464, 800, 8, "#d9cba8");
  // stepping stones
  const stones = [[396, 520], [440, 544], [492, 522], [540, 550], [596, 526]];
  stones.forEach(([x, y], i) => {
    if (changed("g-stone") && i === 2) return;
    fillEllipse(ctx, x, y, 30, 13, "#cbbfa5");
    fillEllipse(ctx, x - 6, y - 3, 18, 7, "#ddd2ba");
  });
  // flower rows
  const petals = ["#e85d75", "#ffd94d", "#f28c28", "#ffffff", "#b07fe8"];
  for (let i = 0; i < 26; i++) {
    const x = 24 + ((i * 61) % 752);
    const y = 512 + ((i * 37) % 72);
    if (x > 370 && x < 640 && y > 505 && y < 565) continue;
    paintFlower(ctx, x, y, petals[i % petals.length], 0.9 + (i % 3) * 0.25);
  }
  // sunflowers by the tree
  paintSunflower(ctx, 716, 430, changed("g-sunflower"));
  paintSunflower(ctx, 758, 446, false);
  paintSunflower(ctx, 676, 452, false);
  // pots
  paintPot(ctx, 250, 492, "#d64541");
  if (!changed("g-pot")) paintPot(ctx, 330, 486, "#f28c28");
  paintPot(ctx, 150, 540, "#b07fe8");
  // watering can
  paintWateringCan(ctx, 118, 508, changed("g-can") ? "#7a5fb0" : "#1fa8a0");
  // butterfly and bee
  paintButterfly(ctx, 512, 196, changed("g-butterfly") ? "#1fa8a0" : "#e85d75");
  if (!changed("g-bee")) paintBee(ctx, 430, 320);
  if (rainy) {
    ctx.strokeStyle = "rgba(120,170,220,.5)"; ctx.lineWidth = 2.4;
    for (let i = 0; i < 60; i++) {
      const x = (i * 137) % 800;
      const y = (i * 89) % 560;
      strokeLine(ctx, x, y, x - 7, y + 22, "rgba(120,170,220,.5)", 2.4);
    }
  }
}

function paintMarketStall(ctx, x, changed, rainy, second = false) {
  const awningA = second ? "#1fa8a0" : "#d64541";
  const awningB = changed("g-awning") && !second ? "#ffd94d" : "#fff8e6";
  fillRect(ctx, x + 8, 300, 10, 150, "#8a6544");
  fillRect(ctx, x + 182, 300, 10, 150, "#8a6544");
  fillRect(ctx, x, 392, 200, 58, "#a67c52");
  fillRect(ctx, x, 392, 200, 12, "#c99a5b");
  // goods on the counter
  const goods = second ? ["#f28c28", "#e85d75", "#ffd94d"] : ["#d64541", "#8fce7a", "#f2a65a"];
  goods.forEach((c, i) => {
    fillRoundRect(ctx, x + 18 + i * 62, 362, 52, 32, 6, "#c99a5b");
    for (let j = 0; j < 4; j++) fillCircle(ctx, x + 30 + i * 62 + j * 13, 362, 9, c);
  });
  // striped awning
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? awningA : awningB;
    ctx.beginPath();
    ctx.moveTo(x - 8 + i * 27, 300);
    ctx.lineTo(x + 19 + i * 27, 300);
    ctx.lineTo(x + 34 + i * 24, 238);
    ctx.lineTo(x + 10 + i * 24, 238);
    ctx.closePath(); ctx.fill();
    fillCircle(ctx, x + 5 + i * 27, 302, 13, i % 2 === 0 ? awningA : awningB);
  }
  if (!second) {
    strokeLine(ctx, x + 172, 306, x + 172, 338, "#5b4632", 3);
    if (changed("g-lantern")) fillRoundRect(ctx, x + 163, 340, 18, 26, 5, "#8aa0b2");
    else drawLantern(ctx, x + 172, 352, "#ffd98a", "#5b4632");
  }
  if (rainy) fillEllipse(ctx, x + 100, 462, 90, 10, "rgba(140,190,230,.55)");
}

function paintAppleTree(ctx, changed) {
  fillRect(ctx, 664, 300, 26, 150, "#7a5636");
  strokeLine(ctx, 677, 330, 616, 262,  "#7a5636", 14);
  strokeLine(ctx, 677, 318, 742, 252, "#7a5636", 14);
  for (const [x, y, r] of [[677, 196, 96], [600, 238, 62], [752, 236, 64], [677, 268, 74]]) {
    fillCircle(ctx, x, y, r, "#4e9e52");
  }
  for (const [x, y, r] of [[640, 168, 52], [716, 178, 48], [677, 228, 56]]) {
    fillCircle(ctx, x, y, r, "#63b868");
  }
  const apples = [[622, 206], [664, 156], [712, 150], [744, 214], [690, 226], [640, 262], [728, 268], [676, 196]];
  for (const [x, y] of apples) fillCircle(ctx, x, y, 11, changed("g-apples") ? "#d64541" : "#a8d86b");
  // birdhouse on a branch
  strokeLine(ctx, 612, 268, 612, 292, "#5b4632", 4);
  fillRect(ctx, 590, 292, 44, 42, "#f2d8a7");
  fillTriangle(ctx, 584, 294, 640, 294, 612, 264, changed("g-birdhouse") ? "#1fa8a0" : "#d64541");
  fillCircle(ctx, 612, 312, 9, "#33506b");
  strokeLine(ctx, 600, 330, 624, 330, "#8a6544", 4);
}

function paintFlower(ctx, x, y, color, scale) {
  strokeLine(ctx, x, y + 16 * scale, x, y, "#4e9e52", 3);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    fillCircle(ctx, x + Math.cos(a) * 8 * scale, y + Math.sin(a) * 8 * scale, 6.5 * scale, color);
  }
  fillCircle(ctx, x, y, 5 * scale, "#ffd94d");
}

function paintSunflower(ctx, x, y, faceless) {
  strokeLine(ctx, x, y + 62, x, y, "#4e9e52", 6);
  fillEllipse(ctx, x - 16, y + 34, 18, 8, "#63b868", -0.6);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    fillEllipse(ctx, x + Math.cos(a) * 26, y + Math.sin(a) * 26, 15, 8, "#ffd94d", a);
  }
  fillCircle(ctx, x, y, 21, faceless ? "#f7e8c3" : "#7a4b2a");
  if (!faceless) for (let i = 0; i < 9; i++) fillCircle(ctx, x - 10 + (i % 3) * 10, y - 9 + Math.floor(i / 3) * 9, 2.6, "#5b3a20");
}

function paintPot(ctx, x, y, flowerColor) {
  ctx.fillStyle = "#c96f4a";
  ctx.beginPath();
  ctx.moveTo(x - 24, y); ctx.lineTo(x + 24, y); ctx.lineTo(x + 17, y + 38); ctx.lineTo(x - 17, y + 38);
  ctx.closePath(); ctx.fill();
  fillRect(ctx, x - 27, y - 9, 54, 11, "#b0563a");
  paintFlower(ctx, x - 12, y - 26, flowerColor, 1.1);
  paintFlower(ctx, x + 13, y - 32, "#ffffff", 1);
  fillEllipse(ctx, x, y - 16, 20, 10, "#63b868");
}

function paintWateringCan(ctx, x, y, color) {
  fillRoundRect(ctx, x - 28, y - 6, 56, 42, 8, color);
  strokeLine(ctx, x + 26, y + 8, x + 58, y - 16, color, 10);
  fillCircle(ctx, x + 62, y - 19, 10, color);
  ctx.strokeStyle = color; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(x - 2, y - 8, 22, Math.PI, Math.PI * 2); ctx.stroke();
  strokeLine(ctx, x - 28, y + 12, x - 46, y + 2, color, 8);
}

function paintButterfly(ctx, x, y, wing) {
  fillEllipse(ctx, x - 20, y - 12, 20, 13, wing, -0.6);
  fillEllipse(ctx, x + 20, y - 12, 20, 13, wing, 0.6);
  fillEllipse(ctx, x - 16, y + 12, 15, 10, wing, 0.5);
  fillEllipse(ctx, x + 16, y + 12, 15, 10, wing, -0.5);
  fillCircle(ctx, x - 20, y - 12, 5, "#ffffff");
  fillCircle(ctx, x + 20, y - 12, 5, "#ffffff");
  fillEllipse(ctx, x, y, 6, 20, "#33506b");
  strokeLine(ctx, x, y - 18, x - 14, y - 34, "#33506b", 3);
  strokeLine(ctx, x, y - 18, x + 14, y - 34, "#33506b", 3);
}

function paintBee(ctx, x, y) {
  fillEllipse(ctx, x - 6, y - 14, 14, 8, "rgba(255,255,255,.85)", -0.5);
  fillEllipse(ctx, x + 10, y - 14, 14, 8, "rgba(255,255,255,.85)", 0.5);
  fillEllipse(ctx, x, y, 20, 14, "#ffd94d");
  fillRect(ctx, x - 10, y - 13, 7, 26, "#33506b");
  fillRect(ctx, x + 3, y - 13, 7, 26, "#33506b");
  ctx.strokeStyle = "rgba(51,80,107,.5)"; ctx.lineWidth = 2.5;
  ctx.setLineDash([5, 6]);
  ctx.beginPath(); ctx.moveTo(x - 70, y + 26); ctx.quadraticCurveTo(x - 34, y - 18, x - 22, y + 2); ctx.stroke();
  ctx.setLineDash([]);
}

// ------------------------------------------------------------- observatory

function paintObservatory(ctx, variant, changed) {
  const deep = variant === 1;
  skyGradient(ctx, deep ? "#0d1638" : "#16264d", deep ? "#1d2f5e" : "#2a4470", "#3d5a7a", 470);
  // deterministic starfield
  for (let i = 0; i < 130; i++) {
    const x = (i * 197 + 31) % 792 + 4;
    const y = (i * 113 + 17) % 400 + 6;
    const r = i % 9 === 0 ? 2.6 : 1.5;
    fillCircle(ctx, x, y, r, i % 5 === 0 ? "#ffe9b0" : "#ffffff");
  }
  if (changed("o-star")) drawStar(ctx, 452, 120, 17, "#ffe28a");
  // comet
  if (!changed("o-comet")) {
    const tail = ctx.createLinearGradient(120, 66, 216, 118);
    tail.addColorStop(0, "rgba(160,230,255,0)");
    tail.addColorStop(1, "rgba(190,240,255,.9)");
    ctx.strokeStyle = tail; ctx.lineWidth = 13; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(118, 62); ctx.lineTo(208, 112); ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(132, 88); ctx.lineTo(208, 114); ctx.stroke();
    fillCircle(ctx, 214, 116, 15, "#eafcff");
    fillCircle(ctx, 214, 116, 8, "#ffffff");
  }
  // moon with a bite
  fillCircle(ctx, 662, 96, 66, "rgba(255,240,200,.18)");
  fillCircle(ctx, 662, 96, 46, "#f7ecc8");
  fillCircle(ctx, 646, 82, 9, "#e3d3a4");
  fillCircle(ctx, 678, 112, 7, "#e3d3a4");
  fillCircle(ctx, 664, 124, 5, "#e3d3a4");
  if (changed("o-moon")) fillCircle(ctx, 696, 74, 40, deep ? "#131f47" : "#1d3461");
  // satellite
  paintSatellite(ctx, 540, 176, changed("o-satellite"));
  // hills and ground
  fillEllipse(ctx, 150, 520, 380, 130, "#274a44");
  fillEllipse(ctx, 680, 530, 380, 140, "#1f3f3c");
  fillRect(ctx, 0, 478, 800, 122, "#24473f");
  // winding path
  ctx.fillStyle = "#8a7a5e";
  ctx.beginPath();
  ctx.moveTo(286, 478); ctx.lineTo(330, 478); ctx.lineTo(420, 600); ctx.lineTo(300, 600);
  ctx.closePath(); ctx.fill();
  paintObservatoryBuilding(ctx, changed);
  paintCabin(ctx, changed);
  // pines
  drawPineTree(ctx, 66, 500, 1.25, "#4a3524", "#1e4d3a");
  drawPineTree(ctx, 742, 508, 1.35, "#4a3524", "#1e4d3a");
  drawPineTree(ctx, 700, 486, 0.95, "#4a3524", "#27604a");
  if (changed("o-pine")) drawPineTree(ctx, 726, 512, 0.8, "#4a3524", "#2e7052");
  drawPineTree(ctx, 128, 522, 0.9, "#4a3524", "#27604a");
  // owl branch
  strokeLine(ctx, 40, 322, 150, 306, "#4a3524", 11);
  if (!changed("o-owl")) paintOwl(ctx, 106, 282);
  // path lanterns
  for (const [x, y] of [[348, 508], [452, 500], [392, 556]]) {
    fillRect(ctx, x - 3, y, 6, 34, "#3a2c1e");
    drawLantern(ctx, x, y - 12, x === 452 && changed("o-lantern") ? "#8ac6ff" : "#ffd98a", "#26313f");
  }
  // little telescope on a tripod
  paintTripodScope(ctx, 520, 468, changed("o-scope"));
  // wooden sign
  fillRect(ctx, 164, 492, 8, 52, "#6f4f33");
  ctx.fillStyle = "#a67c52";
  ctx.beginPath();
  if (changed("o-sign")) {
    ctx.moveTo(196, 478); ctx.lineTo(140, 478); ctx.lineTo(124, 494); ctx.lineTo(140, 510); ctx.lineTo(196, 510);
  } else {
    ctx.moveTo(140, 478); ctx.lineTo(196, 478); ctx.lineTo(212, 494); ctx.lineTo(196, 510); ctx.lineTo(140, 510);
  }
  ctx.closePath(); ctx.fill();
  drawStar(ctx, 168, 494, 10, "#ffe28a");
}

function paintObservatoryBuilding(ctx, changed) {
  fillRect(ctx, 196, 356, 208, 124, "#e8e0cc");
  fillRect(ctx, 196, 356, 208, 14, "#cbbfa5");
  for (let x = 216; x < 400; x += 36) strokeLine(ctx, x, 372, x, 478, "#d9cdb2", 4);
  // dome
  ctx.fillStyle = "#8fa8bc";
  ctx.beginPath(); ctx.arc(300, 360, 108, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(300, 360, 108, Math.PI, 0); ctx.closePath(); ctx.clip();
  fillRect(ctx, 192, 318, 216, 22, changed("o-dome") ? "#d64541" : "#5b7d99");
  ctx.restore();
  // slit and telescope barrel
  fillRect(ctx, 286, 252, 30, 108, "#26313f");
  ctx.save();
  ctx.translate(300, 318);
  ctx.rotate(-0.62);
  fillRoundRect(ctx, -13, -118, 26, 118, 8, "#d9c08a");
  fillRect(ctx, -16, -128, 32, 18, "#8a6544");
  ctx.restore();
  drawWindow(ctx, 226, 398, 24, 28, true, "#5b4632");
  drawWindow(ctx, 348, 398, 24, 28, false, "#5b4632");
  fillRoundRect(ctx, 282, 410, 36, 70, 14, changed("o-door") ? "#1fa8a0" : "#b0563a");
  fillCircle(ctx, 310, 446, 4, "#ffd98a");
  drawLantern(ctx, 262, 416, "#ffd98a", "#26313f");
}

function paintCabin(ctx, changed) {
  fillRect(ctx, 566, 386, 128, 92, "#8a6544");
  for (let y = 402; y < 478; y += 18) strokeLine(ctx, 566, y, 694, y, "#75522f", 4);
  fillTriangle(ctx, 552, 390, 708, 390, 630, 330, "#5b4632");
  fillRect(ctx, 656, 338, 18, 34, "#7a6a5a");
  fillCircle(ctx, 665, 322, 10, "rgba(255,255,255,.65)");
  fillCircle(ctx, 676, 304, 13, "rgba(255,255,255,.5)");
  fillCircle(ctx, 690, 284, 16, "rgba(255,255,255,.35)");
  drawWindow(ctx, 602, 402, 26, 30, changed("o-window"), "#3a2c1e");
  fillRoundRect(ctx, 646, 416, 28, 62, 10, "#4a3524");
  drawLantern(ctx, 640, 406, "#ffd98a", "#26313f");
  // wood pile
  for (let i = 0; i < 4; i++) fillCircle(ctx, 584 + i * 20, 490, 10, "#a67c52");
  for (let i = 0; i < 3; i++) fillCircle(ctx, 594 + i * 20, 474, 10, "#c99a5b");
}

function paintSatellite(ctx, x, y, swapped) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.35);
  fillRect(ctx, -14, -12, 28, 24, "#d9dee6");
  fillRect(ctx, -58, -9, 40, 18, "#3f6fb5");
  fillRect(ctx, 18, -9, 40, 18, swapped ? "#d64541" : "#3f6fb5");
  for (const px of [-48, -34, 28, 42]) strokeLine(ctx, px, -9, px, 9, "#bcd4f2", 2.5);
  fillCircle(ctx, 0, 0, 6, "#ffd94d");
  ctx.restore();
  drawStar(ctx, x + 44, y - 34, 7, "#ffffff");
}

function paintOwl(ctx, x, y) {
  fillEllipse(ctx, x, y + 8, 21, 27, "#8a6544");
  fillEllipse(ctx, x, y + 16, 13, 17, "#e8dcc0");
  fillCircle(ctx, x - 9, y - 12, 10, "#f6ead2");
  fillCircle(ctx, x + 9, y - 12, 10, "#f6ead2");
  fillCircle(ctx, x - 9, y - 12, 4.5, "#26313f");
  fillCircle(ctx, x + 9, y - 12, 4.5, "#26313f");
  fillTriangle(ctx, x - 4, y - 4, x + 4, y - 4, x, y + 3, "#f28c28");
  fillTriangle(ctx, x - 18, y - 20, x - 8, y - 30, x - 4, y - 16, "#8a6544");
  fillTriangle(ctx, x + 18, y - 20, x + 8, y - 30, x + 4, y - 16, "#8a6544");
}

function paintTripodScope(ctx, x, y, tilted) {
  strokeLine(ctx, x, y + 6, x - 26, y + 58, "#26313f", 6);
  strokeLine(ctx, x, y + 6, x + 26, y + 58, "#26313f", 6);
  strokeLine(ctx, x, y + 6, x + 2, y + 58, "#26313f", 6);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilted ? -0.15 : -0.62);
  fillRoundRect(ctx, -34, -11, 76, 22, 9, "#b0563a");
  fillRect(ctx, 34, -13, 12, 26, "#8a6544");
  ctx.restore();
}
