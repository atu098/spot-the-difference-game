// Twin Lanterns — game flow: levels, timer, scoring, hints, markers and settlement.
// The pictures themselves live in scenes.js; this file owns everything that moves.

import { LEVELS, W, H } from "./scenes.js";
import { playFound, playMiss, playHint, playWin, playLose, playClick, setMuted, isMuted } from "./audio.js";

const $ = (id) => document.getElementById(id);
const leftCanvas = $("leftCanvas");
const rightCanvas = $("rightCanvas");
const params = new URLSearchParams(location.search);
const shotMode = params.get("shot");

const state = {
  levelIndex: 0,
  found: new Set(),
  score: 0,
  levelStartScore: 0,
  combo: 1,
  lastFindAt: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 0,
  playing: false,
  paused: false,
  finished: false,
  hintTarget: null,
  hintUntil: 0,
  shakeUntil: 0,
  cursor: { x: W / 2, y: H / 2, panel: "right", visible: false },
  hover: null,
  particles: [],
  rings: [],
  doneLevels: new Set(),
  best: 0,
};
try { state.best = Number(localStorage.getItem("twin-lanterns-best") || 0); } catch { /* private mode */ }

const level = () => LEVELS[state.levelIndex];
const remain = () => level().diffs.length - state.found.size;

// Cache the two painted panels; markers and effects are drawn over them each frame.
const sceneCache = { left: document.createElement("canvas"), right: document.createElement("canvas") };
sceneCache.left.width = sceneCache.right.width = W;
sceneCache.left.height = sceneCache.right.height = H;

function paintScenes() {
  const lv = level();
  lv.paint(sceneCache.left.getContext("2d"), () => false);
  lv.paint(sceneCache.right.getContext("2d"), () => true);
}

function buildLevelButtons() {
  const wrap = $("levels");
  wrap.innerHTML = "";
  LEVELS.forEach((lv, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "levelBtn" + (i === state.levelIndex ? " active" : "") + (state.doneLevels.has(i) ? " done" : "");
    btn.innerHTML = `${i + 1}. ${lv.name}<small>${lv.diffs.length} diffs</small>`;
    btn.addEventListener("click", () => { playClick(); startLevel(i, true); });
    wrap.appendChild(btn);
  });
}

function formatTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function updateHud() {
  const lv = level();
  $("foundCount").textContent = `${state.found.size} / ${lv.diffs.length}`;
  $("remainCount").textContent = remain() === 1 ? "1 remains" : `${remain()} remain`;
  $("score").textContent = state.score;
  $("combo").textContent = `combo ×${state.combo}`;
  $("clock").textContent = formatTime(state.timeLeft);
  $("clock").classList.toggle("danger", state.playing && state.timeLeft <= 15);
  $("mistakes").textContent = state.mistakes === 1 ? "1 mistake" : `${state.mistakes} mistakes`;
  $("hints").textContent = state.hintsLeft;
  $("timerBar").style.width = `${Math.max(0, Math.min(100, (state.timeLeft / lv.time) * 100))}%`;
  $("levelNameA").textContent = lv.name;
  $("levelNameB").textContent = state.finished ? "every change revealed" : "find every change";
  $("bestScore").textContent = state.best > 0 ? `Best score ${state.best}` : "";
}

function setMessage(text) { $("message").textContent = text; }

function startLevel(index, resetScore) {
  state.levelIndex = index;
  if (resetScore) state.score = 0;
  state.levelStartScore = state.score;
  state.found = new Set();
  state.combo = 1;
  state.lastFindAt = 0;
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.timeLeft = level().time;
  state.playing = true;
  state.paused = false;
  state.finished = false;
  state.hintTarget = null;
  state.particles = [];
  state.rings = [];
  $("overlay").hidden = true;
  $("pauseBtn").innerHTML = "Pause <kbd>P</kbd>";
  paintScenes();
  buildLevelButtons();
  setMessage(`${level().name} — ${level().blurb} Find ${level().diffs.length} differences.`);
  updateHud();
}

