// Twinlight Harbor — game state, input, timer, hints and scoring.
// The pictures themselves live in scenes.js; this file runs the hunt.

import { LEVELS, DIFFS, drawScene } from "./scenes.js";
import {
  playFindSound, playMissSound, playHintSound,
  playWinSound, playLoseSound, playTickSound,
} from "./audio.js";

const HINT_COOLDOWN = 20;
const HINT_COST = 150;
const MISS_PENALTY_SECONDS = 5;

const els = {};
for (const id of [
  "leftCanvas", "rightCanvas", "levelName", "remainCount", "foundCount",
  "timerText", "timerFill", "timerStat", "scoreText", "streakText",
  "hintBtn", "pauseBtn", "restartBtn", "overlay", "overlayKicker",
  "overlayTitle", "overlayBody", "overlayBtn", "levelPicker", "toast",
  "pips", "message", "mistakes",
]) els[id] = document.getElementById(id);

const state = {
  levelIndex: 0,
  phase: "menu", // menu | playing | paused | won | lost
  found: new Set(),
  score: 0,
  streak: 0,
  mistakes: 0,
  hintsUsed: 0,
  timeLeft: LEVELS[0].seconds,
  hintReadyAt: 0,
  hintTarget: null,
  hintUntil: 0,
  crosshair: { x: 400, y: 300, visible: false },
  particles: [],
  ripples: [],
  misses: [],
  lastTickSecond: -1,
  startedAt: 0,
};

function level() { return LEVELS[state.levelIndex]; }
function remaining() { return level().diffs.length - state.found.size; }

// ------------------------------------------------------------------ setup

function buildLevelPicker() {
  els.levelPicker.innerHTML = "";
  LEVELS.forEach((lv, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = `${i + 1}. ${lv.name} (${lv.diffs.length})`;
    btn.className = i === state.levelIndex ? "selected" : "";
    btn.addEventListener("click", () => {
      state.levelIndex = i;
      resetLevel();
      buildLevelPicker();
      showMenu();
    });
    els.levelPicker.appendChild(btn);
  });
}

function resetLevel() {
  state.found = new Set();
  state.streak = 0;
  state.mistakes = 0;
  state.hintsUsed = 0;
  state.timeLeft = level().seconds;
  state.hintReadyAt = 0;
  state.hintTarget = null;
  state.particles = [];
  state.ripples = [];
  state.misses = [];
  state.lastTickSecond = -1;
  els.levelName.textContent = `${state.levelIndex + 1} · ${level().name}`;
  els.message.textContent = level().tip;
  buildPips();
  updateHud();
  draw();
}

function buildPips() {
  els.pips.innerHTML = "";
  for (const id of level().diffs) {
    const pip = document.createElement("div");
    pip.className = "pip" + (state.found.has(id) ? " found" : "");
    els.pips.appendChild(pip);
  }
}

function showMenu() {
  state.phase = "menu";
  els.overlayKicker.textContent = `Scene ${state.levelIndex + 1} of ${LEVELS.length} · ${level().diffs.length} differences · ${formatTime(level().seconds)}`;
  els.overlayTitle.textContent = "Two pictures. One is lying.";
  els.overlayBody.textContent =
    `In ${level().name}, ${level().diffs.length} small things changed in the twin. ` +
    "Click either picture where they differ. A wrong click costs 5 seconds; a hint costs 150 points.";
  els.overlayBtn.textContent = "Start hunting";
  els.overlay.classList.remove("hidden");
  draw();
}

function startLevel(silent = false) {
  resetLevel();
  state.phase = "playing";
  state.startedAt = performance.now();
  els.overlay.classList.add("hidden");
  if (!silent) showToast(`Find ${level().diffs.length} differences!`);
  draw();
}

// ---------------------------------------------------------------- drawing

function draw() {
  drawPanel(els.leftCanvas, new Set());
  drawPanel(els.rightCanvas, new Set(level().diffs));
}

