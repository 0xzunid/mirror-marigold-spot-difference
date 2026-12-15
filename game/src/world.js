// Mirror & Marigold — game rules, kept free of canvas and DOM so the
// headless playtest can drive exactly the code the browser plays.
import { LEVELS, DIFFICULTIES } from './config.js';

export function createGame() {
  return {
    screen: 'menu',           // menu | play | paused | help | complete | timeup | campaign
    levelIndex: 0,
    difficulty: 'classic',
    found: new Set(),
    score: 0,
    campaignScore: 0,
    mistakes: 0,
    hintsLeft: 3,
    hintsUsed: 0,
    timeLeft: 0,
    timeTotal: 0,
    elapsed: 0,
    streak: 0,
    bestStreak: 0,
    lastFindAt: -99,
    message: '',
    messageAt: 0,
    hintIndex: -1,
    hintUntil: 0,
    marks: [],                // transient wrong-click crosses {x,y,panel,at}
    bursts: [],               // particle bursts {x,y,panel,at,hue}
    floaters: [],             // floating score text {x,y,panel,text,at}
    stars: {},                // levelId -> 0..3, best kept
    unlocked: 1,
    cursor: { panel: 0, x: 288, y: 226 },
    mouse: { panel: -1, x: 0, y: 0 },
    muted: false,
    shotFrozen: false,
  };
}

export const level = (g) => LEVELS[g.levelIndex];
export const remaining = (g) => level(g).diffs.length - g.found.size;

export function startLevel(g, index, difficulty = g.difficulty) {
  g.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  g.difficulty = difficulty;
  const d = DIFFICULTIES[difficulty];
  g.screen = 'play';
  g.found = new Set();
  g.score = 0;
  g.mistakes = 0;
  g.hintsLeft = d.hints;
  g.hintsUsed = 0;
  g.timeTotal = Math.round(level(g).time * d.timeScale);
  g.timeLeft = g.timeTotal;
  g.elapsed = 0;
  g.streak = 0;
  g.bestStreak = 0;
  g.lastFindAt = -99;
  g.hintIndex = -1;
  g.marks = []; g.bursts = []; g.floaters = [];
  g.cursor = { panel: 0, x: 288, y: 226 };
  say(g, `${level(g).title} — find ${level(g).diffs.length} differences. Click either picture.`);
  return g;
}

export function say(g, text) { g.message = text; g.messageAt = g.elapsed; }

