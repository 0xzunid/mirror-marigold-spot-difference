// Mirror & Marigold — every picture is painted in code, twice.
// paintScene(ctx, id, alt, t): alt=false is the left picture, alt=true the
// right one with its eight quiet changes. t is seconds, shared by both
// panels so drifting clouds and twinkling stars never become a ninth
// difference. Coordinates are panel-local (576x452).
import { PANEL_W as W, PANEL_H as H } from './config.js';

// ---------- tiny painting kit ----------
export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
export function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } }
export function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); if (fill) { c.fillStyle = fill; c.fill(); }
}
export function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); }
}
export function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
export function grad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [o, col] of stops) g.addColorStop(o, col);
  c.fillStyle = g; c.fillRect(x, y, w, h);
}
export function star(c, x, y, r, fill, rot = -Math.PI / 2) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = rot + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}
function cloud(c, x, y, s, fill) {
  ell(c, x, y, 34 * s, 15 * s, fill); ell(c, x - 24 * s, y + 5 * s, 24 * s, 11 * s, fill);
  ell(c, x + 26 * s, y + 5 * s, 26 * s, 12 * s, fill); ell(c, x + 2 * s, y - 9 * s, 22 * s, 13 * s, fill);
}
function flower(c, x, y, r, petal, centre) {
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    ell(c, x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, r * 0.55, r * 0.34, petal, a);
  }
  circ(c, x, y, r * 0.48, centre);
}
function tree(c, x, y, s, leaf, trunk = '#6b4226') {
  rr(c, x - 6 * s, y - 70 * s, 12 * s, 74 * s, 5 * s); c.fillStyle = trunk; c.fill();
  circ(c, x, y - 105 * s, 42 * s, leaf); circ(c, x - 34 * s, y - 78 * s, 30 * s, leaf);
  circ(c, x + 34 * s, y - 78 * s, 30 * s, leaf); circ(c, x, y - 132 * s, 28 * s, leaf);
}
function cat(c, x, y, s, body, stripe) {
  ell(c, x, y, 26 * s, 15 * s, body);                       // loaf body
  circ(c, x - 22 * s, y - 12 * s, 13 * s, body);            // head
  poly(c, [[x - 33 * s, y - 20 * s], [x - 30 * s, y - 34 * s], [x - 21 * s, y - 24 * s]], body);
  poly(c, [[x - 18 * s, y - 24 * s], [x - 12 * s, y - 35 * s], [x - 8 * s, y - 21 * s]], body);
  c.beginPath(); c.arc(x + 24 * s, y - 4 * s, 15 * s, -0.4, 2.4);
  c.strokeStyle = body; c.lineWidth = 7 * s; c.lineCap = 'round'; c.stroke();
  line(c, x - 2 * s, y - 14 * s, x - 2 * s, y - 4 * s, stripe, 4 * s);
  line(c, x + 9 * s, y - 14 * s, x + 9 * s, y - 4 * s, stripe, 4 * s);
  circ(c, x - 27 * s, y - 13 * s, 2.2 * s, '#223'); circ(c, x - 17 * s, y - 13 * s, 2.2 * s, '#223');
  ell(c, x - 22 * s, y - 7 * s, 3 * s, 2 * s, '#e88ca0');
}
function bird(c, x, y, s, body, belly) {
  ell(c, x, y, 16 * s, 12 * s, body, -0.3); ell(c, x + 3 * s, y + 4 * s, 10 * s, 7 * s, belly, -0.3);
  circ(c, x + 13 * s, y - 9 * s, 8 * s, body);
  poly(c, [[x + 20 * s, y - 10 * s], [x + 30 * s, y - 6 * s], [x + 20 * s, y - 4 * s]], '#f4a261');
  circ(c, x + 15 * s, y - 11 * s, 2 * s, '#223');
  poly(c, [[x - 14 * s, y - 2 * s], [x - 30 * s, y - 12 * s], [x - 26 * s, y + 4 * s]], body);
  ell(c, x - 2 * s, y - 3 * s, 10 * s, 5 * s, belly, -0.5);
}
function sparkles(c, pts, t, col = 'rgba(255,255,255,.85)') {
  pts.forEach(([x, y, r], i) => {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + i * 1.7));
    c.globalAlpha = a; star(c, x, y, r, col); c.globalAlpha = 1;
  });
}
function frameVignette(c) {
  const g = c.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,10,40,.18)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}

