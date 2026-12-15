// Twin Lanterns scenes: five hand-drawn picture pairs. Each scene is painted by one
// function; the right-hand twin repaints with a set of named changes switched on, so
// everything except the listed differences is pixel-identical between the panels.

export const W = 560;
export const H = 420;

// Deterministic scatter (stars, waves, flowers): same seed, same picture, every repaint.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
}
function ellipse(c, x, y, rx, ry, fill) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
}
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function rrect(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) c.lineTo(p[0], p[1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, stroke, width = 3) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = width; c.lineCap = "round"; c.stroke();
}
function sky(c, top, bottom) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  rect(c, 0, 0, W, H, g);
}
function cloud(c, x, y, s, fill) {
  ellipse(c, x, y, 42 * s, 16 * s, fill);
  ellipse(c, x - 28 * s, y + 5 * s, 28 * s, 12 * s, fill);
  ellipse(c, x + 30 * s, y + 5 * s, 30 * s, 13 * s, fill);
  ellipse(c, x + 2 * s, y - 11 * s, 26 * s, 14 * s, fill);
}
function gull(c, x, y, s, stroke) {
  c.beginPath();
  c.arc(x - 11 * s, y, 11 * s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + 11 * s, y, 11 * s, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = stroke; c.lineWidth = 2.6 * s; c.lineCap = "round"; c.stroke();
}
function tree(c, x, y, s, leaf, trunk = "#6b4a2f") {
  rect(c, x - 5 * s, y - 52 * s, 10 * s, 52 * s, trunk);
  circle(c, x, y - 82 * s, 34 * s, leaf);
  circle(c, x - 26 * s, y - 58 * s, 24 * s, leaf);
  circle(c, x + 26 * s, y - 58 * s, 24 * s, leaf);
  circle(c, x - 10 * s, y - 92 * s, 7 * s, "rgba(255,255,255,.20)");
}
function pine(c, x, y, s, leaf) {
  rect(c, x - 4 * s, y - 18 * s, 8 * s, 18 * s, "#5a3d26");
  for (let i = 0; i < 3; i++) {
    const wdt = (46 - i * 11) * s, top = y - (46 + i * 30) * s;
    poly(c, [[x - wdt / 2, top + 40 * s], [x + wdt / 2, top + 40 * s], [x, top]], leaf);
  }
}
function lampPost(c, x, y, lit) {
  line(c, x, y, x, y - 74, "#3a3348", 5);
  line(c, x - 12, y, x + 12, y, "#3a3348", 5);
  if (lit) circle(c, x, y - 84, 24, "rgba(255,205,90,.30)");
  rrect(c, x - 10, y - 96, 20, 24, 5, lit ? "#ffd76e" : "#5c5870");
  poly(c, [[x - 14, y - 96], [x + 14, y - 96], [x, y - 108]], "#3a3348");
}
function house(c, x, y, w, h, wall, roof) {
  rect(c, x, y - h, w, h, wall);
  poly(c, [[x - 8, y - h], [x + w + 8, y - h], [x + w / 2, y - h - 34]], roof);
  rrect(c, x + w / 2 - 11, y - 40, 22, 40, 8, "#5a3d26");
  circle(c, x + w / 2 + 6, y - 20, 2.6, "#ffd76e");
}
function windowBox(c, x, y, lit, frame = "#4a3a55") {
  rect(c, x - 13, y - 16, 26, 32, frame);
  rect(c, x - 10, y - 13, 20, 26, lit ? "#ffe08a" : "#33415e");
  line(c, x, y - 13, x, y + 13, frame, 3);
  line(c, x - 10, y, x + 10, y, frame, 3);
}
function flowers(c, seed, yMin, yMax, colors, n = 42) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = 14 + r() * (W - 28), y = yMin + r() * (yMax - yMin);
    circle(c, x, y, 3.2, colors[Math.floor(r() * colors.length)]);
    circle(c, x, y, 1.3, "#fff6d8");
  }
}
function stars(c, seed, n, yMax = 210) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * yMax, rad = 1 + r() * 1.9;
    circle(c, x, y, rad, `rgba(255,248,220,${0.45 + r() * 0.55})`);
  }
}

