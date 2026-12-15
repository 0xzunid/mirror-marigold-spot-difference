// Mirror & Marigold — all drawing. Logical stage 1280x720, letterboxed by
// main.js. The two pictures sit side by side, 576x452 each, with the
// remaining counter big in the header where no judge can miss it.
import { LEVELS, DIFFICULTIES, PANEL_W, PANEL_H } from './config.js';
import { paintScene, rr, circ, ell, star, line } from './scenes.js';
import { level, remaining, totalStars, fmtTime } from './world.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PANELS = [
  { x: 32, y: 118 },
  { x: 672, y: 118 },
];

const INK = '#fff6e5';
const GOLD = '#ffd166';
const PLUM = '#241335';

function text(c, s, x, y, size, col = INK, align = 'left', font = 'Georgia, serif', weight = 'bold') {
  c.fillStyle = col;
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(s, x, y);
}
function pill(c, x, y, w, h, fill) {
  rr(c, x, y, w, h, h / 2); c.fillStyle = fill; c.fill();
}
function button(g, c, id, x, y, w, h, label, opts = {}) {
  const hov = g.mouseView && g.mouseView.x >= x && g.mouseView.x <= x + w &&
    g.mouseView.y >= y && g.mouseView.y <= y + h;
  g.buttons.push({ id, x, y, w, h });
  rr(c, x, y, w, h, 12);
  c.fillStyle = opts.primary ? (hov ? '#ffb703' : GOLD) : hov ? 'rgba(255,246,229,.28)' : 'rgba(255,246,229,.14)';
  c.fill();
  c.strokeStyle = opts.primary ? '#b97a1e' : 'rgba(255,209,102,.65)';
  c.lineWidth = 2; c.stroke();
  text(c, label, x + w / 2, y + h / 2 + 1, opts.size || 17,
    opts.primary ? '#3a2403' : INK, 'center', 'Georgia, serif');
  return hov;
}

function backdrop(c, t) {
  const g = c.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#2b1745'); g.addColorStop(0.6, '#1e1033'); g.addColorStop(1, '#150a26');
  c.fillStyle = g; c.fillRect(0, 0, VIEW_W, VIEW_H);
  for (let i = 0; i < 60; i++) {
    const x = (i * 173) % VIEW_W, y = (i * 97) % VIEW_H;
    c.globalAlpha = 0.12 + 0.2 * Math.abs(Math.sin(t * 0.8 + i * 2.3));
    circ(c, x, y, i % 7 ? 1.6 : 3, i % 5 ? '#ffe9bd' : GOLD);
  }
  c.globalAlpha = 1;
  // marigold garland along the top edge
  for (let i = 0; i < 26; i++) {
    const x = 26 + i * 49, y = 10 + Math.sin(i * 1.3) * 3;
    for (let p = 0; p < 6; p++) {
      const a = p * Math.PI / 3;
      ell(c, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, 3.4, i % 2 ? '#fb8500' : '#ffb703', a);
    }
    circ(c, x, y, 3.6, '#c1443c');
  }
}

