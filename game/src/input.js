// Sunpatch Garden — mouse and keyboard input for the garden canvas.
import { COLS, ROWS, TOOLS } from './config.js';
import { plotAtPoint, CANVAS_W, CANVAS_H } from './render.js';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_H,
  };
}

export function attachCanvasInput(canvas, hooks) {
  canvas.addEventListener('click', (event) => {
    const point = canvasPoint(canvas, event);
    const index = plotAtPoint(point.x, point.y);
    if (index >= 0) hooks.onPlot(index);
  });
  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(canvas, event);
    const index = plotAtPoint(point.x, point.y);
    if (index >= 0) hooks.onHover(index);
  });
}

export function attachKeyboardInput(getState, hooks) {
  window.addEventListener('keydown', (event) => {
    const state = getState();
    const key = event.key.toLowerCase();
    const tool = TOOLS.find((t) => t.key === key);
    if (tool) { hooks.onTool(tool.id); return; }
    if (key === ' ' || key === 'enter') { event.preventDefault(); hooks.onPlot(state.activePlot); return; }
    if (key === 'e') { hooks.onEndDay(); return; }
    if (key === 'h') { hooks.onHelp(); return; }
    let next = state.activePlot;
    if (key === 'arrowleft' || key === 'a') next -= 1;
    else if (key === 'arrowright' || key === 'd') next += 1;
    else if (key === 'arrowup' || key === 'w') next -= COLS;
    else if (key === 'arrowdown' || key === 's') next += COLS;
    else return;
    event.preventDefault();
    if (next >= 0 && next < COLS * ROWS) hooks.onHover(next);
  });
}