function burst(x, y) {
  for (let i = 0; i < 22; i++) {
    const a = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 130;
    state.particles.push({
      x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 40,
      life: 0.7 + Math.random() * 0.4, age: 0,
      color: ["#ffc857", "#59e3b3", "#ff8c59", "#fff3c8"][i % 4],
      size: 2 + Math.random() * 3.4,
    });
  }
  state.rings.push({ x, y, age: 0 });
}

function markAt(x, y) {
  if (!state.playing || state.paused || state.finished) return;
  const hit = level().diffs.find(
    (diff) => !state.found.has(diff.id) && Math.hypot(diff.x - x, diff.y - y) <= diff.r,
  );
  if (hit) {
    const now = performance.now();
    state.combo = now - state.lastFindAt < 8000 && state.lastFindAt > 0
      ? Math.min(state.combo + 1, 5) : 1;
    state.lastFindAt = now;
    state.found.add(hit.id);
    const points = 100 * state.combo;
    state.score += points;
    if (state.hintTarget && state.hintTarget.id === hit.id) state.hintTarget = null;
    burst(hit.x, hit.y);
    playFound(state.combo);
    setMessage(remain() > 0
      ? `Found it — ${hit.label}. +${points} points, ${remain()} to go.`
      : `Found it — ${hit.label}. That was the last one!`);
    updateHud();
    if (remain() === 0) finishLevel(true);
  } else {
    const already = level().diffs.some(
      (diff) => state.found.has(diff.id) && Math.hypot(diff.x - x, diff.y - y) <= diff.r,
    );
    if (already) { setMessage("That one is already marked — keep hunting."); return; }
    state.mistakes += 1;
    state.combo = 1;
    state.score = Math.max(state.levelStartScore, state.score - 25);
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.shakeUntil = performance.now() + 320;
    playMiss();
    setMessage("Not a difference — minus 5 seconds. Compare the same spot on both pictures.");
    updateHud();
    if (state.timeLeft <= 0) finishLevel(false);
  }
}

function useHint() {
  if (!state.playing || state.paused || state.finished) return;
  if (state.hintsLeft <= 0) { setMessage("No hints left this level — trust your eyes."); return; }
  const unfound = level().diffs.filter((diff) => !state.found.has(diff.id));
  if (!unfound.length) return;
  state.hintTarget = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = performance.now() + 2600;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(state.levelStartScore, state.score - 50);
  playHint();
  setMessage("A lantern glows near one difference… follow the pulsing ring.");
  updateHud();
}

function starsFor() {
  let stars = 3;
  if (state.mistakes >= 3 || state.hintsUsed >= 2) stars -= 1;
  if (state.mistakes >= 6 || state.hintsUsed >= 3 || state.timeLeft < level().time * 0.15) stars -= 1;
  return Math.max(1, stars);
}