// A click in panel-local coordinates on either picture. Returns an event
// word the shell turns into sound: 'found' | 'wrong' | 'already' | 'done'.
export function clickAt(g, panel, x, y) {
  if (g.screen !== 'play') return 'ignored';
  const d = DIFFICULTIES[g.difficulty];
  const diffs = level(g).diffs;
  let best = -1, bestDist = Infinity;
  diffs.forEach((df, i) => {
    const dist = Math.hypot(x - df.x, y - df.y);
    if (dist <= df.r * d.radiusScale && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0 && g.found.has(best)) {
    say(g, 'Already found — that ring is yours.');
    return 'already';
  }
  if (best >= 0) {
    g.found.add(best);
    const quick = g.elapsed - g.lastFindAt < 12;
    g.streak = quick ? g.streak + 1 : 1;
    g.bestStreak = Math.max(g.bestStreak, g.streak);
    g.lastFindAt = g.elapsed;
    const precision = Math.round(60 * (1 - bestDist / (diffs[best].r * d.radiusScale)));
    const points = 100 + precision + (g.streak - 1) * 25;
    g.score += points;
    if (g.hintIndex === best) g.hintIndex = -1;
    g.bursts.push({ x: diffs[best].x, y: diffs[best].y, panel, at: g.elapsed, hue: best * 47 });
    g.floaters.push({ x: diffs[best].x, y: diffs[best].y - 34, panel, text: `+${points}`, at: g.elapsed });
    if (remaining(g) === 0) { finishLevel(g); return 'done'; }
    say(g, `${diffs[best].label}. ${remaining(g)} to go${g.streak > 1 ? ` — streak ×${g.streak}!` : '.'}`);
    return 'found';
  }
  g.mistakes++;
  g.streak = 0;
  g.marks.push({ x, y, panel, at: g.elapsed });
  if (d.mistakeSeconds > 0) {
    g.timeLeft = Math.max(0, g.timeLeft - d.mistakeSeconds);
    say(g, `Not there. −${d.mistakeSeconds} seconds. Look for colour, count and missing things.`);
  } else {
    say(g, 'Not there. Compare the same corner of both pictures.');
  }
  if (g.timeLeft <= 0) { g.screen = 'timeup'; return 'timeup'; }
  return 'wrong';
}

export function useHint(g) {
  if (g.screen !== 'play' || g.hintsLeft <= 0) return false;
  const open = level(g).diffs.map((_, i) => i).filter((i) => !g.found.has(i));
  if (!open.length) return false;
  // Hint the difference the player has stared past longest: the first open
  // one in reading order, so repeated hints walk the picture sensibly.
  g.hintIndex = open[0];
  g.hintUntil = g.elapsed + 4;
  g.hintsLeft--;
  g.hintsUsed++;
  g.score = Math.max(0, g.score - 75);
  g.streak = 0;
  const df = level(g).diffs[g.hintIndex];
  const where = `${df.y < 160 ? 'top' : df.y > 320 ? 'bottom' : 'middle'} ${df.x < 200 ? 'left' : df.x > 380 ? 'right' : 'centre'}`;
  say(g, `Hint: something changed at the ${where}. −75 points, ${g.hintsLeft} hints left.`);
  return true;
}

export function starsFor(g) {
  if (remaining(g) > 0) return 0;
  let s = 1;
  if (g.mistakes <= 3 && g.hintsUsed <= 1) s++;
  if (g.mistakes === 0 && g.hintsUsed === 0 && g.timeLeft > g.timeTotal * 0.25) s++;
  return s;
}

export function finishLevel(g) {
  const timeBonus = Math.round(g.timeLeft) * 5;
  g.score += timeBonus;
  g.campaignScore += g.score;
  const s = starsFor(g);
  const id = level(g).id;
  g.stars[id] = Math.max(g.stars[id] || 0, s);
  g.unlocked = Math.max(g.unlocked, Math.min(LEVELS.length, g.levelIndex + 2));
  g.screen = g.levelIndex === LEVELS.length - 1 ? 'campaign' : 'complete';
  say(g, `Picture complete! Time bonus +${timeBonus}.`);
  return { timeBonus, stars: s };
}

export function tick(g, dt) {
  if (g.screen !== 'play' || g.shotFrozen) return null;
  g.elapsed += dt;
  g.timeLeft -= dt;
  g.marks = g.marks.filter((m) => g.elapsed - m.at < 0.9);
  g.bursts = g.bursts.filter((b) => g.elapsed - b.at < 1.1);
  g.floaters = g.floaters.filter((f) => g.elapsed - f.at < 1.4);
  if (g.hintIndex >= 0 && g.elapsed > g.hintUntil) g.hintIndex = -1;
  if (g.timeLeft <= 0) {
    g.timeLeft = 0;
    g.screen = 'timeup';
    say(g, `Time! ${remaining(g)} difference${remaining(g) === 1 ? '' : 's'} stayed hidden.`);
    return 'timeup';
  }
  return null;
}

export function moveCursor(g, dx, dy) {
  g.cursor.x = Math.max(8, Math.min(568, g.cursor.x + dx));
  g.cursor.y = Math.max(8, Math.min(444, g.cursor.y + dy));
}
export function switchPanel(g) { g.cursor.panel = g.cursor.panel ? 0 : 1; }

export const totalStars = (g) => Object.values(g.stars).reduce((a, b) => a + b, 0);
export const fmtTime = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