function drawPanel(canvas, changedIds) {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, 800, 600);
  drawScene(ctx, level(), changedIds);
  const now = performance.now();
  // found markers: a gold ring with a check badge on both pictures
  for (const id of state.found) {
    const d = DIFFS[id];
    drawFoundMarker(ctx, d.x, d.y, Math.max(34, d.r - 6));
  }
  // hint ring pulses around one unfound difference
  if (state.hintTarget && now < state.hintUntil && !state.found.has(state.hintTarget)) {
    const d = DIFFS[state.hintTarget];
    const pulse = 52 + Math.sin(now / 160) * 10;
    ctx.strokeStyle = "rgba(255,217,138,.95)";
    ctx.lineWidth = 5;
    ctx.setLineDash([14, 10]);
    ctx.beginPath(); ctx.arc(d.x, d.y, pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  // expanding ripples where a find just landed
  state.ripples = state.ripples.filter((r) => now - r.born < 650);
  for (const r of state.ripples) {
    const t = (now - r.born) / 650;
    ctx.strokeStyle = `rgba(126,226,168,${1 - t})`;
    ctx.lineWidth = 6 - t * 4;
    ctx.beginPath(); ctx.arc(r.x, r.y, 26 + t * 62, 0, Math.PI * 2); ctx.stroke();
  }
  // sparkle particles
  state.particles = state.particles.filter((p) => now - p.born < 900);
  for (const p of state.particles) {
    const t = (now - p.born) / 900;
    const x = p.x + p.vx * t * 90;
    const y = p.y + p.vy * t * 90 + t * t * 46;
    ctx.fillStyle = `rgba(255,217,138,${1 - t})`;
    ctx.beginPath(); ctx.arc(x, y, 4.5 - t * 2.5, 0, Math.PI * 2); ctx.fill();
  }
  // recent misses fade as a red cross
  state.misses = state.misses.filter((m) => now - m.born < 900);
  for (const m of state.misses) {
    if (m.canvas !== canvas) continue;
    const t = (now - m.born) / 900;
    ctx.strokeStyle = `rgba(214,69,65,${1 - t})`;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(m.x - 17, m.y - 17); ctx.lineTo(m.x + 17, m.y + 17);
    ctx.moveTo(m.x + 17, m.y - 17); ctx.lineTo(m.x - 17, m.y + 17);
    ctx.stroke();
  }
  // keyboard crosshair
  if (state.crosshair.visible && state.phase === "playing") {
    const { x, y } = state.crosshair;
    ctx.strokeStyle = "#26313f";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, 27, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#ffd98a";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 27, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 38, y); ctx.lineTo(x - 14, y);
    ctx.moveTo(x + 14, y); ctx.lineTo(x + 38, y);
    ctx.moveTo(x, y - 38); ctx.lineTo(x, y - 14);
    ctx.moveTo(x, y + 14); ctx.lineTo(x, y + 38);
    ctx.stroke();
  }
  if (state.phase === "paused") {
    ctx.fillStyle = "rgba(13,26,41,.55)";
    ctx.fillRect(0, 0, 800, 600);
    ctx.fillStyle = "#ffd98a";
    ctx.font = "bold 54px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Paused", 400, 306);
  }
}

function drawFoundMarker(ctx, x, y, r) {
  ctx.strokeStyle = "#26313f";
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#7ee2a8";
  ctx.lineWidth = 5.5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  const bx = x + r * 0.72;
  const by = y - r * 0.72;
  ctx.fillStyle = "#2e9e5b";
  ctx.beginPath(); ctx.arc(bx, by, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(bx - 7, by);
  ctx.lineTo(bx - 2, by + 6);
  ctx.lineTo(bx + 8, by - 6);
  ctx.stroke();
}

// -------------------------------------------------------------------- hud

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function updateHud() {
  els.remainCount.textContent = String(remaining());
  els.foundCount.textContent = `${state.found.size} found`;
  els.timerText.textContent = formatTime(state.timeLeft);
  const frac = Math.max(0, state.timeLeft / level().seconds);
  els.timerFill.style.width = `${frac * 100}%`;
  els.timerStat.classList.toggle("danger", state.timeLeft <= 20 && state.phase === "playing");
  els.scoreText.textContent = String(state.score);
  els.streakText.textContent = state.streak >= 2 ? `streak x${state.streak}` : "";
  els.mistakes.textContent = `Mistakes: ${state.mistakes} · -${MISS_PENALTY_SECONDS}s each`;
  const hintWait = Math.ceil(state.hintReadyAt - performance.now() / 1000);
  if (state.phase !== "playing") {
    els.hintBtn.disabled = true;
    els.hintBtn.innerHTML = "Hint <kbd>H</kbd>";
  } else if (hintWait > 0) {
    els.hintBtn.disabled = true;
    els.hintBtn.textContent = `Hint in ${hintWait}s`;
  } else {
    els.hintBtn.disabled = false;
    els.hintBtn.innerHTML = `Hint -${HINT_COST} <kbd>H</kbd>`;
  }
  els.pauseBtn.innerHTML = state.phase === "paused" ? "Resume <kbd>P</kbd>" : "Pause <kbd>P</kbd>";
}

let toastTimer = 0;
function showToast(text) {
  els.toast.textContent = text;
  els.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2100);
}