function finishLevel(won) {
  state.playing = false;
  state.finished = true;
  const lv = level();
  let bonus = 0;
  if (won) {
    bonus = Math.ceil(state.timeLeft) * 10;
    state.score += bonus;
    state.doneLevels.add(state.levelIndex);
    playWin();
  } else {
    playLose();
  }
  if (state.score > state.best) {
    state.best = state.score;
    try { localStorage.setItem("twin-lanterns-best", String(state.best)); } catch { /* ignore */ }
  }
  const allDone = state.doneLevels.size === LEVELS.length;
  const isLast = state.levelIndex === LEVELS.length - 1;
  $("overlayEyebrow").textContent = won
    ? (allDone ? "All five pictures solved" : `Level ${state.levelIndex + 1} complete`)
    : "Time's up";
  $("overlayTitle").textContent = won
    ? (allDone ? "Every lantern lit" : `${lv.name} solved`)
    : `${remain()} still hiding`;
  const stars = won ? starsFor() : 0;
  $("stars").innerHTML = [1, 2, 3]
    .map((i) => `<span class="${i <= stars ? "" : "dim"}">★</span>`).join("");
  $("overlayText").textContent = won
    ? `All ${lv.diffs.length} differences found in ${lv.name}.` +
      (bonus ? ` Time bonus +${bonus}.` : "") +
      (allDone ? " You cleared the whole gallery — replay any picture to beat your score." : "")
    : `The dashed rings show what was still hiding in ${lv.name}. Study them, then try again.`;
  $("overlayStats").innerHTML = [
    [`${state.found.size}/${lv.diffs.length}`, "found"],
    [state.score, "score"],
    [formatTime(state.timeLeft), "time left"],
    [state.mistakes, "mistakes"],
  ].map(([v, label]) => `<div><b>${v}</b><span>${label}</span></div>`).join("");
  const primary = $("overlayPrimary");
  primary.textContent = !won ? "Try again" : isLast ? "Play from level 1" : "Next level";
  primary.onclick = () => {
    playClick();
    if (!won) startLevel(state.levelIndex, false), state.score = state.levelStartScore, updateHud();
    else if (isLast) startLevel(0, true);
    else startLevel(state.levelIndex + 1, false);
  };
  $("overlaySecondary").textContent = "Replay level";
  $("overlaySecondary").onclick = () => {
    playClick();
    const keep = state.levelStartScore;
    startLevel(state.levelIndex, false);
    state.score = keep; state.levelStartScore = keep; updateHud();
  };
  $("overlay").hidden = false;
  buildLevelButtons();
  updateHud();
}

function togglePause() {
  if (state.finished) return;
  state.paused = !state.paused;
  $("pauseBtn").innerHTML = state.paused ? "Resume <kbd>P</kbd>" : "Pause <kbd>P</kbd>";
  setMessage(state.paused ? "Paused — the pictures will wait." : "Back to the hunt.");
  playClick();
}

// ---------- drawing markers over the cached scenes ----------
function drawPanel(canvas, cache, now) {
  const c = canvas.getContext("2d");
  c.save();
  if (now < state.shakeUntil) {
    const t = (state.shakeUntil - now) / 320;
    c.translate(Math.sin(now / 18) * 5 * t, 0);
  }
  c.drawImage(cache, 0, 0);
  // found markers: gold ring, mint core, a tick badge
  for (const diff of level().diffs) {
    if (state.found.has(diff.id)) {
      c.beginPath(); c.arc(diff.x, diff.y, diff.r * 0.82, 0, Math.PI * 2);
      c.strokeStyle = "#ffc857"; c.lineWidth = 4.5; c.stroke();
      c.beginPath(); c.arc(diff.x, diff.y, diff.r * 0.82 + 5, 0, Math.PI * 2);
      c.strokeStyle = "rgba(89,227,179,.85)"; c.lineWidth = 2.4; c.stroke();
      const bx = diff.x + diff.r * 0.62, by = diff.y - diff.r * 0.62;
      c.beginPath(); c.arc(bx, by, 11, 0, Math.PI * 2);
      c.fillStyle = "#59e3b3"; c.fill();
      c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke();
      c.beginPath(); c.moveTo(bx - 5, by); c.lineTo(bx - 1.5, by + 4); c.lineTo(bx + 5.5, by - 4.5);
      c.strokeStyle = "#0d3b2a"; c.lineWidth = 2.6; c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
    } else if (state.finished) {
      // reveal what was missed, dashed coral
      c.beginPath(); c.arc(diff.x, diff.y, diff.r * 0.82, 0, Math.PI * 2);
      c.strokeStyle = "#ff6b5e"; c.lineWidth = 3.6; c.setLineDash([8, 6]); c.stroke(); c.setLineDash([]);
    }
  }
  // hint pulse
  if (state.hintTarget && now < state.hintUntil) {
    const t = 1 - (state.hintUntil - now) / 2600;
    const pulse = 34 + Math.sin(now / 160) * 10;
    c.beginPath(); c.arc(state.hintTarget.x, state.hintTarget.y, pulse, 0, Math.PI * 2);
    c.strokeStyle = `rgba(255,200,87,${0.95 - t * 0.4})`; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.arc(state.hintTarget.x, state.hintTarget.y, pulse + 16, 0, Math.PI * 2);
    c.strokeStyle = "rgba(255,200,87,.35)"; c.lineWidth = 3; c.stroke();
  }
  // expanding rings and sparkle particles on a find
  for (const ring of state.rings) {
    c.beginPath(); c.arc(ring.x, ring.y, 14 + ring.age * 90, 0, Math.PI * 2);
    c.strokeStyle = `rgba(255,200,87,${Math.max(0, 0.9 - ring.age * 1.4)})`;
    c.lineWidth = 4; c.stroke();
  }
  for (const p of state.particles) {
    c.globalAlpha = Math.max(0, 1 - p.age / p.life);
    c.beginPath(); c.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    c.fillStyle = p.color; c.fill();
  }
  c.globalAlpha = 1;
  c.restore();
  if (state.paused) {
    c.fillStyle = "rgba(18,14,28,.62)"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#fff7e8"; c.font = "bold 34px Georgia, serif";
    c.textAlign = "center"; c.fillText("Paused", W / 2, H / 2);
  }
}