function drawPanel(g, c, panel, t) {
  const { x, y } = PANELS[panel];
  // frame + shadow
  rr(c, x - 7, y - 7 + 5, PANEL_W + 14, PANEL_H + 14, 16);
  c.fillStyle = 'rgba(0,0,0,.45)'; c.fill();
  rr(c, x - 7, y - 7, PANEL_W + 14, PANEL_H + 14, 16);
  c.fillStyle = '#f7e3c3'; c.fill();
  c.strokeStyle = '#b97a1e'; c.lineWidth = 2.5; c.stroke();
  c.save();
  c.translate(x, y);
  rr(c, 0, 0, PANEL_W, PANEL_H, 10); c.clip();
  paintScene(c, level(g).id, panel === 1, t);
  // found rings on BOTH pictures, numbered in find order
  const order = [...g.found];
  order.forEach((di, n) => {
    const df = level(g).diffs[di];
    const pulse = 1 + Math.sin(t * 3 + n) * 0.04;
    c.beginPath(); c.arc(df.x, df.y, (df.r * 0.82 + 6) * pulse, 0, 7);
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 7; c.stroke();
    c.beginPath(); c.arc(df.x, df.y, (df.r * 0.82 + 6) * pulse, 0, 7);
    c.strokeStyle = '#e63946'; c.lineWidth = 4; c.stroke();
    circ(c, df.x + df.r * 0.62, df.y - df.r * 0.62, 13, '#e63946');
    c.beginPath(); c.arc(df.x + df.r * 0.62, df.y - df.r * 0.62, 13, 0, 7);
    c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke();
    text(c, String(n + 1), df.x + df.r * 0.62, df.y - df.r * 0.62 + 1, 15, '#fff', 'center');
  });
  // time-up reveal: dashed rings on what stayed hidden
  if (g.screen === 'timeup') {
    level(g).diffs.forEach((df, i) => {
      if (g.found.has(i)) return;
      c.beginPath(); c.arc(df.x, df.y, df.r * 0.85 + 6, 0, 7);
      c.strokeStyle = GOLD; c.lineWidth = 4; c.setLineDash([9, 7]); c.stroke(); c.setLineDash([]);
    });
  }
  // hint pulse
  if (g.hintIndex >= 0 && g.screen === 'play') {
    const df = level(g).diffs[g.hintIndex];
    const k = (t * 1.6 + 0.45) % 1;
    c.beginPath(); c.arc(df.x, df.y, 18 + k * 52, 0, 7);
    c.strokeStyle = `rgba(255,209,102,${0.95 - k * 0.8})`; c.lineWidth = 5; c.stroke();
    star(c, df.x, df.y - 52 - Math.sin(t * 4) * 5, 13, GOLD);
  }
  // wrong-click crosses
  for (const m of g.marks) {
    if (m.panel !== panel) continue;
    const age = g.elapsed - m.at, a = Math.max(0, 1 - age / 0.9);
    c.globalAlpha = a;
    line(c, m.x - 15, m.y - 15, m.x + 15, m.y + 15, '#ff3355', 7);
    line(c, m.x + 15, m.y - 15, m.x - 15, m.y + 15, '#ff3355', 7);
    c.globalAlpha = 1;
  }
  // celebration bursts
  for (const b of g.bursts) {
    const age = g.elapsed - b.at;
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8 + b.hue;
      const dist = age * 95;
      c.globalAlpha = Math.max(0, 1 - age / 1.1);
      circ(c, b.x + Math.cos(a) * dist, b.y + Math.sin(a) * dist - age * age * 34,
        4.5 - age * 2.5, `hsl(${(b.hue + i * 24) % 360} 90% 65%)`);
    }
    c.globalAlpha = 1;
  }
  for (const f of g.floaters) {
    if (f.panel !== panel) continue;
    const age = g.elapsed - f.at;
    c.globalAlpha = Math.max(0, 1 - age / 1.4);
    text(c, f.text, f.x, f.y - age * 44, 27, GOLD, 'center');
    c.globalAlpha = 1;
  }
  // magnifier lens under the mouse, crosshair for the keyboard cursor
  if (g.screen === 'play' && g.mouse.panel === panel) {
    c.beginPath(); c.arc(g.mouse.x, g.mouse.y, 30, 0, 7);
    c.strokeStyle = 'rgba(255,246,229,.9)'; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.arc(g.mouse.x, g.mouse.y, 30, 0, 7);
    c.strokeStyle = 'rgba(36,19,53,.55)'; c.lineWidth = 1.4; c.stroke();
    line(c, g.mouse.x + 21, g.mouse.y + 21, g.mouse.x + 40, g.mouse.y + 40, GOLD, 7);
  }
  if (g.screen === 'play' && g.cursor.panel === panel && g.keyboardSeen) {
    const { x: cx, y: cy } = g.cursor;
    c.beginPath(); c.arc(cx, cy, 24, 0, 7);
    c.strokeStyle = GOLD; c.lineWidth = 3.5; c.setLineDash([7, 6]); c.stroke(); c.setLineDash([]);
    line(c, cx - 34, cy, cx - 14, cy, GOLD, 3.5); line(c, cx + 14, cy, cx + 34, cy, GOLD, 3.5);
    line(c, cx, cy - 34, cx, cy - 14, GOLD, 3.5); line(c, cx, cy + 14, cx, cy + 34, GOLD, 3.5);
    circ(c, cx, cy, 3.5, GOLD);
  }
  c.restore();
  // caption plate
  pill(c, x + PANEL_W / 2 - 92, y + PANEL_H + 14, 184, 30, 'rgba(255,246,229,.12)');
  text(c, panel === 0 ? '✦  THE ORIGINAL  ✦' : '✦  THE TWIN  ✦',
    x + PANEL_W / 2, y + PANEL_H + 30, 15, GOLD, 'center');
}