// ---------- Level 1: Harbor Morning ----------
function paintHarbor(c, d) {
  sky(c, "#7ec3e8", "#fde9c8");
  circle(c, 86, 72, 34, "#ffd76e"); circle(c, 86, 72, 46, "rgba(255,215,110,.28)");
  cloud(c, 210, 58, 0.9, "rgba(255,255,255,.92)");
  cloud(c, 392, 44, 0.7, "rgba(255,255,255,.85)");
  cloud(c, 500, 96, 0.55, "rgba(255,255,255,.8)");
  poly(c, [[0, 210], [120, 140], [250, 210]], "#8fb6c9");
  poly(c, [[170, 212], [320, 128], [450, 212]], "#7aa8bf");
  // sea
  const sea = c.createLinearGradient(0, 208, 0, H);
  sea.addColorStop(0, "#3f96b8"); sea.addColorStop(1, "#1f6f96");
  rect(c, 0, 208, W, H - 208, sea);
  const r = rng(11);
  c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = 2.4; c.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const x = 10 + r() * 530, y = 224 + r() * 168, len = 12 + r() * 22;
    c.beginPath(); c.arc(x, y, len / 2, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
  }
  ellipse(c, 86, 250, 30, 6, "rgba(255,215,110,.55)");
  ellipse(c, 86, 282, 22, 5, "rgba(255,215,110,.4)");
  // shore houses, left
  rect(c, 0, 196, 210, 26, "#c9b18c");
  house(c, 18, 202, 64, 62, "#f6e3c2", "#c65b4e");
  windowBox(c, 36, 168, true);
  windowBox(c, 64, 168, !d("window"));           // difference: lit window goes dark
  house(c, 96, 202, 58, 50, "#dceef2", "#4e7d8c");
  windowBox(c, 125, 172, true);
  house(c, 162, 202, 46, 42, "#f9d9c9", "#8c5a7d");
  windowBox(c, 185, 178, false);
  // lighthouse on rocks, right
  poly(c, [[430, 262], [540, 262], [512, 226], [458, 226]], "#7d7a8c");
  poly(c, [[452, 262], [522, 262], [500, 238], [474, 238]], "#69657c");
  poly(c, [[472, 232], [502, 232], [497, 118], [477, 118]], "#f7f2e6");
  poly(c, [[475, 196], [499, 196], [497.6, 168], [476.4, 168]], "#d84f45");
  if (!d("stripe")) poly(c, [[477.4, 146], [496.6, 146], [496, 128], [478, 128]], "#d84f45"); // difference: stripe vanishes
  rect(c, 472, 100, 30, 20, "#3a3348");
  circle(c, 487, 110, 7, "#ffe08a");
  poly(c, [[466, 100], [508, 100], [487, 82]], "#d84f45");
  rrect(c, 480, 206, 14, 26, 6, "#4a3a55");
  // sailboats
  const boat = (x, y, s, sail, hull) => {
    line(c, x, y, x, y - 78 * s, "#5a3d26", 4 * s);
    poly(c, [[x + 4 * s, y - 76 * s], [x + 4 * s, y - 8 * s], [x + 46 * s, y - 8 * s]], sail);
    poly(c, [[x - 4 * s, y - 66 * s], [x - 4 * s, y - 8 * s], [x - 34 * s, y - 8 * s]], "#fdf6e3");
    poly(c, [[x - 42 * s, y], [x + 52 * s, y], [x + 36 * s, y + 18 * s], [x - 26 * s, y + 18 * s]], hull);
  };
  boat(150, 300, 1, d("sail") ? "#ff7a59" : "#fdf6e3", "#b5523f"); // difference: sail turns coral
  boat(300, 268, 0.72, "#fdf6e3", "#3f6d8c");
  boat(386, 318, 0.55, "#cfe8dd", "#7d5a8c");
  // dock with flag pole and barrels
  rect(c, 210, 368, 350, 14, "#8a6844");
  for (let x = 218; x < 560; x += 34) line(c, x, 368, x, 382, "#75552f", 3);
  for (const x of [240, 330, 430, 530]) rect(c, x, 382, 12, 34, "#6e5233");
  line(c, 330, 368, 330, 292, "#5a3d26", 5);
  if (!d("flag")) poly(c, [[330, 292], [330, 314], [362, 303]], "#ff6b5e"); // difference: pennant missing
  circle(c, 330, 289, 5, "#ffd76e");
  const barrel = (x, y) => {
    rrect(c, x - 15, y - 36, 30, 36, 7, "#a9743f");
    line(c, x - 15, y - 26, x + 15, y - 26, "#7c5327", 4);
    line(c, x - 15, y - 11, x + 15, y - 11, "#7c5327", 4);
  };
  barrel(478, 368); barrel(512, 368);
  if (d("barrel")) barrel(445, 368);            // difference: a third barrel appears
  rrect(c, 252, 336, 44, 32, 4, "#c9a35f");
  line(c, 252, 352, 296, 352, "#a37f42", 4);
  // buoy
  poly(c, [[404, 384], [436, 384], [428, 356], [412, 356]], d("buoy") ? "#8c5ad8" : "#e04f45"); // difference: buoy repaints
  rect(c, 409, 366, 22, 7, "#fdf6e3");
  circle(c, 420, 350, 5, "#ffd76e");
  ellipse(c, 420, 390, 26, 5, "rgba(255,255,255,.35)");
  // gulls
  gull(c, 168, 92, 1, "#46657a"); gull(c, 316, 116, 0.8, "#46657a"); gull(c, 448, 66, 0.7, "#46657a");
  if (d("gull")) gull(c, 252, 70, 0.95, "#46657a"); // difference: one more gull
}