function drawCursor(canvas, panel, now) {
  const cur = state.cursor;
  const hoverHere = state.hover && state.hover.panel === panel;
  const c = canvas.getContext("2d");
  if (hoverHere) {
    const { x, y } = state.hover;
    c.beginPath(); c.arc(x, y, 26, 0, Math.PI * 2);
    c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 2.6; c.stroke();
    c.beginPath(); c.arc(x, y, 26, 0, Math.PI * 2);
    c.strokeStyle = "rgba(43,33,56,.55)"; c.lineWidth = 5.4;
    c.setLineDash([4, 14]); c.stroke(); c.setLineDash([]);
    c.beginPath(); c.arc(x, y, 2.6, 0, Math.PI * 2); c.fillStyle = "#ff6b5e"; c.fill();
    // mirrored ghost ring on the twin, so eyes can compare the same spot
  } else if (state.hover) {
    const { x, y } = state.hover;
    c.beginPath(); c.arc(x, y, 26, 0, Math.PI * 2);
    c.strokeStyle = "rgba(255,200,87,.75)"; c.lineWidth = 2.4;
    c.setLineDash([7, 7]); c.stroke(); c.setLineDash([]);
  }
  if (cur.visible) {
    const active = cur.panel === panel;
    c.beginPath(); c.arc(cur.x, cur.y, 30, 0, Math.PI * 2);
    c.strokeStyle = active ? "#59e3b3" : "rgba(89,227,179,.45)";
    c.lineWidth = active ? 3.6 : 2.2;
    if (!active) c.setLineDash([7, 7]);
    c.stroke(); c.setLineDash([]);
    if (active) {
      c.beginPath();
      c.moveTo(cur.x + 21, cur.y + 21); c.lineTo(cur.x + 40, cur.y + 40);
      c.strokeStyle = "#59e3b3"; c.lineWidth = 7; c.lineCap = "round"; c.stroke();
      c.beginPath(); c.arc(cur.x, cur.y, 3, 0, Math.PI * 2); c.fillStyle = "#59e3b3"; c.fill();
    }
  }
  void now;
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.playing && !state.paused && !shotMode) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      updateHud();
      finishLevel(false);
    } else {
      updateHud();
    }
  }
  for (const p of state.particles) {
    p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt;
  }
  state.particles = state.particles.filter((p) => p.age < p.life);
  for (const ring of state.rings) ring.age += dt;
  state.rings = state.rings.filter((ring) => ring.age < 0.65);
  drawPanel(leftCanvas, sceneCache.left, now);
  drawPanel(rightCanvas, sceneCache.right, now);
  drawCursor(leftCanvas, "left", now);
  drawCursor(rightCanvas, "right", now);
  requestAnimationFrame(frame);
}