// ---------- I · Marigold Cottage ----------
function garden(c, alt, t) {
  grad(c, 0, 0, W, H, [[0, '#8fd3f4'], [0.55, '#cdeffd'], [1, '#eafbe7']]);
  // sun (difference: rays)
  if (!alt) for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6 + t * 0.05;
    line(c, 492 + Math.cos(a) * 34, 72 + Math.sin(a) * 34, 492 + Math.cos(a) * 48, 72 + Math.sin(a) * 48, '#ffb703', 5);
  }
  circ(c, 492, 72, 30, '#ffd60a'); circ(c, 492, 72, 24, '#ffe66d');
  circ(c, 484, 68, 3, '#8a5a00'); circ(c, 500, 68, 3, '#8a5a00');
  c.beginPath(); c.arc(492, 76, 9, 0.15, Math.PI - 0.15); c.strokeStyle = '#8a5a00'; c.lineWidth = 3; c.stroke();
  const drift = (t * 6) % 640;
  cloud(c, ((90 + drift) % 640) - 40, 58, 0.9, 'rgba(255,255,255,.95)');
  cloud(c, ((330 + drift * 0.7) % 640) - 40, 42, 0.65, 'rgba(255,255,255,.9)');
  cloud(c, 250, 96, 0.55, 'rgba(255,255,255,.75)');
  // hills + lawn
  ell(c, 90, 470, 300, 150, '#95d66b'); ell(c, 510, 480, 300, 160, '#7ec850');
  grad(c, 0, 348, W, 104, [[0, '#69b93f'], [1, '#4c9430']]);
  // apple tree + bird (difference)
  tree(c, 72, 330, 1.05, '#3e8914');
  [[40, 210], [92, 196], [118, 244], [58, 258], [30, 240]].forEach(([x, y]) => circ(c, x, y, 7, '#e63946'));
  line(c, 76, 224, 110, 166, '#6b4226', 6);
  if (!alt) bird(c, 84, 146, 0.95, '#4361ee', '#caf0f8');
  // cottage
  rr(c, 186, 218, 204, 164, 8); c.fillStyle = '#fff3d6'; c.fill();
  c.strokeStyle = 'rgba(160,110,60,.35)'; c.lineWidth = 2; c.stroke();
  for (let y = 244; y < 380; y += 26) line(c, 190, y, 386, y, 'rgba(200,150,90,.25)', 2);
  poly(c, [[168, 224], [288, 128], [408, 224]], '#c1443c');
  poly(c, [[168, 224], [288, 128], [408, 224], [392, 224], [288, 144], [184, 224]], '#e4572e');
  for (let i = 0; i < 7; i++) line(c, 196 + i * 30, 214 - Math.abs(i - 3) * 0, 196 + i * 30, 222, 'rgba(120,30,20,.35)', 3);
  // chimney + smoke (difference: extra curl)
  rr(c, 196, 116, 34, 84, 4); c.fillStyle = '#9d6b53'; c.fill();
  rr(c, 190, 106, 46, 14, 4); c.fillStyle = '#7c4f3a'; c.fill();
  const puffs = alt ? 4 : 3;
  for (let i = 0; i < puffs; i++) {
    const wob = Math.sin(t * 1.6 + i * 1.3) * 3;
    circ(c, 213 + i * 7 + wob, 92 - i * 17, 10 + i * 3.5, `rgba(255,255,255,${0.92 - i * 0.16})`);
  }
  // round window (difference: curtain colour)
  circ(c, 288, 172, 27, '#8a5a33'); circ(c, 288, 172, 22, alt ? '#7b2d8b' : '#ffd166');
  poly(c, [[266, 172], [288, 150], [288, 194]], alt ? '#9d4edd' : '#ffb703');
  line(c, 288, 150, 288, 194, '#8a5a33', 4); line(c, 266, 172, 310, 172, '#8a5a33', 4);
  // side windows with flower boxes
  for (const wx of [214, 362]) {
    rr(c, wx - 24, 252, 48, 54, 6); c.fillStyle = '#aee7ff'; c.fill();
    c.strokeStyle = '#8a5a33'; c.lineWidth = 5; c.stroke();
    line(c, wx, 252, wx, 306, '#8a5a33', 4);
    rr(c, wx - 28, 306, 56, 14, 4); c.fillStyle = '#7c4f3a'; c.fill();
    flower(c, wx - 16, 304, 8, '#ef476f', '#ffd166'); flower(c, wx, 300, 9, '#ff8fab', '#fff');
    flower(c, wx + 16, 304, 8, '#ffd166', '#e4572e');
  }
  // door + wreath (difference)
  rr(c, 262, 262, 52, 120, 22); c.fillStyle = '#2a9d8f'; c.fill();
  c.strokeStyle = '#1d6f65'; c.lineWidth = 4; c.stroke();
  circ(c, 304, 326, 5, '#ffd166');
  if (!alt) {
    c.beginPath(); c.arc(288, 292, 17, 0, 7); c.strokeStyle = '#2d6a4f'; c.lineWidth = 9; c.stroke();
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; circ(c, 288 + Math.cos(a) * 17, 292 + Math.sin(a) * 17, 4.5, '#e63946'); }
    poly(c, [[288, 312], [276, 324], [300, 324]], '#ffd166');
  }
  // path, fence, cat (difference)
  poly(c, [[266, 382], [310, 382], [338, 452], [232, 452]], '#e9d8a6');
  [[288, 400, 26], [284, 424, 32], [292, 446, 38]].forEach(([x, y, w]) => ell(c, x, y, w / 2, 8, '#d9c48f'));
  for (let x = 18; x < 190; x += 28) { rr(c, x, 330, 10, 52, 3); c.fillStyle = '#f4ead5'; c.fill(); poly(c, [[x, 330], [x + 5, 318], [x + 10, 330]], '#f4ead5'); }
  line(c, 14, 344, 196, 344, '#e3d3ae', 6); line(c, 14, 366, 196, 366, '#e3d3ae', 6);
  if (!alt) cat(c, 100, 330, 0.95, '#f4a261', '#d97b36');
  for (let x = 398; x < 566; x += 28) { rr(c, x, 330, 10, 52, 3); c.fillStyle = '#f4ead5'; c.fill(); poly(c, [[x, 330], [x + 5, 318], [x + 10, 330]], '#f4ead5'); }
  line(c, 394, 344, 570, 344, '#e3d3ae', 6); line(c, 394, 366, 570, 366, '#e3d3ae', 6);
  // sunflowers (difference: one pink) + flower bed
  for (const [x, y, s, pink] of [[448, 352, 0.8, false], [486, 326, 1, true], [526, 356, 0.85, false]]) {
    line(c, x, y + 16, x, 424, '#2d6a4f', 6);
    ell(c, x - 14, y + 44, 16, 7, '#40916c', -0.6); ell(c, x + 14, y + 58, 16, 7, '#40916c', 0.6);
    flower(c, x, y, 24 * s, pink && alt ? '#ff70a6' : '#ffb703', '#7f4f24');
  }
  const bed = ['#ef476f', '#ffd166', '#c77dff', '#ff8fab', '#ffffff'];
  for (let i = 0; i < 26; i++) {
    const x = 24 + (i * 83) % 540, y = 402 + (i * 37) % 42;
    if (x > 225 && x < 350) continue;
    flower(c, x, y, 7, bed[i % 5], '#fff3b0');
  }
  // watering can (difference: colour)
  const can = alt ? '#7b2d8b' : '#4361ee';
  rr(c, 402, 380, 44, 30, 8); c.fillStyle = can; c.fill();
  poly(c, [[446, 386], [472, 368], [478, 376], [448, 398]], can);
  circ(c, 476, 371, 7, can);
  c.beginPath(); c.arc(414, 380, 15, Math.PI, 0); c.strokeStyle = can; c.lineWidth = 6; c.stroke();
  ell(c, 424, 382, 16, 6, 'rgba(255,255,255,.45)');
  frameVignette(c);
}