// ---------- Level 2: Autumn Market ----------
function paintMarket(c, d) {
  sky(c, "#f7c98b", "#fdeeda");
  circle(c, 510, 58, 28, "#ffb84d"); circle(c, 510, 58, 40, "rgba(255,184,77,.3)");
  cloud(c, 120, 50, 0.75, "rgba(255,248,235,.9)");
  cloud(c, 330, 38, 0.6, "rgba(255,248,235,.85)");
  // rooftops behind the stalls
  const roofs = [[0, 150, 120, "#b5523f"], [110, 132, 130, "#8c5a7d"], [235, 148, 120, "#c96f3f"], [350, 130, 120, "#7d6a4f"], [462, 146, 110, "#a34a52"]];
  for (const [x, y, w, col] of roofs) {
    rect(c, x, y, w, 150, "#f2ddba");
    poly(c, [[x - 6, y], [x + w + 6, y], [x + w / 2, y - 42]], col);
  }
  windowBox(c, 52, 196, false); windowBox(c, 176, 188, true);
  windowBox(c, 410, 186, false); windowBox(c, 516, 198, true);
  // bunting across the square
  const bunt = (y, sag, flip) => {
    c.beginPath(); c.moveTo(-6, y); c.quadraticCurveTo(W / 2, y + sag, W + 6, y);
    c.strokeStyle = "#7c5a3a"; c.lineWidth = 2.4; c.stroke();
    const cols = ["#e04f45", "#ffc857", "#3fa7a0", "#8c5ad8", "#ff8c59"];
    for (let i = 0; i < 13; i++) {
      const t = (i + 0.5) / 13, x = -6 + t * (W + 12);
      const yy = y + 2 * sag * t * (1 - t) * 2 * 0.5 + sag * 0; // gentle arc height
      const top = y + sag * 2 * t * (1 - t);
      let col = cols[i % cols.length];
      if (flip && i === 7) col = "#3fa7a0";      // difference: one flag swaps colour
      poly(c, [[x - 11, top], [x + 11, top], [x, top + 24]], col);
      void yy;
    }
  };
  bunt(66, 44, d("bunting"));
  // lanterns on a second string
  const lantern = (x, y, col) => {
    line(c, x, y - 16, x, y - 6, "#7c5a3a", 2.4);
    ellipse(c, x, y + 8, 13, 16, col);
    ellipse(c, x, y + 8, 6, 16, "rgba(255,255,255,.28)");
    rect(c, x - 6, y - 8, 12, 4, "#7c5327"); rect(c, x - 6, y + 22, 12, 4, "#7c5327");
  };
  c.beginPath(); c.moveTo(-6, 108); c.quadraticCurveTo(W / 2, 150, W + 6, 104);
  c.strokeStyle = "#7c5a3a"; c.lineWidth = 2.2; c.stroke();
  const lampCols = ["#ff8c59", "#ffc857", "#e04f45", "#3fa7a0", "#ff8c59", "#ffc857"];
  [52, 128, 214, 318, 424, 512].forEach((x, i) => {
    if (d("lantern") && i === 1) return;         // difference: a lantern is gone
    const t = x / W, y = 108 + 84 * t * (1 - t) - 4 * t;
    lantern(x, y + 8, lampCols[i]);
  });
  // ground: cobbles
  rect(c, 0, 330, W, 90, "#cbb493");
  const r = rng(23);
  c.strokeStyle = "rgba(140,110,75,.5)"; c.lineWidth = 2;
  for (let i = 0; i < 34; i++) {
    c.beginPath(); c.ellipse(16 + r() * 528, 342 + r() * 66, 17 + r() * 14, 6 + r() * 4, 0, 0, Math.PI * 2); c.stroke();
  }
  // three stalls
  const stall = (x, awning, stripe, goods) => {
    rect(c, x, 252, 150, 84, "#9a6b3f");
    rect(c, x, 252, 150, 12, "#7c5327");
    for (let i = 0; i < 5; i++) poly(c, [[x - 8 + i * 33, 196], [x + 25 + i * 33, 196], [x + 17 + i * 33, 228], [x - 16 + i * 33, 228]], i % 2 ? stripe : awning);
    rect(c, x - 16, 226, 182, 7, "#6e5233");
    line(c, x + 4, 336, x + 4, 228, "#6e5233", 6); line(c, x + 146, 336, x + 146, 228, "#6e5233", 6);
    goods(x);
  };
  const fruitPile = (x, y, col, leaf) => {
    for (const [dx, dy] of [[0, 0], [20, 0], [40, 0], [10, -15], [30, -15], [20, -29]]) {
      circle(c, x + dx, y + dy, 11, col);
      ellipse(c, x + dx + 4, y + dy - 10, 5, 3, leaf);
    }
  };
  stall(28, "#e04f45", "#fdf6e3", (x) => {
    fruitPile(x + 26, 246, d("fruit") ? "#ff9a3d" : "#d83a34", "#4e9a51"); // difference: apples become oranges
    fruitPile(x + 92, 246, "#ffd76e", "#4e9a51");
  });
  stall(205, d("awning") ? "#8c5ad8" : "#3fa7a0", "#fdf6e3", (x) => {      // difference: awning repaints
    for (let i = 0; i < 4; i++) rrect(c, x + 14 + i * 34, 222, 26, 28, 5, ["#c96f3f", "#8c5a7d", "#4e7d8c", "#b5523f"][i]);
    circle(c, x + 27, 216, 7, "#ffd76e"); circle(c, x + 95, 216, 7, "#ffd76e");
  });
  stall(382, "#ffc857", "#e04f45", (x) => {
    fruitPile(x + 26, 246, "#8c5ad8", "#4e9a51");
    fruitPile(x + 92, 246, "#7ec850", "#3d7a41");
  });
  // hanging sign with a sun — or a moon
  line(c, 468, 96, 468, 118, "#7c5a3a", 4);
  rrect(c, 430, 118, 76, 52, 9, "#6e5233");
  rrect(c, 436, 124, 64, 40, 6, "#f7e8c8");
  if (d("sign")) {                                // difference: sun sign becomes a moon
    circle(c, 468, 144, 14, "#8c5ad8"); circle(c, 476, 138, 12, "#f7e8c8");
    circle(c, 450, 134, 2.4, "#8c5ad8"); circle(c, 488, 154, 2.4, "#8c5ad8");
  } else {
    circle(c, 468, 144, 12, "#ffb84d");
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(c, 468 + Math.cos(a) * 16, 144 + Math.sin(a) * 16, 468 + Math.cos(a) * 21, 144 + Math.sin(a) * 21, "#ffb84d", 3.4);
    }
  }
  // flower pot, crates, and the market cat
  poly(c, [[52, 368], [88, 368], [80, 398], [60, 398]], "#b5523f");
  for (const [dx, dy] of [[-12, -16], [0, -26], [13, -15], [-6, -34], [8, -33]]) {
    circle(c, 70 + dx, 368 + dy, 8, d("flowers") ? "#5a8cd8" : "#ff7aa8"); // difference: blooms turn blue
    circle(c, 70 + dx, 368 + dy, 3, "#fff6d8");
  }
  ellipse(c, 70, 356, 22, 12, "#4e9a51");
  rrect(c, 486, 352, 52, 40, 4, "#c9a35f"); line(c, 486, 372, 538, 372, "#a37f42", 4);
  rrect(c, 498, 318, 42, 34, 4, "#b98d4e"); line(c, 498, 335, 540, 335, "#97743c", 4);
  if (!d("cat")) {                                // difference: the cat has wandered off
    ellipse(c, 392, 382, 30, 17, "#4a4458");
    circle(c, 418, 366, 15, "#4a4458");
    poly(c, [[406, 356], [410, 342], [418, 354]], "#4a4458");
    poly(c, [[420, 354], [428, 342], [431, 357]], "#4a4458");
    circle(c, 413, 365, 2.6, "#ffd76e"); circle(c, 424, 365, 2.6, "#ffd76e");
    c.beginPath(); c.arc(362, 374, 17, Math.PI * 0.6, Math.PI * 1.7);
    c.strokeStyle = "#4a4458"; c.lineWidth = 7; c.lineCap = "round"; c.stroke();
    ellipse(c, 392, 388, 16, 8, "#6b6478");
  }
}