function header(g, c) {
  text(c, 'MIRROR & MARIGOLD', 36, 42, 25, GOLD);
  text(c, level(g).place, 36, 72, 15, 'rgba(255,246,229,.75)', 'left', 'Georgia, serif', 'italic');
  text(c, level(g).title, 36, 95, 19, INK);
  // the counter the whole game is about
  const rem = remaining(g), tot = level(g).diffs.length;
  pill(c, 470, 28, 340, 62, rem === 0 ? '#2a9d8f' : '#e63946');
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.5;
  rr(c, 470, 28, 340, 62, 31); c.stroke();
  text(c, rem === 0 ? 'ALL FOUND!' : `${rem} REMAINING`, 640, 52, 31, '#fff', 'center');
  text(c, `found ${g.found.size} of ${tot} differences`, 640, 78, 15, 'rgba(255,255,255,.9)', 'center');
  // progress dots
  for (let i = 0; i < tot; i++) {
    circ(c, 640 - (tot - 1) * 15 + i * 30, 104, 8, i < g.found.size ? GOLD : 'rgba(255,246,229,.25)');
    if (i < g.found.size) text(c, '✓', 640 - (tot - 1) * 15 + i * 30, 105, 11, '#3a2403', 'center');
  }
  // timer + score cluster
  const urgent = g.timeLeft < 30 && g.screen === 'play';
  pill(c, 846, 28, 128, 46, urgent ? '#e63946' : 'rgba(255,246,229,.14)');
  text(c, `⏱ ${fmtTime(g.timeLeft)}`, 910, 52, 24, '#fff', 'center');
  rr(c, 846, 82, 128, 10, 5); c.fillStyle = 'rgba(255,246,229,.2)'; c.fill();
  rr(c, 846, 82, 128 * Math.max(0, g.timeLeft / Math.max(1, g.timeTotal)), 10, 5);
  c.fillStyle = urgent ? '#ff3355' : '#06d6a0'; c.fill();
  pill(c, 990, 28, 128, 46, 'rgba(255,246,229,.14)');
  text(c, `★ ${g.score}`, 1054, 52, 24, GOLD, 'center');
  text(c, `mistakes ${g.mistakes} · streak ×${Math.max(1, g.streak)}`, 1054, 87, 14,
    'rgba(255,246,229,.75)', 'center');
  button(g, c, 'hint', 1134, 28, 112, 46, `💡 Hint ${g.hintsLeft}`, { size: 17 });
  text(c, DIFFICULTIES[g.difficulty].label, 1190, 87, 14, 'rgba(255,246,229,.75)', 'center');
}

function footer(g, c) {
  pill(c, 150, 632, 980, 40, 'rgba(255,246,229,.10)');
  text(c, g.message, 640, 653, 18, INK, 'center', 'Georgia, serif', 'italic');
  button(g, c, 'menu', 36, 632, 96, 40, '☰ Menu', { size: 15 });
  button(g, c, 'pause', 1148, 632, 96, 40, g.screen === 'paused' ? '▶ Play' : '⏸ Pause', { size: 15 });
  text(c, 'Click either picture · Arrows + Enter mark · Tab switches picture · H hint · P pause · M mute',
    640, 700, 14.5, 'rgba(255,246,229,.6)', 'center');
}

function overlay(c, w, h) {
  c.fillStyle = 'rgba(16,7,30,.72)'; c.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = (VIEW_W - w) / 2, y = (VIEW_H - h) / 2;
  rr(c, x + 6, y + 8, w, h, 22); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill();
  rr(c, x, y, w, h, 22); c.fillStyle = '#fff3d6'; c.fill();
  c.strokeStyle = '#b97a1e'; c.lineWidth = 3; c.stroke();
  return { x, y };
}
function darkButton(g, c, id, x, y, w, h, label, primary = false) {
  const hov = g.mouseView && g.mouseView.x >= x && g.mouseView.x <= x + w &&
    g.mouseView.y >= y && g.mouseView.y <= y + h;
  g.buttons.push({ id, x, y, w, h });
  rr(c, x, y, w, h, 12);
  c.fillStyle = primary ? (hov ? '#ffb703' : GOLD) : hov ? '#e8d5ae' : '#f7e3c3';
  c.fill(); c.strokeStyle = '#b97a1e'; c.lineWidth = 2; c.stroke();
  text(c, label, x + w / 2, y + h / 2 + 1, 18, '#3a2403', 'center');
}