// ---------- II · Lantern Harbour ----------
function harbour(c, alt, t) {
  grad(c, 0, 0, W, H, [[0, '#2b2d5c'], [0.42, '#7b4b94'], [0.62, '#ff9e6b'], [0.66, '#ffd9a0']]);
  sparkles(c, [[60, 40, 5], [180, 30, 4], [300, 52, 5], [410, 34, 4], [350, 96, 4], [130, 84, 4]], t);
  // crescent moon (difference: flipped)
  circ(c, 520, 66, 24, '#f4f1de');
  circ(c, 520 + (alt ? -11 : 11), 58, 20, '#34366b');
  // gulls (difference: extra)
  const gull = (x, y, s) => {
    const flap = Math.sin(t * 5 + x) * 4;
    c.beginPath(); c.moveTo(x - 16 * s, y + flap); c.quadraticCurveTo(x - 6 * s, y - 8 * s, x, y);
    c.quadraticCurveTo(x + 6 * s, y - 8 * s, x + 16 * s, y + flap);
    c.strokeStyle = '#f4f1de'; c.lineWidth = 3.5; c.lineCap = 'round'; c.stroke();
  };
  gull(196, 66, 1); gull(308, 110, 0.8); gull(150, 118, 0.7);
  if (alt) gull(252, 84, 1.05);
  // distant headland + lighthouse (difference: lamp)
  poly(c, [[0, 300], [0, 218], [70, 196], [150, 232], [190, 300]], '#3d348b');
  poly(c, [[58, 232], [78, 116], [114, 116], [134, 232]], '#f4f1de');
  poly(c, [[66, 196], [126, 196], [131, 228], [61, 228]], '#e63946');
  poly(c, [[72, 152], [120, 152], [123, 176], [69, 176]], '#e63946');
  rr(c, 70, 100, 52, 18, 4); c.fillStyle = '#22304a'; c.fill();
  circ(c, 96, 104, 13, alt ? '#5a6274' : '#ffe66d');
  if (!alt) {
    const g = c.createRadialGradient(96, 104, 4, 96, 104, 90);
    g.addColorStop(0, 'rgba(255,230,109,.75)'); g.addColorStop(1, 'rgba(255,230,109,0)');
    c.fillStyle = g; c.beginPath(); c.arc(96, 104, 90, 0, 7); c.fill();
    poly(c, [[108, 96], [300, 60], [300, 150], [108, 114]], 'rgba(255,240,170,.20)');
  }
  poly(c, [[64, 100], [96, 72], [128, 100]], '#22304a');
  rr(c, 88, 206, 16, 26, 7); c.fillStyle = '#22304a'; c.fill();
  // sea
  grad(c, 0, 292, W, 160, [[0, '#2a6f97'], [1, '#123a5c']]);
  for (let i = 0; i < 42; i++) {
    const x = (i * 67 + Math.sin(t * 1.5 + i) * 6) % 580, y = 306 + (i * 29) % 138;
    line(c, x, y, x + 18 + (i % 3) * 8, y, 'rgba(255,200,150,.35)', 3);
  }
  ell(c, 492, 316, 46, 7, 'rgba(255,217,160,.5)');
  // big sailboat: flag (difference), sail star (difference)
  const bob = Math.sin(t * 1.3) * 3;
  line(c, 432, 96 + bob, 432, 300 + bob, '#5c3d2e', 6);
  poly(c, [[432, 84 + bob], [472, 96 + bob], [432, 110 + bob]], alt ? '#2a9d8f' : '#e63946');
  poly(c, [[438, 128 + bob], [438, 288 + bob], [522, 288 + bob]], '#f4f1de');
  poly(c, [[426, 140 + bob], [426, 288 + bob], [348, 288 + bob]], '#ffe8d6');
  if (!alt) star(c, 388, 212 + bob, 26, '#e4572e');
  poly(c, [[438, 150 + bob], [438, 288 + bob], [492, 288 + bob]], 'rgba(200,180,160,.35)');
  poly(c, [[330, 292 + bob], [540, 292 + bob], [506, 330 + bob], [362, 330 + bob]], '#8c4a2f');
  line(c, 330, 292 + bob, 540, 292 + bob, '#ffd166', 6);
  circ(c, 410, 308 + bob, 7, '#ffe66d'); circ(c, 448, 308 + bob, 7, '#ffe66d'); circ(c, 486, 308 + bob, 7, '#ffe66d');
  // little fishing boat: cabin window (difference)
  const bob2 = Math.sin(t * 1.7 + 2) * 2.5;
  poly(c, [[56, 348 + bob2], [244, 348 + bob2], [214, 386 + bob2], [86, 386 + bob2]], '#2a9d8f');
  line(c, 56, 348 + bob2, 244, 348 + bob2, '#ffd166', 6);
  rr(c, 118, 306 + bob2, 66, 44, 6); c.fillStyle = '#f4f1de'; c.fill();
  poly(c, [[110, 308 + bob2], [151, 284 + bob2], [192, 308 + bob2]], '#e63946');
  rr(c, 138, 320 + bob2, 26, 24, 4); c.fillStyle = alt ? '#ffe66d' : '#33526e'; c.fill();
  c.strokeStyle = '#8a5a33'; c.lineWidth = 3; c.stroke();
  line(c, 210, 348 + bob2, 210, 288 + bob2, '#5c3d2e', 5);
  circ(c, 210, 282 + bob2, 8, '#ffd166');
  const lg = c.createRadialGradient(210, 282 + bob2, 2, 210, 282 + bob2, 44);
  lg.addColorStop(0, 'rgba(255,209,102,.8)'); lg.addColorStop(1, 'rgba(255,209,102,0)');
  c.fillStyle = lg; c.beginPath(); c.arc(210, 282 + bob2, 44, 0, 7); c.fill();
  ell(c, 150, 392, 90, 8, 'rgba(255,255,255,.25)');
  // buoy (difference: stripes)
  const bb = Math.sin(t * 2 + 1) * 3;
  poly(c, [[492, 380 + bb], [512, 330 + bb], [532, 380 + bb]], alt ? '#2a9d8f' : '#e63946');
  poly(c, [[499, 360 + bb], [525, 360 + bb], [530, 376 + bb], [494, 376 + bb]], '#f4f1de');
  circ(c, 512, 326 + bb, 8, '#ffd166'); ell(c, 512, 386 + bb, 34, 7, 'rgba(255,255,255,.3)');
  // leaping fish (difference)
  if (!alt) {
    const fy = 384 + Math.sin(t * 2.4) * 4;
    ell(c, 302, fy, 26, 12, '#ffb26b', -0.5);
    poly(c, [[282, fy + 8], [262, fy + 22], [266, fy - 2]], '#e4572e');
    circ(c, 316, fy - 8, 3.5, '#223');
    c.beginPath(); c.arc(302, 404, 30, Math.PI * 1.15, Math.PI * 1.85);
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3.5; c.stroke();
    circ(c, 278, 398, 4, 'rgba(255,255,255,.8)'); circ(c, 326, 398, 5, 'rgba(255,255,255,.8)');
  }
  // foreground dock + crates + lantern post
  rr(c, 0, 420, 210, 32, 0); c.fillStyle = '#5c3d2e'; c.fill();
  for (let x = 12; x < 210; x += 34) line(c, x, 420, x, 452, 'rgba(0,0,0,.3)', 3);
  rr(c, 24, 384, 40, 38, 3); c.fillStyle = '#a9714b'; c.fill(); c.strokeStyle = '#7c4f3a'; c.lineWidth = 3; c.stroke();
  line(c, 24, 384, 64, 422, '#7c4f3a', 3); line(c, 64, 384, 24, 422, '#7c4f3a', 3);
  rr(c, 70, 396, 34, 26, 3); c.fillStyle = '#c08552'; c.fill(); c.stroke();
  frameVignette(c);
}