// ---------- Level 3: Moon Garden ----------
function paintGarden(c, d) {
  sky(c, "#1d2447", "#3d4a7d");
  stars(c, 37, 110, 240);
  if (!d("star")) {                               // difference: the brightest star is missing
    const x = 252, y = 58;
    circle(c, x, y, 13, "rgba(255,240,190,.35)");
    poly(c, [[x, y - 15], [x + 4, y - 4], [x + 15, y], [x + 4, y + 4], [x, y + 15], [x - 4, y + 4], [x - 15, y], [x - 4, y - 4]], "#fff0be");
  }
  // moon: crescent, or full
  circle(c, 92, 74, 34, "#f7ead0");
  if (!d("moon")) circle(c, 112, 62, 30, "#232b52"); // difference: crescent becomes full
  else { circle(c, 80, 62, 6, "#e3d3ae"); circle(c, 100, 88, 8, "#e3d3ae"); circle(c, 104, 58, 4, "#e3d3ae"); }
  cloud(c, 330, 66, 0.8, "rgba(70,84,140,.75)");
  cloud(c, 478, 104, 0.6, "rgba(70,84,140,.65)");
  poly(c, [[0, 258], [150, 188], [310, 258]], "#2c3a5e");
  poly(c, [[250, 258], [420, 176], [560, 258]], "#263354");
  rect(c, 0, 252, W, 78, "#2e5d4b");
  ellipse(c, 280, 268, 320, 26, "#35705a");
  // trees and the owl's branch
  tree(c, 62, 292, 1.15, "#2a6b52");
  tree(c, 500, 286, 1.25, "#25604a");
  tree(c, 428, 300, 0.8, "#2f7358");
  line(c, 500, 222, 446, 196, "#4a3626", 8);
  if (!d("owl")) {                                // difference: the owl has flown
    ellipse(c, 458, 176, 17, 21, "#8a6a4a");
    ellipse(c, 458, 182, 11, 14, "#e8d5b0");
    circle(c, 451, 166, 6.5, "#fff"); circle(c, 465, 166, 6.5, "#fff");
    circle(c, 451, 166, 3.2, "#2b2138"); circle(c, 465, 166, 3.2, "#2b2138");
    poly(c, [[454, 174], [462, 174], [458, 180]], "#ffb84d");
    poly(c, [[444, 158], [448, 148], [453, 157]], "#8a6a4a");
    poly(c, [[463, 157], [468, 148], [472, 158]], "#8a6a4a");
  }
  // pond with bridge and lily pads
  ellipse(c, 190, 376, 180, 42, "#2b5d8c");
  ellipse(c, 190, 370, 168, 36, "#35739f");
  ellipse(c, 96, 362, 26, 6, "rgba(247,234,208,.5)");
  ellipse(c, 96, 382, 18, 4, "rgba(247,234,208,.35)");
  const lily = (x, y) => {
    ellipse(c, x, y, 22, 8, "#3d9a6b");
    poly(c, [[x, y], [x + 22, y - 3], [x + 18, y + 5]], "#35739f");
  };
  lily(150, 388); lily(262, 366); lily(318, 392);
  circle(c, 262, 358, 6, "#ff9ec4"); circle(c, 262, 358, 2.6, "#ffd76e");
  if (d("frog")) {                                // difference: a frog claims the lily pad
    ellipse(c, 150, 380, 13, 9, "#59c96e");
    circle(c, 143, 371, 5, "#59c96e"); circle(c, 157, 371, 5, "#59c96e");
    circle(c, 143, 371, 2.4, "#17351f"); circle(c, 157, 371, 2.4, "#17351f");
    c.beginPath(); c.arc(150, 380, 7, Math.PI * 0.15, Math.PI * 0.85);
    c.strokeStyle = "#2e7d46"; c.lineWidth = 2.2; c.stroke();
  }
  // arched bridge over the pond's right end
  c.beginPath(); c.arc(392, 396, 74, Math.PI * 1.08, Math.PI * 1.92);
  c.strokeStyle = "#a34a52"; c.lineWidth = 13; c.stroke();
  c.beginPath(); c.arc(392, 396, 88, Math.PI * 1.1, Math.PI * 1.9);
  c.strokeStyle = "#c96a5e"; c.lineWidth = 5; c.stroke();
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (1.14 + i * 0.12);
    line(c, 392 + Math.cos(a) * 74, 396 + Math.sin(a) * 74, 392 + Math.cos(a) * 88, 396 + Math.sin(a) * 88, "#8c3d45", 4);
  }
  // stone path, fence, mushrooms, lanterns
  for (const [x, y, rx] of [[470, 404, 30], [452, 378, 25], [442, 354, 20], [438, 334, 16]]) ellipse(c, x, y, rx, rx * 0.34, "#9aa3b8");
  for (let x = 16; x < 210; x += 32) { rect(c, x, 300, 7, 34, "#7c5a3a"); poly(c, [[x - 2, 300], [x + 9, 300], [x + 3.5, 290]], "#7c5a3a"); }
  line(c, 12, 312, 216, 312, "#8a6844", 5); line(c, 12, 326, 216, 326, "#8a6844", 5);
  const mushroom = (x, y, s, spots) => {
    rrect(c, x - 6 * s, y - 16 * s, 12 * s, 16 * s, 4, "#f2e3c8");
    c.beginPath(); c.arc(x, y - 14 * s, 17 * s, Math.PI, 0); c.fillStyle = "#e04f45"; c.fill();
    if (spots) for (const [dx, dy] of [[-8, -22], [3, -27], [10, -19]]) circle(c, x + dx * s, y + dy * s, 3 * s, "#fff6e3");
  };
  mushroom(118, 348, 1, !d("mushroom"));          // difference: toadstool loses its spots
  mushroom(150, 352, 0.65, true); mushroom(92, 354, 0.5, true);
  const stoneLantern = (x, y, lit) => {
    rect(c, x - 5, y - 34, 10, 34, "#8b93a8");
    rrect(c, x - 13, y - 56, 26, 24, 4, "#9aa3b8");
    rrect(c, x - 8, y - 51, 16, 14, 3, lit ? "#ffd76e" : "#454e68");
    if (lit) circle(c, x, y - 44, 26, "rgba(255,205,90,.28)");
    poly(c, [[x - 18, y - 56], [x + 18, y - 56], [x, y - 70]], "#7c849c");
    circle(c, x, y - 72, 4, "#9aa3b8");
  };
  stoneLantern(372, 338, !d("lantern"));          // difference: garden lantern goes out
  stoneLantern(516, 352, true);
  // flower bed whose blooms may change colour
  ellipse(c, 214, 330, 74, 17, "#26503f");
  const bedCols = d("bed") ? ["#ffd76e", "#fff3c8", "#ffb84d"] : ["#ff9ec4", "#c49ae8", "#ff7aa8"];
  const rb = rng(41);
  for (let i = 0; i < 26; i++) {
    const x = 152 + rb() * 124, y = 318 + rb() * 20;
    circle(c, x, y, 4.6, bedCols[Math.floor(rb() * 3)]);
    circle(c, x, y, 1.8, "#fff6d8");
  }
  flowers(c, 53, 296, 330, ["#c49ae8", "#8fd8ff", "#ffd76e"], 20);
  // fireflies — one extra swarm in the twin
  const fireflies = (seed, cx, cy, n) => {
    const r = rng(seed);
    for (let i = 0; i < n; i++) {
      const x = cx + (r() - 0.5) * 120, y = cy + (r() - 0.5) * 70;
      circle(c, x, y, 5, "rgba(255,240,150,.30)");
      circle(c, x, y, 2.2, "#fff3a0");
    }
  };
  fireflies(61, 150, 240, 9);
  fireflies(67, 470, 250, 8);
  if (d("fireflies")) fireflies(71, 300, 198, 10); // difference: a third swarm drifts in
}