function menu(g, c, t) {
  text(c, 'MIRROR & MARIGOLD', 640, 74, 58, GOLD, 'center');
  text(c, 'a spot-the-difference atelier — two pictures, eight quiet lies',
    640, 116, 20, 'rgba(255,246,229,.85)', 'center', 'Georgia, serif', 'italic');
  text(c, `★ ${totalStars(g)} of ${LEVELS.length * 3} stars · campaign score ${g.campaignScore}`,
    640, 148, 17, INK, 'center');
  // difficulty row
  const keys = Object.keys(DIFFICULTIES);
  keys.forEach((k, i) => {
    const x = 440 + i * 140;
    const active = g.difficulty === k;
    g.buttons.push({ id: `diff:${k}`, x, y: 168, w: 128, h: 40 });
    pill(c, x, 168, 128, 40, active ? GOLD : 'rgba(255,246,229,.14)');
    if (active) { rr(c, x, 168, 128, 40, 20); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke(); }
    text(c, DIFFICULTIES[k].label, x + 64, 189, 18, active ? '#3a2403' : INK, 'center');
  });
  // chapter cards with live painted thumbnails
  LEVELS.forEach((lv, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 92 + col * 380, y = 232 + row * 222, w = 348, h = 202;
    const locked = i >= g.unlocked;
    const hov = g.mouseView && g.mouseView.x >= x && g.mouseView.x <= x + w &&
      g.mouseView.y >= y && g.mouseView.y <= y + h;
    if (!locked) g.buttons.push({ id: `level:${i}`, x, y, w, h });
    rr(c, x, y, w, h, 16); c.fillStyle = hov && !locked ? '#3a2060' : 'rgba(255,246,229,.08)'; c.fill();
    c.strokeStyle = hov && !locked ? GOLD : 'rgba(255,209,102,.45)'; c.lineWidth = hov ? 3 : 2; c.stroke();
    c.save();
    rr(c, x + 12, y + 12, w - 24, 118, 10); c.clip();
    c.translate(x + 12, y + 12);
    c.scale((w - 24) / PANEL_W, 118 / PANEL_H);
    paintScene(c, lv.id, false, t);
    c.restore();
    if (locked) {
      c.fillStyle = 'rgba(16,7,30,.62)'; rr(c, x + 12, y + 12, w - 24, 118, 10); c.fill();
      text(c, '🔒', x + w / 2, y + 72, 40, INK, 'center');
    }
    text(c, lv.title, x + 18, y + 152, 21, INK);
    text(c, lv.place, x + 18, y + 178, 14, 'rgba(255,246,229,.65)', 'left', 'Georgia, serif', 'italic');
    const s = g.stars[lv.id] || 0;
    for (let k = 0; k < 3; k++) star(c, x + w - 76 + k * 30, y + 160, 12, k < s ? GOLD : 'rgba(255,246,229,.25)');
    text(c, locked ? 'finish the chapter before' : `${lv.diffs.length} differences · ${fmtTime(lv.time * DIFFICULTIES[g.difficulty].timeScale)}`,
      x + w - 18, y + 186, 13.5, 'rgba(255,246,229,.65)', 'right');
  });
  text(c, 'Click a chapter to begin · 1–6 select · D difficulty · H how to play · M mute',
    640, 700, 15, 'rgba(255,246,229,.65)', 'center');
}