// ---------- III · The Night Market ----------
function lantern(c, x, y, r, col, t, i) {
  const sway = Math.sin(t * 1.4 + i * 1.9) * 3;
  line(c, x, y - r - 26, x + sway, y - r + 2, 'rgba(255,240,200,.7)', 2);
  ell(c, x + sway, y, r * 0.82, r, col);
  for (const f of [-0.55, 0, 0.55]) {
    c.beginPath(); c.ellipse(x + sway, y, r * 0.82 * Math.cos(f * 1.2), r, 0, 0, 7);
    c.strokeStyle = 'rgba(90,20,40,.35)'; c.lineWidth = 2; c.stroke();
  }
  rr(c, x + sway - 8, y - r - 5, 16, 8, 3); c.fillStyle = '#ffd166'; c.fill();
  line(c, x + sway, y + r, x + sway, y + r + 14, '#ffd166', 3);
  const g = c.createRadialGradient(x + sway, y, 2, x + sway, y, r * 2.1);
  g.addColorStop(0, 'rgba(255,210,110,.4)'); g.addColorStop(1, 'rgba(255,210,110,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x + sway, y, r * 2.1, 0, 7); c.fill();
}
function market(c, alt, t) {
  grad(c, 0, 0, W, H, [[0, '#1e1b4b'], [0.6, '#43236e'], [1, '#5b2a6e']]);
  sparkles(c, [[40, 36, 4], [200, 26, 5], [380, 40, 4], [540, 30, 5], [300, 60, 3]], t);
  circ(c, 540, 52, 17, '#f4f1de'); circ(c, 549, 46, 14, '#241d55');
  // rooftops silhouette
  poly(c, [[0, 452], [0, 250], [60, 210], [120, 250], [120, 452]], 'rgba(24,16,52,.85)');
  poly(c, [[456, 452], [456, 240], [516, 200], [576, 240], [576, 452]], 'rgba(24,16,52,.85)');
  rr(c, 26, 300, 26, 34, 4); c.fillStyle = '#ffd166'; c.fill();
  rr(c, 486, 292, 26, 34, 4); c.fillStyle = '#ffb26b'; c.fill();
  // string bulbs (difference: one out, top right)
  c.beginPath(); c.moveTo(0, 46); c.quadraticCurveTo(288, 116, 576, 40);
  c.strokeStyle = 'rgba(255,240,200,.55)'; c.lineWidth = 2.5; c.stroke();
  for (let i = 0; i <= 12; i++) {
    const u = i / 12, x = 576 * u, y = 46 * (1 - u) * (1 - u) + 2 * 116 * u * (1 - u) + 40 * u * u + 8;
    const out = alt && i === 11;
    circ(c, x, y, 6, out ? '#4a4368' : ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0'][i % 4]);
    if (!out) circ(c, x - 2, y - 2, 2, 'rgba(255,255,255,.85)');
  }
  // hanging lanterns (difference: left one colour)
  lantern(c, 108, 118, 30, alt ? '#06d6a0' : '#ef476f', t, 0);
  lantern(c, 468, 128, 26, '#ffd166', t, 1);
  lantern(c, 64, 196, 20, '#4cc9f0', t, 2);
  lantern(c, 522, 196, 20, '#ff8fab', t, 3);
  // stall frame + sign (difference: moon -> sun)
  rr(c, 128, 168, 16, 252, 5); c.fillStyle = '#6b4226'; c.fill();
  rr(c, 432, 168, 16, 252, 5); c.fillStyle = '#6b4226'; c.fill();
  rr(c, 196, 50, 184, 82, 14); c.fillStyle = '#3a1454'; c.fill();
  c.strokeStyle = '#ffd166'; c.lineWidth = 4; c.stroke();
  if (alt) { circ(c, 288, 80, 15, '#ffd60a'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(c, 288 + Math.cos(a) * 19, 80 + Math.sin(a) * 19, 288 + Math.cos(a) * 26, 80 + Math.sin(a) * 26, '#ffd60a', 4); } }
  else { circ(c, 288, 80, 17, '#ffe66d'); circ(c, 297, 73, 14, '#3a1454'); star(c, 262, 66, 7, '#ffe66d'); }
  c.fillStyle = '#ffe8d6'; c.font = 'bold 17px Georgia, serif'; c.textAlign = 'center';
  c.fillText('N I G H T   S P I C E S', 288, 118);
  // awning (difference: one stripe)
  for (let i = 0; i < 8; i++) {
    const x = 112 + i * 44;
    const col = i % 2 ? '#f4f1de' : (alt && i === 6 ? '#06d6a0' : '#c9184a');
    poly(c, [[x, 168], [x + 44, 168], [x + 50, 206], [x - 6, 206]], col);
    c.beginPath(); c.arc(x + 22, 206, 22, 0, Math.PI); c.fillStyle = col; c.fill();
  }
  line(c, 112, 168, 464, 168, '#6b4226', 6);
  // back shelf + jars (difference: middle jar)
  rr(c, 150, 320, 276, 12, 4); c.fillStyle = '#6b4226'; c.fill();
  const jarCols = ['#e63946', alt ? '#06d6a0' : '#ffb703', '#7b2d8b'];
  [150, 196, 242].forEach((x, i) => {
    rr(c, x - 19, 270, 38, 52, 9); c.fillStyle = 'rgba(220,240,255,.28)'; c.fill();
    rr(c, x - 15, 284, 30, 34, 7); c.fillStyle = jarCols[i]; c.fill();
    rr(c, x - 21, 260, 42, 13, 5); c.fillStyle = '#8a5a33'; c.fill();
    ell(c, x - 7, 294, 5, 12, 'rgba(255,255,255,.5)');
  });
  // hanging dried peppers + garlic strings
  for (const sx of [310, 348, 386]) {
    line(c, sx, 214, sx, 300, 'rgba(255,240,200,.6)', 2);
    for (let i = 0; i < 4; i++) ell(c, sx + (i % 2 ? 7 : -7), 232 + i * 19, 7, 12, sx === 348 ? '#f4ead5' : '#e63946', i % 2 ? 0.5 : -0.5);
  }
  // poster (difference)
  rr(c, 496, 216, 54, 72, 4); c.fillStyle = '#f4ead5'; c.fill();
  c.strokeStyle = '#8a5a33'; c.lineWidth = 3; c.stroke();
  if (alt) { circ(c, 523, 244, 14, '#ffb703'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(c, 523 + Math.cos(a) * 17, 244 + Math.sin(a) * 17, 523 + Math.cos(a) * 23, 244 + Math.sin(a) * 23, '#ffb703', 3); } }
  else { circ(c, 523, 244, 15, '#4361ee'); circ(c, 530, 238, 12, '#f4ead5'); }
  line(c, 508, 270, 538, 270, '#8a5a33', 3); line(c, 512, 279, 534, 279, '#8a5a33', 3);
  // counter + fruit baskets (difference: apples -> oranges)
  rr(c, 128, 384, 320, 68, 6); c.fillStyle = '#7c4f3a'; c.fill();
  rr(c, 118, 372, 340, 18, 6); c.fillStyle = '#a9714b'; c.fill();
  const basket = (x, col, leaf) => {
    poly(c, [[x - 42, 372], [x + 42, 372], [x + 32, 340], [x - 32, 340]], '#b07d4f');
    line(c, x - 38, 356, x + 38, 356, '#8a5a33', 3);
    [[-24, 334], [0, 328], [24, 334], [-12, 344], [12, 344]].forEach(([dx, dy]) => {
      circ(c, x + dx, dy, 13, col); ell(c, x + dx + 5, dy - 13, 7, 4, leaf, -0.6);
    });
  };
  basket(196, '#9d4edd', '#2d6a4f');
  basket(332, alt ? '#fb8500' : '#e63946', '#2d6a4f');
  // scale + coins
  line(c, 416, 372, 416, 322, '#ffd166', 4); line(c, 388, 330, 444, 330, '#ffd166', 4);
  ell(c, 388, 342, 18, 6, '#ffd166'); ell(c, 444, 342, 18, 6, '#ffd166');
  circ(c, 444, 334, 7, '#ffe66d'); circ(c, 388, 334, 6, '#ef476f');
  // ground, rug, cat (difference)
  grad(c, 0, 420, W, 32, [[0, '#3a2560'], [1, '#241640']]);
  poly(c, [[150, 452], [190, 424], [420, 424], [460, 452]], '#8e2a5c');
  poly(c, [[196, 452], [224, 430], [392, 430], [420, 452]], '#c9184a');
  if (!alt) cat(c, 474, 406, 0.92, '#3a3a55', '#26263a');
  circ(c, 96, 428, 16, '#b07d4f'); ell(c, 96, 414, 18, 8, '#e63946');
  frameVignette(c);
}

// ---------- IV · Aurora Observatory ----------
function pine(c, x, y, s, col = '#14532d') {
  rr(c, x - 5 * s, y - 34 * s, 10 * s, 36 * s, 3); c.fillStyle = '#5c3d2e'; c.fill();
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 11) * s, top = y - (58 + i * 34) * s;
    poly(c, [[x - w / 2, top + 44 * s], [x, top], [x + w / 2, top + 44 * s]], col);
    poly(c, [[x - w / 4, top + 20 * s], [x, top], [x + w / 4, top + 20 * s]], 'rgba(240,250,255,.85)');
  }
}
function observatory(c, alt, t) {
  grad(c, 0, 0, W, H, [[0, '#0b1026'], [0.55, '#1d3557'], [1, '#2a4a73']]);
  sparkles(c, [[40, 130, 4], [150, 44, 4], [250, 30, 5], [360, 120, 4], [540, 140, 4], [420, 40, 3]], t);
  for (let i = 0; i < 70; i++) circ(c, (i * 89) % 576, (i * 53) % 240, i % 5 ? 1.4 : 2.4, 'rgba(255,255,255,.8)');
  // aurora ribbons
  for (const [off, col] of [[0, 'rgba(80,255,170,.30)'], [26, 'rgba(120,200,255,.22)'], [52, 'rgba(200,140,255,.16)']]) {
    c.beginPath(); c.moveTo(-10, 96 + off);
    for (let x = 0; x <= 586; x += 36) c.lineTo(x, 96 + off + Math.sin(x / 90 + t * 0.5 + off) * 22 - x * 0.05);
    c.lineTo(586, 150 + off); c.lineTo(-10, 170 + off); c.closePath();
    c.fillStyle = col; c.fill();
  }
  // moon (difference: phase) + bright star (difference)
  circ(c, 84, 72, 26, '#f4f1de');
  circ(c, 84 + (alt ? 20 : 11), 64, alt ? 15 : 21, '#101736');
  if (alt) { star(c, 470, 72, 20, '#ffe66d'); circ(c, 470, 72, 6, '#fff'); }
  else star(c, 470, 72, 8, 'rgba(255,255,255,.9)');
  line(c, 430, 96, 470, 72, 'rgba(255,255,255,.4)', 2); line(c, 470, 72, 512, 100, 'rgba(255,255,255,.4)', 2);
  circ(c, 430, 96, 3.5, '#fff'); circ(c, 512, 100, 3.5, '#fff');
  // mountains + snowfield
  poly(c, [[0, 330], [110, 210], [230, 330]], '#33507a');
  poly(c, [[300, 330], [440, 196], [576, 330]], '#2a4468');
  poly(c, [[86, 240], [110, 210], [134, 240], [118, 232], [104, 244]], '#eaf6ff');
  poly(c, [[412, 228], [440, 196], [468, 228], [450, 218], [432, 232]], '#eaf6ff');
  grad(c, 0, 318, W, 134, [[0, '#dcefff'], [1, '#a9cdea']]);
  for (let i = 0; i < 26; i++) circ(c, (i * 97) % 576, 336 + (i * 41) % 108, 2, 'rgba(255,255,255,.9)');
  // observatory tower + dome window (difference) + telescope lens (difference)
  rr(c, 128, 252, 136, 132, 8); c.fillStyle = '#e8e3d5'; c.fill();
  c.strokeStyle = 'rgba(90,90,120,.4)'; c.lineWidth = 2; c.stroke();
  for (let y = 282; y < 380; y += 28) line(c, 132, y, 260, y, 'rgba(140,140,170,.35)', 2);
  c.beginPath(); c.arc(196, 256, 76, Math.PI, 0); c.closePath(); c.fillStyle = '#8ecae6'; c.fill();
  c.strokeStyle = '#5a7d9a'; c.lineWidth = 4; c.stroke();
  for (const a of [0.35, 0.7, 1.05]) {
    c.beginPath(); c.arc(196, 256, 76, Math.PI + a, Math.PI + a + 0.02); c.stroke();
    line(c, 196 + Math.cos(Math.PI + a) * 76, 256 + Math.sin(Math.PI + a) * 76, 196, 256, 'rgba(90,125,154,.5)', 2);
  }
  poly(c, [[206, 186], [240, 196], [232, 256], [206, 256]], '#22304a');
  // telescope barrel out of the slit
  c.save(); c.translate(252, 214); c.rotate(-0.62);
  rr(c, 0, -13, 86, 26, 10); c.fillStyle = '#c9973f'; c.fill();
  rr(c, 58, -16, 22, 32, 6); c.fillStyle = '#8a5a33'; c.fill();
  ell(c, 82, 0, 7, 14, alt ? '#ef476f' : '#4cc9f0');
  rr(c, -16, -8, 18, 16, 5); c.fillStyle = '#5c3d2e'; c.fill();
  c.restore();
  circ(c, 196, 228, 17, '#5a7d9a'); circ(c, 196, 228, 13, alt ? '#ffe66d' : '#22304a');
  line(c, 196, 215, 196, 241, '#5a7d9a', 3);
  rr(c, 176, 322, 40, 62, 16); c.fillStyle = '#7c4f3a'; c.fill(); circ(c, 206, 356, 4, '#ffd166');
  lanternGlow(c, 152, 330);
  // owl pine (difference)
  pine(c, 62, 404, 1.5); pine(c, 110, 420, 1.1);
  if (!alt) {
    ell(c, 84, 288, 15, 19, '#8a5a33'); ell(c, 84, 296, 10, 12, '#e9d8a6');
    circ(c, 78, 280, 6, '#fff'); circ(c, 90, 280, 6, '#fff');
    circ(c, 78, 280, 3, '#223'); circ(c, 90, 280, 3, '#223');
    poly(c, [[80, 287], [88, 287], [84, 293]], '#ffb703');
    poly(c, [[70, 272], [76, 260], [80, 272]], '#8a5a33'); poly(c, [[88, 272], [92, 260], [98, 272]], '#8a5a33');
  }
  // cabin + window (difference)
  rr(c, 392, 300, 128, 86, 6); c.fillStyle = '#7c4f3a'; c.fill();
  for (let y = 318; y < 384; y += 16) line(c, 394, y, 518, y, 'rgba(60,32,18,.45)', 3);
  poly(c, [[378, 304], [456, 248], [534, 304]], '#5c3d2e');
  poly(c, [[378, 304], [456, 248], [534, 304], [518, 304], [456, 262], [394, 304]], '#f2faff');
  rr(c, 486, 258, 22, 36, 3); c.fillStyle = '#9d6b53'; c.fill();
  circ(c, 497, 246, 9, 'rgba(255,255,255,.85)'); circ(c, 506, 232, 12, 'rgba(255,255,255,.65)');
  rr(c, 432, 308, 46, 44, 5); c.fillStyle = alt ? '#22304a' : '#ffe66d'; c.fill();
  c.strokeStyle = '#4a2e1c'; c.lineWidth = 5; c.stroke();
  line(c, 455, 308, 455, 352, '#4a2e1c', 4); line(c, 432, 330, 478, 330, '#4a2e1c', 4);
  rr(c, 404, 330, 22, 56, 8); c.fillStyle = '#4361ee'; c.fill(); circ(c, 420, 360, 3.5, '#ffd166');
  pine(c, 552, 412, 1.25); pine(c, 372, 424, 0.95);
  // sled (difference: colour) + snowman scarf (difference)
  const sled = alt ? '#2a9d8f' : '#e63946';
  rr(c, 312, 392, 76, 13, 6); c.fillStyle = sled; c.fill();
  for (let i = 0; i < 4; i++) line(c, 322 + i * 18, 392, 322 + i * 18, 405, 'rgba(0,0,0,.3)', 3);
  c.beginPath(); c.moveTo(306, 418); c.lineTo(398, 418); c.quadraticCurveTo(414, 418, 410, 402);
  c.strokeStyle = '#8a5a33'; c.lineWidth = 5; c.stroke();
  line(c, 322, 405, 318, 418, '#8a5a33', 5); line(c, 378, 405, 380, 418, '#8a5a33', 5);
  rr(c, 330, 368, 38, 26, 5); c.fillStyle = '#c9973f'; c.fill(); line(c, 349, 368, 349, 394, '#8a5a33', 3);
  circ(c, 522, 420, 24, '#ffffff'); circ(c, 522, 384, 17, '#ffffff'); circ(c, 522, 356, 12, '#ffffff');
  circ(c, 518, 352, 2.2, '#223'); circ(c, 527, 352, 2.2, '#223');
  poly(c, [[522, 356], [540, 360], [522, 362]], '#fb8500');
  if (!alt) {
    rr(c, 506, 366, 32, 10, 5); c.fillStyle = '#c9184a'; c.fill();
    rr(c, 528, 374, 10, 26, 4); c.fillStyle = '#c9184a'; c.fill();
    line(c, 528, 386, 538, 386, '#ffd166', 3);
  }
  circ(c, 522, 388, 3, '#223'); circ(c, 522, 400, 3, '#223');
  line(c, 506, 382, 482, 362, '#6b4226', 4); line(c, 538, 382, 560, 366, '#6b4226', 4);
  frameVignette(c);
}
function lanternGlow(c, x, y) {
  const g = c.createRadialGradient(x, y, 2, x, y, 40);
  g.addColorStop(0, 'rgba(255,209,102,.85)'); g.addColorStop(1, 'rgba(255,209,102,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, 40, 0, 7); c.fill();
  rr(c, x - 8, y - 12, 16, 24, 5); c.fillStyle = '#22304a'; c.fill();
  rr(c, x - 5, y - 8, 10, 15, 3); c.fillStyle = '#ffd166'; c.fill();
}

// ---------- V · The Coral Post Office ----------
function fish(c, x, y, s, body, stripeCol, stripes = 2) {
  poly(c, [[x - 26 * s, y], [x - 46 * s, y - 16 * s], [x - 46 * s, y + 16 * s]], body);
  ell(c, x - 2 * s, y - 15 * s, 13 * s, 7 * s, body, -0.5);
  ell(c, x, y, 30 * s, 17 * s, body);
  c.save();
  c.beginPath(); c.ellipse(x, y, 30 * s, 17 * s, 0, 0, 7); c.clip();
  for (let i = 0; i < stripes; i++) {
    const sx = x + (10 - i * 16) * s;
    c.beginPath(); c.ellipse(sx, y, 6 * s, 17 * s, 0, 0, 7);
    c.fillStyle = stripeCol; c.fill();
  }
  c.restore();
  circ(c, x + 19 * s, y - 4 * s, 3.4 * s, '#123'); circ(c, x + 20 * s, y - 5 * s, 1.2 * s, '#fff');
  ell(c, x + 2 * s, y + 6 * s, 9 * s, 5 * s, 'rgba(0,0,0,.18)', 0.6);
}
function turtle(c, x, y, s, shell = '#2a9d8f') {
  ell(c, x, y, 40 * s, 27 * s, shell);
  ell(c, x, y - 4 * s, 30 * s, 19 * s, '#57b8a2');
  for (const [dx, dy] of [[-14, -8], [8, -12], [16, 4], [-6, 6]]) {
    c.beginPath(); c.arc(x + dx * s, y + dy * s, 8 * s, 0, 7);
    c.strokeStyle = 'rgba(20,80,70,.55)'; c.lineWidth = 2.5 * s; c.stroke();
  }
  circ(c, x + 46 * s, y - 8 * s, 13 * s, '#7fc8a9');
  circ(c, x + 50 * s, y - 11 * s, 2.6 * s, '#123');
  c.beginPath(); c.arc(x + 50 * s, y - 4 * s, 5 * s, 0.2, 2.2); c.strokeStyle = '#2d6a4f'; c.lineWidth = 2 * s; c.stroke();
  ell(c, x - 26 * s, y + 24 * s, 16 * s, 8 * s, '#7fc8a9', 0.7);
  ell(c, x + 28 * s, y + 24 * s, 16 * s, 8 * s, '#7fc8a9', -0.7);
  ell(c, x - 34 * s, y - 18 * s, 14 * s, 7 * s, '#7fc8a9', -0.7);
  // a letter in a waterproof pouch — this is the post office, after all
  rr(c, x - 16 * s, y - 34 * s, 32 * s, 22 * s, 3); c.fillStyle = '#fff8e7'; c.fill();
  c.strokeStyle = '#c9a86a'; c.lineWidth = 2; c.stroke();
  poly(c, [[x - 16 * s, y - 34 * s], [x, y - 22 * s], [x + 16 * s, y - 34 * s]], '#f4e3bb');
  circ(c, x + 10 * s, y - 28 * s, 4 * s, '#ef476f');
}
function reef(c, alt, t) {
  grad(c, 0, 0, W, H, [[0, '#48cae4'], [0.5, '#0096c7'], [1, '#023e8a']]);
  // god rays
  for (let i = 0; i < 5; i++) {
    const x = 60 + i * 118 + Math.sin(t * 0.6 + i) * 8;
    poly(c, [[x, 0], [x + 34, 0], [x + 90, 452], [x + 20, 452]], 'rgba(255,255,255,.10)');
  }
  for (let i = 0; i < 46; i++) {
    const x = (i * 71) % 576, y = (i * 47 + t * 14) % 452;
    circ(c, x, 452 - y, 1.6 + (i % 3), 'rgba(255,255,255,.35)');
  }
  // distant reef silhouettes
  poly(c, [[0, 452], [0, 360], [80, 322], [170, 368], [240, 452]], 'rgba(3,60,110,.55)');
  poly(c, [[380, 452], [450, 340], [530, 372], [576, 350], [576, 452]], 'rgba(3,60,110,.55)');
  // big turtle + baby (difference)
  turtle(c, 330, 118 + Math.sin(t * 1.1) * 4, 1.05);
  if (!alt) turtle(c, 462, 108 + Math.sin(t * 1.1 + 1) * 4, 0.52, '#57b8a2');
  // clownfish (difference: stripe) + friends
  fish(c, 150, 180 + Math.sin(t * 1.8) * 4, 1, '#fb8500', '#ffffff', alt ? 1 : 2);
  fish(c, 268, 238 + Math.sin(t * 1.5 + 2) * 4, 0.72, '#ffd60a', '#4361ee', 1);
  fish(c, 96, 96 + Math.sin(t * 1.6 + 4) * 3, 0.6, '#4cc9f0', '#ffffff', 1);
  fish(c, 500, 300 + Math.sin(t * 1.4 + 1) * 4, 0.66, '#c77dff', '#ffffff', 1);
  // jellyfish (difference)
  if (!alt) {
    const jy = 212 + Math.sin(t * 1.2) * 5;
    c.beginPath(); c.arc(522, jy, 26, Math.PI, 0); c.closePath(); c.fillStyle = 'rgba(255,143,171,.9)'; c.fill();
    ell(c, 522, jy, 26, 7, '#ff70a6');
    circ(c, 512, jy - 12, 4, 'rgba(255,255,255,.7)'); circ(c, 530, jy - 16, 3, 'rgba(255,255,255,.7)');
    for (let i = -2; i <= 2; i++) {
      c.beginPath(); c.moveTo(522 + i * 10, jy + 4);
      c.quadraticCurveTo(522 + i * 10 + Math.sin(t * 2 + i) * 6, jy + 26, 522 + i * 11, jy + 48);
      c.strokeStyle = 'rgba(255,112,166,.85)'; c.lineWidth = 3.5; c.stroke();
    }
  }
  // bubble column (difference: extra bubbles)
  const nBub = alt ? 7 : 3;
  for (let i = 0; i < nBub; i++) {
    const y = 196 - i * 17 - ((t * 22) % 17);
    circ(c, 392 + Math.sin(i * 2.1 + t * 2) * 7, y, 5 + (i % 3) * 2.4, 'rgba(255,255,255,.28)');
    c.beginPath(); c.arc(392 + Math.sin(i * 2.1 + t * 2) * 7, y, 5 + (i % 3) * 2.4, 0, 7);
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.6; c.stroke();
  }
  // sandy floor
  ell(c, 288, 500, 380, 96, '#f4e3bb'); ell(c, 90, 492, 220, 80, '#ecd9a8');
  for (let i = 0; i < 20; i++) ell(c, (i * 83) % 576, 424 + (i * 29) % 24, 9, 3, 'rgba(190,160,100,.5)');
  // corals (difference: left arm colour)
  const coral = (x, y, s, col) => {
    c.strokeStyle = col; c.lineCap = 'round';
    const branch = (bx, by, a, len, w, depth) => {
      const ex = bx + Math.cos(a) * len, ey = by + Math.sin(a) * len;
      line(c, bx, by, ex, ey, col, w); circ(c, ex, ey, w * 0.62, col);
      if (depth > 0) { branch(ex, ey, a - 0.55, len * 0.72, w * 0.72, depth - 1); branch(ex, ey, a + 0.5, len * 0.68, w * 0.72, depth - 1); }
    };
    branch(x, y, -Math.PI / 2, 44 * s, 13 * s, 3);
  };
  coral(92, 430, 1, alt ? '#06d6a0' : '#ff70a6');
  coral(160, 438, 0.72, '#fb8500');
  coral(448, 436, 0.85, '#c77dff');
  // anemone + seaweed
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI / 2 + (i - 5.5) * 0.22;
    line(c, 356, 434, 356 + Math.cos(a) * 30, 434 + Math.sin(a) * 30, '#ff8fab', 5);
    circ(c, 356 + Math.cos(a) * 30, 434 + Math.sin(a) * 30, 4, '#ffd6e0');
  }
  for (const sx of [36, 540, 404]) for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(sx + i * 12, 446);
    c.quadraticCurveTo(sx + i * 12 + Math.sin(t * 1.6 + i + sx) * 12, 396, sx + i * 12 + Math.sin(t * 1.6 + i * 2) * 16, 352);
    c.strokeStyle = i % 2 ? '#2a9d8f' : '#40916c'; c.lineWidth = 7; c.stroke();
  }
  // treasure chest (difference: gem)
  rr(c, 248, 384, 88, 46, 7); c.fillStyle = '#7c4f3a'; c.fill();
  c.beginPath(); c.arc(292, 386, 44, Math.PI, 0); c.closePath(); c.fillStyle = '#96613f'; c.fill();
  line(c, 248, 386, 336, 386, '#5c3d2e', 5);
  rr(c, 282, 376, 20, 26, 4); c.fillStyle = '#ffd166'; c.fill(); circ(c, 292, 389, 4.5, '#7c4f3a');
  circ(c, 266, 380, 8, '#ffd60a'); circ(c, 318, 380, 8, '#ffd60a'); circ(c, 292, 374, 9, '#ffe66d');
  if (!alt) { poly(c, [[292, 356], [306, 372], [292, 388], [278, 372]], '#06d6a0'); poly(c, [[292, 356], [306, 372], [292, 372]], '#8affd8'); }
  // shell + pearl (difference)
  ell(c, 190, 420, 34, 16, '#ffb3c6');
  for (let i = -3; i <= 3; i++) line(c, 190, 428, 190 + i * 10, 408, 'rgba(200,90,130,.55)', 2.5);
  if (alt) {
    ell(c, 190, 392, 32, 15, '#ff8fab', -0.25);
    circ(c, 190, 404, 11, '#ffffff'); circ(c, 186, 400, 4, '#ffe8f2');
    sparkles(c, [[168, 388, 7], [214, 392, 6]], t);
  }
  // starfish (difference: colour)
  star(c, 500, 406, 24, alt ? '#4361ee' : '#fb8500', -Math.PI / 2 + 0.3);
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - Math.PI / 2 + 0.3; circ(c, 500 + Math.cos(a) * 12, 406 + Math.sin(a) * 12, 2.6, 'rgba(255,255,255,.8)'); }
  circ(c, 500, 406, 4, 'rgba(255,255,255,.85)');
  frameVignette(c);
}