// ---------- input: mouse on either panel, keyboard magnifier ----------
function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}
for (const [canvas, panel] of [[leftCanvas, "left"], [rightCanvas, "right"]]) {
  canvas.addEventListener("pointermove", (event) => {
    const p = canvasPoint(canvas, event);
    state.hover = { ...p, panel };
  });
  canvas.addEventListener("pointerleave", () => { state.hover = null; });
  canvas.addEventListener("pointerdown", (event) => {
    const p = canvasPoint(canvas, event);
    state.cursor = { ...p, panel, visible: false };
    markAt(p.x, p.y);
  });
}

const MOVE_KEYS = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
};
window.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (MOVE_KEYS[key]) {
    event.preventDefault();
    const step = event.shiftKey ? 26 : 11;
    state.cursor.x = Math.max(8, Math.min(W - 8, state.cursor.x + MOVE_KEYS[key][0] * step));
    state.cursor.y = Math.max(8, Math.min(H - 8, state.cursor.y + MOVE_KEYS[key][1] * step));
    state.cursor.visible = true;
    state.hover = null;
  } else if (key === "Enter" || key === " ") {
    if (document.activeElement && document.activeElement.tagName === "BUTTON") return;
    event.preventDefault();
    state.cursor.visible = true;
    markAt(state.cursor.x, state.cursor.y);
  } else if (key === "Tab") {
    // Tab flips the magnifier to the other picture at the same spot.
    if (state.cursor.visible) {
      event.preventDefault();
      state.cursor.panel = state.cursor.panel === "left" ? "right" : "left";
    }
  } else if (key === "h") useHint();
  else if (key === "p") togglePause();
  else if (key === "r") { const keep = state.levelStartScore; startLevel(state.levelIndex, false); state.score = keep; state.levelStartScore = keep; updateHud(); }
  else if (key === "m") toggleSound();
});

function toggleSound() {
  setMuted(!isMuted());
  $("soundBtn").innerHTML = isMuted() ? "Sound off <kbd>M</kbd>" : "Sound on <kbd>M</kbd>";
  if (!isMuted()) playClick();
}
$("hintBtn").addEventListener("click", useHint);
$("pauseBtn").addEventListener("click", togglePause);
$("restartBtn").addEventListener("click", () => {
  const keep = state.levelStartScore;
  startLevel(state.levelIndex, false);
  state.score = keep; state.levelStartScore = keep; updateHud();
});
$("soundBtn").addEventListener("click", toggleSound);

// ---------- boot, plus deterministic poses for screenshots (?shot=…) ----------
function applyShotPose() {
  const levelIndex = Math.max(0, Math.min(LEVELS.length - 1, Number(params.get("level") || 1) - 1));
  startLevel(levelIndex, true);
  const foundCount = Number(params.get("found") || 0);
  level().diffs.slice(0, foundCount).forEach((diff, i) => {
    state.found.add(diff.id);
    state.score += 100 * (i + 1);
  });
  state.combo = Math.max(1, foundCount);
  state.timeLeft = level().time * 0.62;
  if (shotMode === "hint") {
    state.hintTarget = level().diffs[foundCount] || null;
    state.hintUntil = performance.now() + 60000;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    setMessage("A lantern glows near one difference… follow the pulsing ring.");
  } else if (shotMode === "end") {
    state.found = new Set(level().diffs.map((diff) => diff.id));
    state.mistakes = 1;
    finishLevel(true);
  } else if (foundCount > 0) {
    const last = level().diffs[foundCount - 1];
    setMessage(`Found it — ${last.label}. ${remain()} to go.`);
  }
  updateHud();
}

if (shotMode) applyShotPose();
else startLevel(0, true);
requestAnimationFrame(frame);