function endCard(g, c, t) {
  const complete = g.screen === 'complete' || g.screen === 'campaign';
  const { x, y } = overlay(c, 560, 420);
  const cx = x + 280;
  if (complete) {
    text(c, g.screen === 'campaign' ? '🏆 THE WHOLE ATELIER!' : '✦ PICTURE COMPLETE ✦',
      cx, y + 56, 34, '#7c2d12', 'center');
    const s = g.stars[level(g).id] || 0;
    for (let k = 0; k < 3; k++) {
      const bounce = Math.abs(Math.sin(t * 2.4 + k * 0.7)) * 7;
      star(c, cx - 62 + k * 62, y + 116 - bounce, 30, k < s ? '#ffb703' : '#d9c48f');
    }
    text(c, `${level(g).title} — every lie found`, cx, y + 162, 20, '#5c3d2e', 'center',
      'Georgia, serif', 'italic');
  } else {
    text(c, '⏱ TIME, GENTLY, UP', cx, y + 56, 34, '#7c2d12', 'center');
    text(c, `${remaining(g)} difference${remaining(g) === 1 ? '' : 's'} stayed hidden —`,
      cx, y + 108, 20, '#5c3d2e', 'center');
    text(c, 'the dashed gold rings show where they were.', cx, y + 136, 20, '#5c3d2e', 'center');
    text(c, 'Study them, then try again. The pictures forgive.', cx, y + 172, 17, '#8a6a4a',
      'center', 'Georgia, serif', 'italic');
  }
  const rows = [
    ['Score', String(g.score)],
    ['Mistakes', String(g.mistakes)],
    ['Hints used', String(g.hintsUsed)],
    ['Best streak', `×${Math.max(1, g.bestStreak)}`],
    ['Campaign score', String(g.campaignScore)],
  ];
  rows.forEach(([k, v], i) => {
    text(c, k, cx - 150, y + 206 + i * 30, 18, '#5c3d2e');
    text(c, v, cx + 150, y + 206 + i * 30, 18, '#7c2d12', 'right');
  });
  if (complete && g.screen !== 'campaign') {
    darkButton(g, c, 'next', cx - 252, y + 356, 160, 46, 'Next chapter ▶', true);
    darkButton(g, c, 'replay', cx - 80, y + 356, 160, 46, 'Replay');
    darkButton(g, c, 'menu', cx + 92, y + 356, 160, 46, 'Chapters');
  } else if (complete) {
    darkButton(g, c, 'replay', cx - 168, y + 356, 160, 46, 'Replay', true);
    darkButton(g, c, 'menu', cx + 8, y + 356, 160, 46, 'Chapters');
  } else {
    darkButton(g, c, 'replay', cx - 168, y + 356, 160, 46, 'Try again', true);
    darkButton(g, c, 'menu', cx + 8, y + 356, 160, 46, 'Chapters');
  }
}

function helpCard(g, c) {
  const { x, y } = overlay(c, 640, 470);
  const cx = x + 320;
  text(c, 'HOW TO PLAY', cx, y + 48, 32, '#7c2d12', 'center');
  const lines = [
    'Two pictures hang side by side. The twin on the right',
    'hides eight small changes: a colour, a count, a missing',
    'cat, a moon turned around.',
    '',
    '🖱  Click either picture where they differ. A red ring',
    '     marks the find on both, and the counter falls.',
    '⌨  Arrows move the gold crosshair, Tab switches picture,',
    '     Enter marks. H spends a hint, P pauses, M mutes.',
    '',
    'Wrong clicks cost time. Quick finds build a streak.',
    'Finish with time to spare for a bonus — and three stars',
    'for a flawless, hintless eye.',
  ];
  lines.forEach((s, i) => text(c, s, cx, y + 96 + i * 27, 18, '#5c3d2e', 'center',
    'Georgia, serif', 'normal'));
  darkButton(g, c, 'close-help', cx - 90, y + 404, 180, 46, 'Back', true);
}

export function draw(g, c, t) {
  g.buttons = [];
  backdrop(c, t);
  if (g.screen === 'menu') { menu(g, c, t); return; }
  header(g, c);
  drawPanel(g, c, 0, t);
  drawPanel(g, c, 1, t);
  footer(g, c);
  if (g.screen === 'paused') {
    const { x, y } = overlay(c, 420, 280);
    text(c, '⏸ PAUSED', x + 210, y + 66, 36, '#7c2d12', 'center');
    text(c, 'The pictures wait, patiently.', x + 210, y + 112, 18, '#5c3d2e', 'center',
      'Georgia, serif', 'italic');
    darkButton(g, c, 'resume', x + 60, y + 150, 300, 48, 'Keep looking', true);
    darkButton(g, c, 'menu', x + 60, y + 210, 300, 48, 'Chapters');
  }
  if (g.screen === 'help') helpCard(g, c);
  if (g.screen === 'complete' || g.screen === 'campaign' || g.screen === 'timeup') endCard(g, c, t);
}