// ---------- VI · The Midnight Bakery ----------
function bakery(c, alt, t) {
  grad(c, 0, 0, W, H, [[0, '#3b2a4a'], [0.7, '#5b3a5e'], [1, '#6e4455']]);
  sparkles(c, [[44, 40, 4], [170, 30, 3], [420, 36, 4], [536, 44, 5]], t);
  circ(c, 532, 58, 19, '#f4f1de'); circ(c, 541, 51, 15, '#3f2d50');
  // shopfront wall
  rr(c, 44, 128, 488, 324, 10); c.fillStyle = '#f7e3c3'; c.fill();
  for (let y = 160; y < 450; y += 34) line(c, 48, y, 528, y, 'rgba(190,140,90,.28)', 2);
  // roof + sign (difference: pastry) + clock (difference: hands)
  poly(c, [[28, 136], [288, 62], [548, 136]], '#8c4a2f');
  poly(c, [[28, 136], [288, 62], [548, 136], [528, 136], [288, 78], [48, 136]], '#a85b38');
  circ(c, 110, 110, 34, '#fff8e7'); c.beginPath(); c.arc(110, 110, 34, 0, 7);
  c.strokeStyle = '#8c4a2f'; c.lineWidth = 5; c.stroke();
  if (alt) { // cupcake
    poly(c, [[92, 112], [128, 112], [121, 134], [99, 134]], '#c9184a');
    ell(c, 110, 104, 19, 13, '#ff8fab'); circ(c, 110, 90, 7, '#e63946');
    line(c, 110, 83, 116, 76, '#2d6a4f', 3);
  } else { // croissant
    c.beginPath(); c.arc(110, 112, 20, Math.PI * 0.15, Math.PI * 1.35); c.strokeStyle = '#d98e4a'; c.lineWidth = 15; c.stroke();
    c.beginPath(); c.arc(110, 112, 20, Math.PI * 0.15, Math.PI * 1.35); c.strokeStyle = 'rgba(140,74,47,.6)'; c.lineWidth = 15;
    c.setLineDash([4, 9]); c.stroke(); c.setLineDash([]);
  }
  circ(c, 288, 92, 30, '#fff8e7'); c.beginPath(); c.arc(288, 92, 30, 0, 7);
  c.strokeStyle = '#5c3d2e'; c.lineWidth = 5; c.stroke();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; circ(c, 288 + Math.cos(a) * 23, 92 + Math.sin(a) * 23, 2, '#8c4a2f'); }
  const ha = alt ? -0.5 : -2.2, ma = alt ? 2.4 : 0.6;
  line(c, 288, 92, 288 + Math.cos(ha) * 15, 92 + Math.sin(ha) * 15, '#22304a', 5);
  line(c, 288, 92, 288 + Math.cos(ma) * 21, 92 + Math.sin(ma) * 21, '#c9184a', 3.5);
  circ(c, 288, 92, 4, '#22304a');
  c.fillStyle = '#8c4a2f'; c.font = 'bold 19px Georgia, serif'; c.textAlign = 'center';
  c.fillText('M I D N I G H T   B A K E R Y', 288, 152);
  // bunting (difference: one flag)
  c.beginPath(); c.moveTo(52, 168); c.quadraticCurveTo(288, 214, 524, 168);
  c.strokeStyle = 'rgba(90,50,30,.6)'; c.lineWidth = 2.5; c.stroke();
  const flagCols = ['#ef476f', '#ffd166', '#06d6a0', '#4cc9f0', '#c77dff'];
  for (let i = 0; i < 11; i++) {
    const u = (i + 0.5) / 11, x = 52 + 472 * u;
    const y = 168 * (1 - u) * (1 - u) + 2 * 214 * u * (1 - u) + 168 * u * u;
    const col = alt && i === 7 ? '#22304a' : flagCols[i % 5];
    poly(c, [[x - 15, y], [x + 15, y], [x, y + 30]], col);
  }
  // big display window (left) with cake (difference: cherry)
  rr(c, 70, 226, 200, 150, 10); c.fillStyle = '#ffe9bd'; c.fill();
  c.strokeStyle = '#8c4a2f'; c.lineWidth = 7; c.stroke();
  line(c, 170, 226, 170, 376, '#8c4a2f', 5);
  const wg = c.createRadialGradient(170, 300, 10, 170, 300, 130);
  wg.addColorStop(0, 'rgba(255,190,90,.55)'); wg.addColorStop(1, 'rgba(255,190,90,0)');
  c.fillStyle = wg; c.fillRect(70, 226, 200, 150);
  // cake stand + three tiers
  line(c, 170, 352, 170, 368, '#8a5a33', 5); ell(c, 170, 370, 34, 6, '#8a5a33');
  rr(c, 118, 322, 104, 30, 8); c.fillStyle = '#fff1f2'; c.fill();
  rr(c, 132, 296, 76, 28, 8); c.fillStyle = '#ffd6e0'; c.fill();
  rr(c, 146, 272, 48, 26, 8); c.fillStyle = '#fff1f2'; c.fill();
  for (const [x, y, w] of [[118, 322, 104], [132, 296, 76], [146, 272, 48]]) {
    c.beginPath(); c.moveTo(x, y + 4);
    for (let dx = 0; dx <= w; dx += 13) c.quadraticCurveTo(x + dx + 6, y + 14, x + dx + 13, y + 4);
    c.lineTo(x + w, y); c.lineTo(x, y); c.closePath(); c.fillStyle = '#ff8fab'; c.fill();
  }
  const cherries = alt ? [[152, 266], [188, 266]] : [[152, 266], [170, 260], [188, 266]];
  for (const [x, y] of cherries) { circ(c, x, y, 8, '#c9184a'); circ(c, x - 3, y - 3, 2.6, '#ffb3c6'); line(c, x, y - 7, x + 5, y - 15, '#2d6a4f', 2.5); }
  // right window with cat (difference) + cookie jar (difference)
  rr(c, 306, 226, 200, 150, 10); c.fillStyle = '#ffe9bd'; c.fill();
  c.strokeStyle = '#8c4a2f'; c.lineWidth = 7; c.stroke();
  line(c, 406, 226, 406, 376, '#8c4a2f', 5);
  rr(c, 452, 128, 96, 84, 10); c.fillStyle = '#2b2d5c'; c.fill();
  c.strokeStyle = '#8c4a2f'; c.lineWidth = 6; c.stroke();
  line(c, 500, 128, 500, 212, '#8c4a2f', 4);
  sparkles(c, [[472, 146, 4], [528, 196, 4]], t);
  if (!alt) cat(c, 500, 192, 0.78, '#22223a', '#10101e');
  rr(c, 446, 206, 108, 10, 4); c.fillStyle = '#8c4a2f'; c.fill();
  // cookie jar on the counter inside right window
  rr(c, 400, 252, 60, 72, 12); c.fillStyle = 'rgba(210,235,255,.45)'; c.fill();
  c.strokeStyle = 'rgba(120,160,190,.8)'; c.lineWidth = 3; c.stroke();
  const cookies = alt ? [[420, 306], [444, 310]] : [[418, 282], [444, 278], [420, 306], [444, 310], [431, 294]];
  for (const [x, y] of cookies) {
    circ(c, x, y, 12, '#d98e4a');
    circ(c, x - 4, y - 3, 2.2, '#5c3d2e'); circ(c, x + 4, y + 2, 2.2, '#5c3d2e'); circ(c, x, y + 6, 2, '#5c3d2e');
  }
  rr(c, 396, 240, 68, 15, 6); c.fillStyle = '#c9184a'; c.fill(); circ(c, 430, 238, 7, '#e63946');
  // bread shelf (difference: a loaf) inside right window, lower left of it
  rr(c, 312, 352, 86, 9, 4); c.fillStyle = '#8c4a2f'; c.fill();
  const loaves = alt ? [[334, 338]] : [[334, 338], [368, 338]];
  for (const [x, y] of loaves) {
    ell(c, x, y, 17, 13, '#e0a458');
    line(c, x - 8, y - 9, x - 2, y - 3, '#b97a35', 3); line(c, x + 1, y - 10, x + 7, y - 4, '#b97a35', 3);
  }
  // door centre-bottom + plant (difference: bloom) + lamp
  rr(c, 252, 330, 72, 122, 26); c.fillStyle = '#2a9d8f'; c.fill();
  c.strokeStyle = '#1d6f65'; c.lineWidth = 5; c.stroke();
  rr(c, 268, 348, 40, 44, 8); c.fillStyle = '#ffe9bd'; c.fill(); c.strokeStyle = '#1d6f65'; c.stroke();
  circ(c, 314, 402, 5, '#ffd166');
  poly(c, [[62, 452], [74, 408], [94, 408], [106, 452]], '#c1443c');
  rr(c, 58, 400, 52, 14, 5); c.fillStyle = '#a83a34'; c.fill();
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.42;
    ell(c, 84 + Math.cos(a) * 24, 398 + Math.sin(a) * 24, 17, 8, i % 2 ? '#40916c' : '#2d6a4f', a);
  }
  if (alt) flower(c, 84, 388, 15, '#ff70a6', '#ffd166');
  lanternGlow(c, 500, 404);
  line(c, 500, 452, 500, 418, '#22304a', 6);
  // pavement
  grad(c, 0, 428, W, 24, [[0, '#4a3555'], [1, '#33233f']]);
  for (let x = 20; x < 576; x += 58) ell(c, x, 442, 24, 5, 'rgba(255,220,180,.16)');
  frameVignette(c);
}

const PAINTERS = { garden, harbour, market, observatory, reef, bakery };
export function paintScene(c, id, alt, t) {
  c.save();
  c.beginPath(); c.rect(0, 0, W, H); c.clip();
  PAINTERS[id](c, alt, t);
  c.restore();
}