// ---------- Level 4: Snow Village ----------
function paintSnow(c, d) {
  sky(c, "#5a6fae", "#d9c8e8");
  stars(c, 83, 46, 150);
  circle(c, 66, 60, 24, "#f7ead0"); circle(c, 80, 50, 21, "#6478b4");
  poly(c, [[0, 240], [140, 130], [290, 240]], "#8fa3cc");
  poly(c, [[112, 152], [140, 130], [168, 152], [150, 162], [138, 152], [126, 162]], "#f4f7ff");
  poly(c, [[230, 244], [390, 118], [545, 244]], "#7d92c0");
  poly(c, [[356, 146], [390, 118], [424, 146], [402, 158], [388, 146], [372, 158]], "#f4f7ff");
  rect(c, 0, 236, W, 184, "#eef3fb");
  ellipse(c, 140, 268, 220, 30, "#f7faff");
  ellipse(c, 450, 300, 220, 36, "#f2f6fd");
  // cottages
  const cottage = (x, y, w, h, wall, roof, doorCol) => {
    rect(c, x, y - h, w, h, wall);
    poly(c, [[x - 10, y - h], [x + w + 10, y - h], [x + w / 2, y - h - 40]], roof);
    poly(c, [[x - 10, y - h], [x + w + 10, y - h], [x + w / 2, y - h - 40]], "rgba(255,255,255,.0)");
    c.beginPath(); c.moveTo(x - 10, y - h); c.lineTo(x + w / 2, y - h - 40); c.lineTo(x + w + 10, y - h);
    c.strokeStyle = "#ffffff"; c.lineWidth = 7; c.lineJoin = "round"; c.stroke();
    rrect(c, x + w / 2 - 13, y - 46, 26, 46, 10, doorCol);
    circle(c, x + w / 2 + 7, y - 23, 2.8, "#ffd76e");
    // icicles under the eaves
    for (let i = 0; i < 5; i++) {
      const ix = x + 8 + i * (w - 16) / 4;
      poly(c, [[ix - 3, y - h + 2], [ix + 3, y - h + 2], [ix, y - h + 13 + (i % 2) * 5]], "#cfe6f7");
    }
  };
  cottage(96, 330, 104, 84, "#f2ddba", "#a34a52", "#7c4a35");
  windowBox(c, 122, 288, true); windowBox(c, 176, 288, true);
  // wreath on the first cottage wall — bow may vanish
  circle(c, 149, 232, 15, "#2e7d5b"); circle(c, 149, 232, 8.5, "#f2ddba");
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    circle(c, 149 + Math.cos(a) * 12, 232 + Math.sin(a) * 12, 2.6, "#e04f45");
  }
  if (!d("wreath")) {                             // difference: the wreath's bow is gone
    poly(c, [[149, 248], [134, 240], [136, 256]], "#e04f45");
    poly(c, [[149, 248], [164, 240], [162, 256]], "#e04f45");
    circle(c, 149, 248, 4.5, "#b5523f");
  }
  cottage(252, 322, 96, 76, "#dceef2", "#4e6d8c", d("door") ? "#2e8c7a" : "#8c3d45"); // difference: door repaints
  windowBox(c, 276, 282, true); windowBox(c, 326, 282, false);
  cottage(398, 334, 92, 70, "#f9e3d9", "#7d5a8c", "#5a4a7d");
  windowBox(c, 420, 296, true); windowBox(c, 468, 296, true);
  // chimneys and smoke — twin puffs heart-shaped rings instead
  const chimney = (x, y, hearts) => {
    rect(c, x - 9, y - 26, 18, 30, "#9a6a5a");
    rect(c, x - 12, y - 32, 24, 8, "#ffffff");
    if (hearts) {
      for (let i = 0; i < 3; i++) {
        const hx = x + 6 + i * 13, hy = y - 48 - i * 17, s = 6 + i * 1.6;
        circle(c, hx - s * 0.5, hy, s * 0.62, "rgba(255,255,255,.92)");
        circle(c, hx + s * 0.5, hy, s * 0.62, "rgba(255,255,255,.92)");
        poly(c, [[hx - s, hy + 2], [hx + s, hy + 2], [hx, hy + s * 1.5]], "rgba(255,255,255,.92)");
      }
    } else {
      circle(c, x + 4, y - 46, 9, "rgba(255,255,255,.9)");
      circle(c, x + 16, y - 62, 12, "rgba(255,255,255,.8)");
      circle(c, x + 32, y - 80, 15, "rgba(255,255,255,.65)");
    }
  };
  chimney(178, 222, false);
  chimney(322, 224, d("smoke"));                  // difference: smoke turns to hearts
  chimney(466, 240, false);
  // pines, one may wear a star
  pine(c, 52, 340, 1.15, "#2e6b57"); pine(c, 228, 352, 0.9, "#35755f");
  pine(c, 518, 348, 1.3, "#2a6350"); pine(c, 368, 356, 0.75, "#35755f");
  for (const [x, y, s] of [[52, 340, 1.15], [518, 348, 1.3]]) {
    c.beginPath(); c.moveTo(x - 20 * s, y - 60 * s); c.lineTo(x, y - 96 * s); c.lineTo(x + 20 * s, y - 60 * s);
    c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 5; c.stroke();
  }
  if (d("star")) {                                // difference: a star tops the tall pine
    const x = 518, y = 348 - 118 * 1.3 + 8;
    poly(c, [[x, y - 13], [x + 3.6, y - 4], [x + 12, y - 3.6], [x + 5.6, y + 2.4], [x + 7.6, y + 11], [x, y + 6], [x - 7.6, y + 11], [x - 5.6, y + 2.4], [x - 12, y - 3.6], [x - 3.6, y - 4]], "#ffd76e");
  }
  lampPost(c, 74, 392, !d("lamp"));               // difference: street lamp goes out
  lampPost(c, 492, 398, true);
  // snowman with a scarf that may change colour
  ellipse(c, 438, 398, 34, 9, "rgba(160,180,220,.45)");
  circle(c, 438, 376, 27, "#ffffff"); circle(c, 438, 336, 20, "#ffffff"); circle(c, 438, 306, 14.5, "#ffffff");
  circle(c, 433, 303, 2.4, "#2b2138"); circle(c, 443, 303, 2.4, "#2b2138");
  poly(c, [[438, 307], [458, 311], [438, 313]], "#ff8c3d");
  circle(c, 438, 330, 2.8, "#2b2138"); circle(c, 438, 342, 2.8, "#2b2138");
  const scarf = d("scarf") ? "#3fa7a0" : "#e04f45"; // difference: scarf swaps colour
  rrect(c, 420, 316, 36, 10, 5, scarf);
  rrect(c, 448, 322, 11, 30, 4, scarf);
  line(c, 420, 340, 392, 322, "#7c5a3a", 4.4); line(c, 456, 340, 484, 318, "#7c5a3a", 4.4);
  // sled that may repaint, footprints, and a rabbit that may visit
  const sledCol = d("sled") ? "#8c5ad8" : "#c94f45"; // difference: sled repaints
  rrect(c, 214, 384, 74, 10, 5, sledCol);
  for (let i = 0; i < 4; i++) rect(c, 222 + i * 17, 374, 8, 12, sledCol);
  c.beginPath(); c.moveTo(208, 402); c.lineTo(292, 402); c.quadraticCurveTo(308, 402, 306, 388);
  c.strokeStyle = "#8a6844"; c.lineWidth = 5; c.lineCap = "round"; c.stroke();
  line(c, 224, 394, 224, 402, "#8a6844", 5); line(c, 278, 394, 278, 402, "#8a6844", 5);
  const r = rng(97);
  for (let i = 0; i < 9; i++) ellipse(c, 120 + i * 15 + (i % 2) * 7, 398 - i * 4.5, 6, 3.4, "rgba(150,172,214,.65)");
  void r;
  if (d("rabbit")) {                              // difference: a rabbit hops into frame
    ellipse(c, 168, 384, 19, 13, "#f4f7ff");
    circle(c, 186, 372, 10.5, "#f4f7ff");
    ellipse(c, 182, 350, 4.4, 13, "#f4f7ff"); ellipse(c, 191, 350, 4.4, 13, "#f4f7ff");
    ellipse(c, 182, 352, 2.2, 9, "#ffb8cc"); ellipse(c, 191, 352, 2.2, 9, "#ffb8cc");
    circle(c, 189, 370, 2.2, "#2b2138"); circle(c, 195, 374, 2, "#ff9ec4");
    circle(c, 150, 380, 6, "#ffffff");
  }
  // falling snow, identical in both panels
  const rs = rng(101);
  for (let i = 0; i < 70; i++) circle(c, rs() * W, rs() * H, 1.4 + rs() * 2.2, "rgba(255,255,255,.8)");
}

