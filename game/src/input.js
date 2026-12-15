// Mirror & Marigold — pointer and keyboard translation.
// The stage is a fixed 1280x720 letterbox; every event is mapped into
// stage coordinates, then into panel-local picture coordinates.
import { VIEW_W, VIEW_H, PANELS } from './render.js';
import { PANEL_W, PANEL_H } from './config.js';

export function stageScale(canvas) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / VIEW_W, r.height / VIEW_H);
  return {
    scale,
    ox: r.left + (r.width - VIEW_W * scale) / 2,
    oy: r.top + (r.height - VIEW_H * scale) / 2,
  };
}
export function toStage(canvas, clientX, clientY) {
  const { scale, ox, oy } = stageScale(canvas);
  return { x: (clientX - ox) / scale, y: (clientY - oy) / scale };
}
export function panelAt(stage) {
  for (let p = 0; p < 2; p++) {
    const x = stage.x - PANELS[p].x, y = stage.y - PANELS[p].y;
    if (x >= 0 && x <= PANEL_W && y >= 0 && y <= PANEL_H) return { panel: p, x, y };
  }
  return null;
}
export function buttonAt(g, stage) {
  // Later buttons are drawn on top, so they win the click.
  for (let i = g.buttons.length - 1; i >= 0; i--) {
    const b = g.buttons[i];
    if (stage.x >= b.x && stage.x <= b.x + b.w && stage.y >= b.y && stage.y <= b.y + b.h) return b.id;
  }
  return null;
}

export const KEYS = {
  hint: ['h', 'H'],
  pause: ['p', 'P', 'Escape'],
  mute: ['m', 'M'],
  help: ['?', '/'],
  mark: ['Enter', ' '],
  next: ['n', 'N'],
  restart: ['r', 'R'],
  menu: ['q', 'Q'],
  difficulty: ['d', 'D'],
};
export const ARROWS = {
  ArrowLeft: [-18, 0], ArrowRight: [18, 0],
  ArrowUp: [0, -18], ArrowDown: [0, 18],
  a: [-18, 0], d: [18, 0], w: [0, -18], s: [0, 18],
};
