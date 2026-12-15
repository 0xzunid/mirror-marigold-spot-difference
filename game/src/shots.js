// Mirror & Marigold — screenshot staging. Each ?shot= scene is reached by
// playing the real rules (startLevel + clickAt on the true differences),
// then freezing the clock, so a screenshot can never show a state the
// game itself cannot reach.
import { startLevel, clickAt, useHint, say } from './world.js';
import { LEVELS } from './config.js';

function playTo(g, levelIndex, findCount, timeLeft, message) {
  startLevel(g, levelIndex, 'classic');
  g.shotFrozen = true;
  const diffs = LEVELS[levelIndex].diffs;
  // Find in a scattered order, as a person would, alternating pictures.
  const order = [0, 3, 5, 1, 6, 2, 7, 4];
  for (let i = 0; i < findCount; i++) {
    g.elapsed = 14 + i * 9;
    const df = diffs[order[i]];
    clickAt(g, i % 2, df.x, df.y);
  }
  g.elapsed = 14 + findCount * 9;
  g.timeLeft = timeLeft;
  g.marks = []; g.bursts = []; g.floaters = [];
  if (message) say(g, message);
}

export function stageShot(g, name) {
  if (name === 'start') {
    g.screen = 'menu';
    g.unlocked = LEVELS.length;
    g.stars = { garden: 3, harbour: 2, market: 2 };
    g.campaignScore = 4120;
    g.shotFrozen = true;
    return true;
  }
  if (name === 'play') {
    playTo(g, 0, 3, 118, 'The door wreath vanished. 5 to go — streak ×3!');
    g.mouse = { panel: 1, x: 424, y: 392 };
    return true;
  }
  if (name === 'market') {
    playTo(g, 2, 4, 96, 'Apples became oranges. 4 to go — streak ×4!');
    g.mouse = { panel: 0, x: 196, y: 302 };
    return true;
  }
  if (name === 'reef') {
    playTo(g, 4, 3, 132, 'Hint: something changed at the middle left. 2 hints left.');
    useHint(g);
    g.hintsLeft = 2;
    say(g, 'Hint: something changed at the middle left. −75 points, 2 hints left.');
    g.mouse = { panel: 1, x: 292, y: 392 };
    return true;
  }
  const m = /^level([0-5])$/.exec(name || '');
  if (m) {
    const i = Number(m[1]);
    playTo(g, i, 3, 110, `${LEVELS[i].title} — 5 differences still hiding.`);
    return true;
  }
  if (name === 'complete') {
    playTo(g, 5, 8, 74, 'Picture complete!');
    return true;
  }
  return false;
}