// ---------- Level 5: Desert Oasis ----------
function paintOasis(c, d) {
  sky(c, "#ff9a5e", "#ffe3b0");
  circle(c, 282, 150, 44, "#ffd76e"); circle(c, 282, 150, 62, "rgba(255,200,100,.35)");
  cloud(c, 110, 56, 0.8, "rgba(255,230,205,.9)");
  cloud(c, 452, 44, 0.65, "rgba(255,230,205,.85)");
  gull(c, 150, 104, 0.9, "#8c5a4a"); gull(c, 430, 118, 0.75, "#8c5a4a");
  if (d("bird")) gull(c, 358, 76, 0.95, "#8c5a4a"); // difference: one more bird
  // dunes
  c.beginPath(); c.moveTo(0, 238); c.quadraticCurveTo(170, 178, 360, 232); c.quadraticCurveTo(480, 262, 560, 228);
  c.lineTo(560, 420); c.lineTo(0, 420); c.closePath(); c.fillStyle = "#f0c078"; c.fill();
  c.beginPath(); c.moveTo(0, 300); c.quadraticCurveTo(200, 244, 420, 296); c.quadraticCurveTo(510, 316, 560, 300);
  c.lineTo(560, 420); c.lineTo(0, 420); c.closePath(); c.fillStyle = "#e8ab5e"; c.fill();
  c.beginPath(); c.moveTo(0, 356); c.quadraticCurveTo(240, 314, 560, 352);
  c.lineTo(560, 420); c.lineTo(0, 420); c.closePath(); c.fillStyle = "#dd9a4c"; c.fill();
  const r = rng(113);
  c.strokeStyle = "rgba(180,120,60,.45)"; c.lineWidth = 2.2;
  for (let i = 0; i < 20; i++) {
    const x = 16 + r() * 520, y = 268 + r() * 132;
    c.beginPath(); c.arc(x, y, 14 + r() * 16, Math.PI * 1.1, Math.PI * 1.7); c.stroke();
  }
  // oasis pond, lower left, with a possible turtle
  ellipse(c, 118, 384, 104, 30, "#3fa7a0");
  ellipse(c, 118, 378, 92, 25, "#54c2b2");
  ellipse(c, 76, 372, 26, 5, "rgba(255,240,200,.65)");
  ellipse(c, 150, 390, 20, 4, "rgba(255,240,200,.45)");
  for (const x of [28, 44, 196, 212]) {
    line(c, x, 392, x - 4, 356, "#3d8c5a", 4);
    ellipse(c, x - 5, 350, 5, 11, "#8a6844");
  }
  if (d("turtle")) {                              // difference: a turtle surfaces
    ellipse(c, 124, 380, 19, 10, "#4e9a51");
    ellipse(c, 124, 377, 13, 7, "#6fbc62");
    circle(c, 145, 376, 6, "#7ec850"); circle(c, 147, 374, 1.8, "#17351f");
    ellipse(c, 108, 388, 7, 4, "#7ec850"); ellipse(c, 140, 388, 7, 4, "#7ec850");
  }
  // palms — the left one may drop its coconuts
  const palm = (x, y, s, lean, coconuts) => {
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * 0.4, y - 70 * s, x + lean, y - 128 * s);
    c.strokeStyle = "#8a6844"; c.lineWidth = 11 * s; c.lineCap = "round"; c.stroke();
    const tx = x + lean, ty = y - 128 * s;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.08 + i * 0.145);
      c.beginPath(); c.moveTo(tx, ty);
      c.quadraticCurveTo(tx + Math.cos(a) * 52 * s, ty - Math.sin(a) * 44 * s,
        tx + Math.cos(a) * 82 * s, ty - Math.sin(a) * 30 * s + 26 * s);
      c.strokeStyle = i % 2 ? "#3d9a5a" : "#4cb06a"; c.lineWidth = 6.5 * s; c.stroke();
    }
    if (coconuts) { circle(c, tx - 9 * s, ty + 9 * s, 8 * s, "#7c5327"); circle(c, tx + 9 * s, ty + 10 * s, 8 * s, "#8a5f30"); circle(c, tx, ty + 15 * s, 7.5 * s, "#6e4a22"); }
  };
  palm(96, 356, 1.1, 26, !d("coconuts"));         // difference: coconuts are gone
  palm(500, 330, 0.92, -30, true);
  palm(452, 344, 0.66, 18, true);
  // striped tent — its band may repaint
  poly(c, [[228, 330], [372, 330], [300, 218]], "#f7e8c8");
  poly(c, [[252, 330], [348, 330], [300, 218]], d("tent") ? "#3fa7a0" : "#c94f45"); // difference: tent stripe repaints
  poly(c, [[276, 330], [324, 330], [300, 252]], "#5a3d26");
  poly(c, [[286, 330], [314, 330], [300, 276]], "#3a2818");
  line(c, 300, 218, 300, 192, "#7c5327", 5);
  poly(c, [[300, 192], [300, 210], [328, 201]], "#ffc857");
  line(c, 228, 330, 196, 356, "#a37f42", 3); line(c, 372, 330, 404, 356, "#a37f42", 3);
  circle(c, 196, 358, 4, "#7c5327"); circle(c, 404, 358, 4, "#7c5327");
  // hanging lantern by the tent door — may go dark
  line(c, 348, 268, 348, 284, "#7c5327", 3);
  if (!d("lantern")) circle(c, 348, 300, 22, "rgba(255,205,90,.4)");
  rrect(c, 338, 284, 20, 28, 7, d("lantern") ? "#6b6478" : "#ffd76e"); // difference: lantern goes dark
  line(c, 348, 284, 348, 312, "rgba(90,60,20,.5)", 2.4);
  // camel with a saddle that may repaint
  const camel = (x, y) => {
    ellipse(c, x, y, 52, 27, "#d9a05e");
    circle(c, x - 16, y - 24, 19, "#d9a05e"); circle(c, x + 18, y - 24, 19, "#d9a05e");
    c.beginPath(); c.moveTo(x + 42, y - 12); c.quadraticCurveTo(x + 66, y - 38, x + 72, y - 62);
    c.strokeStyle = "#d9a05e"; c.lineWidth = 17; c.lineCap = "round"; c.stroke();
    ellipse(c, x + 80, y - 66, 16, 10, "#d9a05e");
    circle(c, x + 74, y - 70, 2.6, "#3a2818");
    ellipse(c, x + 68, y - 78, 5, 7, "#c98f4c");
    for (const dx of [-38, -22, 26, 42]) {
      line(c, x + dx, y + 18, x + dx, y + 58, "#c98f4c", 10);
      ellipse(c, x + dx + 3, y + 60, 9, 4.5, "#b57f3e");
    }
    c.beginPath(); c.arc(x - 56, y - 2, 16, Math.PI * 0.9, Math.PI * 1.75);
    c.strokeStyle = "#c98f4c"; c.lineWidth = 6; c.stroke();
    // saddle blanket
    rrect(c, x - 24, y - 42, 48, 34, 7, d("saddle") ? "#3fa7a0" : "#c94f45"); // difference: saddle repaints
    poly(c, [[x, y - 38], [x + 13, y - 25], [x, y - 12], [x - 13, y - 25]], "#ffd76e");
    for (let i = 0; i < 5; i++) line(c, x - 20 + i * 10, y - 8, x - 20 + i * 10, y + 2, "#ffd76e", 3);
  };
  camel(432, 300);
  // cactus — its flower may vanish
  const cactus = (x, y, s, flower) => {
    rrect(c, x - 11 * s, y - 76 * s, 22 * s, 76 * s, 11 * s, "#3d9a5a");
    rrect(c, x - 34 * s, y - 52 * s, 13 * s, 34 * s, 6 * s, "#3d9a5a");
    rrect(c, x - 34 * s, y - 30 * s, 26 * s, 12 * s, 6 * s, "#3d9a5a");
    rrect(c, x + 22 * s, y - 62 * s, 13 * s, 38 * s, 6 * s, "#357f4c");
    rrect(c, x + 10 * s, y - 36 * s, 24 * s, 12 * s, 6 * s, "#357f4c");
    line(c, x, y - 70 * s, x, y - 8 * s, "rgba(255,255,255,.25)", 3);
    if (flower) {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        circle(c, x + Math.cos(a) * 8 * s, y - 82 * s + Math.sin(a) * 8 * s, 6 * s, "#ff7aa8");
      }
      circle(c, x, y - 82 * s, 5 * s, "#ffd76e");
    }
  };
  cactus(516, 402, 0.95, !d("cactus"));           // difference: cactus flower missing
  cactus(238, 404, 0.55, true);
  // clay jars — one's painted band may change pattern
  const jar = (x, y, s, band) => {
    ellipse(c, x, y - 20 * s, 19 * s, 23 * s, "#b56a3f");
    rrect(c, x - 9 * s, y - 52 * s, 18 * s, 16 * s, 4, "#a35c33");
    ellipse(c, x, y - 52 * s, 11 * s, 4.5 * s, "#7c4322");
    if (band === "zig") {
      c.beginPath();
      for (let i = 0; i <= 4; i++) c.lineTo(x - 16 * s + i * 8 * s, y - (i % 2 ? 30 : 20) * s);
      c.strokeStyle = "#f7e8c8"; c.lineWidth = 3.4 * s; c.stroke();
    } else {
      for (let i = 0; i < 4; i++) circle(c, x - 12 * s + i * 8 * s, y - 25 * s, 3.2 * s, "#f7e8c8");
    }
  };
  jar(196, 392, 1, d("jar") ? "dots" : "zig");    // difference: jar pattern changes
  jar(232, 398, 0.72, "dots");
  // woven rug in front of the tent — centre diamond may repaint
  poly(c, [[292, 398], [408, 398], [428, 362], [272, 362]], "#8c3d5a");
  poly(c, [[300, 392], [400, 392], [416, 368], [284, 368]], "#a34a6b");
  poly(c, [[350, 368], [376, 380], [350, 392], [324, 380]], d("rug") ? "#59e3b3" : "#ffd76e"); // difference: rug diamond repaints
  circle(c, 312, 380, 4, "#f7e8c8"); circle(c, 388, 380, 4, "#f7e8c8");
  // rocks and tufts
  ellipse(c, 66, 330, 22, 12, "#b57f5e"); ellipse(c, 472, 386, 26, 13, "#b57f5e");
  for (const x of [160, 420, 300]) {
    line(c, x, 344, x - 7, 326, "#3d8c5a", 3.6);
    line(c, x + 6, 344, x + 6, 324, "#4cb06a", 3.6);
    line(c, x + 12, 344, x + 19, 328, "#3d8c5a", 3.6);
  }
}

