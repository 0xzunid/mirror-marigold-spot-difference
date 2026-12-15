// Mirror & Marigold — shell: canvas letterbox, event wiring, sound cues,
// saved stars. The rules live in world.js, the pictures in scenes.js.
import { createGame, startLevel, clickAt, useHint, tick, moveCursor, switchPanel, say } from './world.js';
import { draw, VIEW_W, VIEW_H } from './render.js';
import { toStage, panelAt, buttonAt, KEYS, ARROWS } from './input.js';
import { stageShot } from './shots.js';
import { LEVELS, DIFFICULTIES } from './config.js';
import * as sfx from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const c = canvas.getContext('2d');
const g = createGame();
g.mouseView = { x: -99, y: -99 };
g.keyboardSeen = false;
g.buttons = [];

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const isShot = shot && stageShot(g, shot);

// Saved progress (stars + unlocks) — best effort, the game runs without it.
if (!isShot) {
  try {
    const saved = JSON.parse(localStorage.getItem('mirror-marigold') || 'null');
    if (saved) {
      g.stars = saved.stars || {};
      g.unlocked = Math.max(1, Math.min(LEVELS.length, saved.unlocked || 1));
      g.campaignScore = saved.campaignScore || 0;
      if (DIFFICULTIES[saved.difficulty]) g.difficulty = saved.difficulty;
    }
  } catch { /* private mode: play unsaved */ }
}
function save() {
  if (isShot) return;
  try {
    localStorage.setItem('mirror-marigold', JSON.stringify({
      stars: g.stars, unlocked: g.unlocked,
      campaignScore: g.campaignScore, difficulty: g.difficulty,
    }));
  } catch { /* ignore */ }
}

function announce() { if (status) status.textContent = g.message; }

function act(id) {
  sfx.ensureAudio();
  if (id.startsWith('level:')) {
    startLevel(g, Number(id.slice(6)));
    sfx.sClick();
  } else if (id.startsWith('diff:')) {
    g.difficulty = id.slice(5);
    sfx.sClick(); save();
  } else if (id === 'hint') {
    if (useHint(g)) sfx.sHint(); else sfx.sAlready();
  } else if (id === 'menu') {
    g.screen = 'menu'; sfx.sClick(); save();
  } else if (id === 'pause') {
    if (g.screen === 'play') g.screen = 'paused';
    else if (g.screen === 'paused') g.screen = 'play';
    sfx.sClick();
  } else if (id === 'resume') {
    g.screen = 'play'; sfx.sClick();
  } else if (id === 'next') {
    startLevel(g, Math.min(LEVELS.length - 1, g.levelIndex + 1)); sfx.sClick();
  } else if (id === 'replay') {
    startLevel(g, g.levelIndex); sfx.sClick();
  } else if (id === 'close-help') {
    g.screen = g.returnTo || 'menu'; sfx.sClick();
  }
  announce();
}

function mark(panel, x, y) {
  sfx.ensureAudio();
  const ev = clickAt(g, panel, x, y);
  if (ev === 'found') sfx.sFound(g.streak);
  else if (ev === 'done') { sfx.sFound(g.streak); sfx.sComplete(); save(); }
  else if (ev === 'wrong') sfx.sWrong();
  else if (ev === 'already') sfx.sAlready();
  else if (ev === 'timeup') sfx.sTimeup();
  announce();
}

canvas.addEventListener('pointermove', (e) => {
  const stage = toStage(canvas, e.clientX, e.clientY);
  g.mouseView = stage;
  const hit = panelAt(stage);
  g.mouse = hit ? { panel: hit.panel, x: hit.x, y: hit.y } : { panel: -1, x: 0, y: 0 };
});
canvas.addEventListener('pointerdown', (e) => {
  const stage = toStage(canvas, e.clientX, e.clientY);
  g.mouseView = stage;
  const id = buttonAt(g, stage);
  if (id) { act(id); return; }
  const hit = panelAt(stage);
  if (hit && g.screen === 'play') mark(hit.panel, hit.x, hit.y);
});

window.addEventListener('keydown', (e) => {
  const key = e.key;
  if ([' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab'].includes(key)) e.preventDefault();
  sfx.ensureAudio();
  if (KEYS.mute.includes(key)) {
    g.muted = !g.muted; sfx.setMuted(g.muted);
    say(g, g.muted ? 'Sound off.' : 'Sound on.'); announce();
    return;
  }
  if (g.screen === 'menu') {
    if (/^[1-6]$/.test(key)) {
      const i = Number(key) - 1;
      if (i < g.unlocked) act(`level:${i}`);
    } else if (KEYS.difficulty.includes(key)) {
      const keys = Object.keys(DIFFICULTIES);
      g.difficulty = keys[(keys.indexOf(g.difficulty) + 1) % keys.length];
      sfx.sClick(); save();
    } else if (KEYS.help.includes(key) || KEYS.hint.includes(key)) {
      g.returnTo = 'menu'; g.screen = 'help';
    }
    return;
  }
  if (g.screen === 'help') { act('close-help'); return; }
  if (KEYS.pause.includes(key)) { act('pause'); return; }
  if (g.screen === 'complete' || g.screen === 'campaign' || g.screen === 'timeup') {
    if (KEYS.next.includes(key) && g.screen === 'complete') act('next');
    else if (KEYS.restart.includes(key)) act('replay');
    else if (KEYS.menu.includes(key)) act('menu');
    return;
  }
  if (g.screen !== 'play') return;
  g.keyboardSeen = true;
  if (key === 'Tab') { switchPanel(g); sfx.sClick(); return; }
  const arrow = ARROWS[key];
  if (arrow) {
    const step = e.shiftKey ? 4 : 1;
    moveCursor(g, arrow[0] * step, arrow[1] * step);
    return;
  }
  if (KEYS.mark.includes(key)) { mark(g.cursor.panel, g.cursor.x, g.cursor.y); return; }
  if (KEYS.hint.includes(key)) { act('hint'); return; }
  if (KEYS.restart.includes(key)) { act('replay'); return; }
  if (KEYS.menu.includes(key)) { act('menu'); return; }
  if (KEYS.help.includes(key)) { g.returnTo = 'play'; g.screen = 'paused'; g.screen = 'help'; }
});

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

let last = performance.now();
let shotFrames = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const ev = tick(g, dt);
  if (ev === 'timeup') { sfx.sTimeup(); announce(); }
  const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#150a26';
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.setTransform(scale, 0, 0, scale,
    (canvas.width - VIEW_W * scale) / 2, (canvas.height - VIEW_H * scale) / 2);
  draw(g, c, isShot ? 6.25 : now / 1000);
  if (isShot && ++shotFrames === 3) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce();