// ------------------------------------------------------------------ guess

function guessAt(x, y, canvas) {
  if (state.phase !== "playing") return;
  let best = null;
  let bestDist = Infinity;
  for (const id of level().diffs) {
    if (state.found.has(id)) continue;
    const d = DIFFS[id];
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r + 14 && dist < bestDist) { best = id; bestDist = dist; }
  }
  if (best) {
    state.found.add(best);
    state.streak += 1;
    const gained = 200 + state.streak * 25 + Math.round(state.timeLeft);
    state.score += gained;
    if (state.hintTarget === best) state.hintTarget = null;
    state.ripples.push({ x: DIFFS[best].x, y: DIFFS[best].y, born: performance.now() });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      state.particles.push({
        x: DIFFS[best].x, y: DIFFS[best].y,
        vx: Math.cos(a) * (0.5 + (i % 4) * 0.22),
        vy: Math.sin(a) * (0.5 + (i % 4) * 0.22) - 0.4,
        born: performance.now(),
      });
    }
    playFindSound(state.streak);
    els.message.textContent = `${DIFFS[best].label}. +${gained} points.`;
    showToast(remaining() > 0 ? `Found! ${remaining()} to go` : "Last one found!");
    buildPips();
    if (remaining() === 0) winLevel();
  } else {
    state.mistakes += 1;
    state.streak = 0;
    state.timeLeft = Math.max(0, state.timeLeft - MISS_PENALTY_SECONDS);
    state.misses.push({ x, y, canvas, born: performance.now() });
    canvas.classList.remove("shake");
    void canvas.offsetWidth;
    canvas.classList.add("shake");
    playMissSound();
    els.message.textContent = `Nothing changed there — ${MISS_PENALTY_SECONDS} seconds gone. Keep sweeping.`;
    showToast(`-${MISS_PENALTY_SECONDS}s`);
    if (state.timeLeft <= 0) loseLevel();
  }
  updateHud();
  draw();
}

function useHint() {
  if (state.phase !== "playing") return;
  const nowSec = performance.now() / 1000;
  if (nowSec < state.hintReadyAt) return;
  const unfound = level().diffs.filter((id) => !state.found.has(id));
  if (unfound.length === 0) return;
  state.hintTarget = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = performance.now() + 2600;
  state.hintReadyAt = nowSec + HINT_COOLDOWN;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - HINT_COST);
  playHintSound();
  els.message.textContent = "The dashed ring is hiding a change — look inside it.";
  updateHud();
  draw();
}

function togglePause() {
  if (state.phase === "playing") state.phase = "paused";
  else if (state.phase === "paused") state.phase = "playing";
  else return;
  updateHud();
  draw();
}

function starsForWin() {
  const timeFrac = state.timeLeft / level().seconds;
  if (state.mistakes === 0 && state.hintsUsed === 0 && timeFrac > 0.35) return 3;
  if (state.mistakes <= 3 && timeFrac > 0.15) return 2;
  return 1;
}

function winLevel() {
  state.phase = "won";
  const bonus = Math.round(state.timeLeft) * 10;
  state.score += bonus;
  playWinSound();
  const stars = starsForWin();
  const last = state.levelIndex === LEVELS.length - 1;
  els.overlayKicker.textContent = `${level().name} complete`;
  els.overlayTitle.innerHTML = `<span class="stars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</span>`;
  els.overlayBody.textContent =
    `All ${level().diffs.length} differences found with ${formatTime(state.timeLeft)} to spare. ` +
    `Time bonus +${bonus}. Mistakes: ${state.mistakes}. Hints: ${state.hintsUsed}. Score: ${state.score}.`;
  els.overlayBtn.textContent = last ? "Play again from the harbor" : `Next scene: ${LEVELS[state.levelIndex + 1].name}`;
  els.overlay.classList.remove("hidden");
  buildLevelPicker();
  updateHud();
  draw();
}

function loseLevel() {
  state.phase = "lost";
  playLoseSound();
  els.overlayKicker.textContent = `${level().name} · time up`;
  els.overlayTitle.textContent = "The light ran out.";
  els.overlayBody.textContent =
    `You found ${state.found.size} of ${level().diffs.length} — ${remaining()} ` +
    `${remaining() === 1 ? "difference was" : "differences were"} still hiding. ` +
    "Sweep in rows: sky, middle, foreground. Then try again.";
  els.overlayBtn.textContent = "Try this scene again";
  els.overlay.classList.remove("hidden");
  updateHud();
  draw();
}