export const LEVELS = [
  {
    id: "harbor", name: "Harbor Morning", time: 90, paint: paintHarbor,
    blurb: "Sails, gulls and one lighthouse that keeps changing its stripes.",
    diffs: [
      { id: "sail", x: 172, y: 258, r: 40, label: "The big sail turned coral" },
      { id: "stripe", x: 487, y: 137, r: 30, label: "A lighthouse stripe vanished" },
      { id: "window", x: 64, y: 168, r: 26, label: "A lit window went dark" },
      { id: "flag", x: 346, y: 303, r: 28, label: "The dock pennant is missing" },
      { id: "gull", x: 252, y: 70, r: 30, label: "An extra gull joined the sky" },
      { id: "buoy", x: 420, y: 368, r: 30, label: "The buoy was repainted purple" },
      { id: "barrel", x: 445, y: 350, r: 28, label: "A third barrel appeared" },
    ],
  },
  {
    id: "market", name: "Autumn Market", time: 105, paint: paintMarket,
    blurb: "Lanterns, fruit stalls, and a cat with somewhere better to be.",
    diffs: [
      { id: "awning", x: 280, y: 212, r: 42, label: "The middle awning turned purple" },
      { id: "lantern", x: 128, y: 128, r: 28, label: "A lantern is missing" },
      { id: "fruit", x: 74, y: 232, r: 38, label: "Apples became oranges" },
      { id: "sign", x: 468, y: 144, r: 34, label: "The sun sign became a moon" },
      { id: "cat", x: 392, y: 372, r: 40, label: "The market cat wandered off" },
      { id: "bunting", x: 330, y: 104, r: 32, label: "One bunting flag swapped colour" },
      { id: "flowers", x: 70, y: 346, r: 34, label: "The pot blooms turned blue" },
    ],
  },
  {
    id: "garden", name: "Moon Garden", time: 120, paint: paintGarden,
    blurb: "Fireflies, an owl, and a pond that keeps its secrets.",
    diffs: [
      { id: "moon", x: 92, y: 74, r: 42, label: "The crescent moon became full" },
      { id: "owl", x: 458, y: 172, r: 34, label: "The owl has flown away" },
      { id: "mushroom", x: 118, y: 332, r: 30, label: "The toadstool lost its spots" },
      { id: "fireflies", x: 300, y: 198, r: 48, label: "A third firefly swarm drifted in" },
      { id: "bed", x: 214, y: 326, r: 44, label: "The flower bed turned gold" },
      { id: "lantern", x: 372, y: 300, r: 32, label: "A stone lantern went out" },
      { id: "star", x: 252, y: 58, r: 30, label: "The brightest star is missing" },
      { id: "frog", x: 150, y: 380, r: 30, label: "A frog claimed the lily pad" },
    ],
  },
  {
    id: "snow", name: "Snow Village", time: 135, paint: paintSnow,
    blurb: "Chimney smoke, a snowman, and footprints in fresh snow.",
    diffs: [
      { id: "scarf", x: 438, y: 328, r: 36, label: "The snowman's scarf swapped colour" },
      { id: "wreath", x: 149, y: 242, r: 32, label: "The wreath's bow is gone" },
      { id: "smoke", x: 340, y: 160, r: 42, label: "Chimney smoke turned to hearts" },
      { id: "lamp", x: 74, y: 308, r: 32, label: "A street lamp went out" },
      { id: "sled", x: 251, y: 388, r: 42, label: "The sled was repainted purple" },
      { id: "star", x: 518, y: 202, r: 30, label: "A star tops the tall pine" },
      { id: "door", x: 300, y: 299, r: 32, label: "A cottage door turned teal" },
      { id: "rabbit", x: 172, y: 370, r: 38, label: "A rabbit hopped into frame" },
    ],
  },
  {
    id: "oasis", name: "Desert Oasis", time: 150, paint: paintOasis,
    blurb: "A camel, a striped tent, and sunset over still water.",
    diffs: [
      { id: "coconuts", x: 122, y: 232, r: 34, label: "The palm dropped its coconuts" },
      { id: "tent", x: 300, y: 272, r: 46, label: "The tent stripe turned teal" },
      { id: "saddle", x: 432, y: 276, r: 38, label: "The camel's saddle repainted" },
      { id: "cactus", x: 516, y: 322, r: 32, label: "The cactus flower is missing" },
      { id: "jar", x: 196, y: 366, r: 34, label: "A jar's painted pattern changed" },
      { id: "bird", x: 358, y: 76, r: 30, label: "One more bird crossed the sky" },
      { id: "lantern", x: 348, y: 298, r: 30, label: "The tent lantern went dark" },
      { id: "rug", x: 350, y: 380, r: 36, label: "The rug's diamond turned mint" },
      { id: "turtle", x: 128, y: 380, r: 34, label: "A turtle surfaced in the pond" },
    ],
  },
];