function overlayAction() {
  if (state.phase === "won") {
    state.levelIndex = state.levelIndex === LEVELS.length - 1 ? 0 : state.levelIndex + 1;
  }
  startLevel();
}

// ------------------------------------------------------------------ input

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 800,
    y: ((event.clientY - rect.top) / rect.height) * 600,
  };
}

for (const canvas of [els.leftCanvas, els.rightCanvas]) {
  canvas.addEventListener("click", (event) => {
    const p = canvasPoint(canvas, event);
    state.crosshair.visible = false;
    guessAt(p.x, p.y, canvas);
  });
}

els.hintBtn.addEventListener("click", useHint);
els.pauseBtn.addEventListener("click", togglePause);
els.restartBtn.addEventListener("click", () => { if (state.phase !== "menu") startLevel(); });
els.overlayBtn.addEventListener("click", overlayAction);

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "h") useHint();
  else if (key === "p" || key === "escape") togglePause();
  else if (key === "r" && state.phase !== "menu") startLevel();
  else if (key === "n" && state.phase === "won") overlayAction();
  else if (/^[1-6]$/.test(key) && state.phase !== "playing") {
    state.levelIndex = Number(key) - 1;
    resetLevel();
    buildLevelPicker();
    showMenu();
  } else if (key.startsWith("arrow")) {
    event.preventDefault();
    state.crosshair.visible = true;
    const step = event.shiftKey ? 42 : 18;
    if (key === "arrowleft") state.crosshair.x = Math.max(10, state.crosshair.x - step);
    if (key === "arrowright") state.crosshair.x = Math.min(790, state.crosshair.x + step);
    if (key === "arrowup") state.crosshair.y = Math.max(10, state.crosshair.y - step);
    if (key === "arrowdown") state.crosshair.y = Math.min(590, state.crosshair.y + step);
    draw();
  } else if ((key === "enter" || key === " ") && state.phase === "playing" && state.crosshair.visible) {
    event.preventDefault();
    guessAt(state.crosshair.x, state.crosshair.y, els.leftCanvas);
  } else if (key === "enter" && state.phase !== "playing" && state.phase !== "paused") {
    overlayAction();
  }
});

// ------------------------------------------------------------------- loop

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.phase === "playing") {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 10 && whole >= 1 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      playTickSound();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      loseLevel();
    }
    updateHud();
    draw();
  } else if (state.ripples.length || state.particles.length || state.misses.length ||
             (state.hintTarget && now < state.hintUntil)) {
    draw();
  }
  requestAnimationFrame(frame);
}

// ------------------------------------------------- staged demo for shots
// ?demo=cover|menu|night|won opens a real mid-hunt state so screenshots
// show the game exactly as a player sees it, markers and counter included.

function applyDemo() {
  const demo = new URLSearchParams(location.search).get("demo");
  if (!demo) return false;
  if (demo === "menu") { resetLevel(); showMenu(); return true; }
  if (demo === "garden") {
    state.levelIndex = 1;
    startLevel(true); // staged mid-hunt, no toast
    state.score = 610;
    state.timeLeft = 118;
    for (const id of ["g-awning", "g-apples"]) state.found.add(id);
    buildPips();
    updateHud();
    draw();
    return true;
  }
  if (demo === "night") {
    state.levelIndex = 2;
    startLevel(true); // staged mid-hunt, no toast
    state.score = 740;
    state.timeLeft = 96;
    for (const id of ["o-comet", "o-owl"]) state.found.add(id);
  } else if (demo === "won") {
    startLevel(true);
    state.score = 2480;
    state.timeLeft = 63;
    state.mistakes = 1;
    for (const id of level().diffs) state.found.add(id);
    buildPips();
    winLevel();
    return true;
  } else { // cover: harbor mid-hunt, three found, four still hiding
    startLevel(true);
    state.score = 925;
    state.streak = 3;
    state.timeLeft = 107;
    for (const id of ["h-flag", "h-sail", "h-crate"]) state.found.add(id);
    els.message.textContent = "The big sail swapped its stripe. +355 points.";
  }
  buildPips();
  updateHud();
  draw();
  return true;
}

buildLevelPicker();
if (!applyDemo()) {
  resetLevel();
  showMenu();
}
requestAnimationFrame(frame);
