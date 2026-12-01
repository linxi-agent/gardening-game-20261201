// Sunpatch Garden — boot, action dispatch and the animation loop.
import { newGameState, loadGame, saveGame, clearSave, pushLog } from './state.js';
import { applyToolToPlot } from './garden.js';
import { buySeed, buyCompost, sellHarvest, sellEverything, deliverOrder, ensureOrders, rollPrices, updateLevelAndAchievements } from './economy.js';
import { endDay } from './events.js';
import { drawGarden, tickEffects, CANVAS_W, CANVAS_H } from './render.js';
import { attachCanvasInput, attachKeyboardInput } from './input.js';
import { renderCalendar, renderHeader, renderTools, renderSeedShop, renderHarvestBasket, renderOrders, renderAchievements, renderLog, renderPlotInfo, renderSummary, renderTutorial } from './ui.js';
import { applyShot, shotFromUrl } from './shots.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const shot = shotFromUrl();
let state = shot ? applyShot(newGameState(), shot) : (loadGame() ?? newGameState());
if (!shot) {
  ensureOrders(state);
  if (!state.orders.length) rollPrices(state);
}

function refreshPanels() {
  document.getElementById('header-pills').innerHTML = renderHeader(state);
  document.getElementById('calendar').innerHTML = renderCalendar(state);
  document.getElementById('tools').innerHTML = renderTools(state);
  document.getElementById('seed-shop').innerHTML = renderSeedShop(state);
  document.getElementById('basket').innerHTML = renderHarvestBasket(state);
  document.getElementById('orders').innerHTML = renderOrders(state);
  document.getElementById('achievements').innerHTML = renderAchievements(state);
  document.getElementById('log').innerHTML = renderLog(state);
  document.getElementById('plot-info').textContent = renderPlotInfo(state);
  document.getElementById('overlay').innerHTML = renderTutorial(state) || renderSummary(state);
  document.getElementById('sound-btn').textContent = state.muted ? '🔇 Muted' : '🔊 Sound';
}

function afterAction(shouldSave = true) {
  updateLevelAndAchievements(state);
  refreshPanels();
  if (shouldSave && !shot) saveGame(state);
}

function useToolOnPlot(index) {
  state.summary = null;
  applyToolToPlot(state, index);
  afterAction();
}

function chooseTool(toolId) {
  state.tool = toolId;
  refreshPanels();
}

function finishDay() {
  state.tutorialSeen = true;
  endDay(state);
  afterAction();
}

document.getElementById('end-day').addEventListener('click', finishDay);
document.getElementById('help-btn').addEventListener('click', () => { state.tutorialSeen = false; refreshPanels(); });
document.getElementById('sound-btn').addEventListener('click', () => { state.muted = !state.muted; afterAction(); });
document.getElementById('new-btn').addEventListener('click', () => {
  clearSave();
  state = newGameState(Date.now() % 100000000);
  ensureOrders(state);
  rollPrices(state);
  pushLog(state, 'A fresh garden! Hoe a bed to begin.');
  afterAction();
});

document.getElementById('app').addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  const id = button.dataset.id;
  if (action === 'tool') chooseTool(id);
  else if (action === 'choose-seed') { state.chosenSeed = id; state.tool = 'seed'; refreshPanels(); }
  else if (action === 'buy-seed') { buySeed(state, id); afterAction(); }
  else if (action === 'buy-compost') { buyCompost(state); afterAction(); }
  else if (action === 'sell') { sellHarvest(state, id); afterAction(); }
  else if (action === 'sell-all') { sellEverything(state); afterAction(); }
  else if (action === 'deliver') { deliverOrder(state, id); afterAction(); }
});

document.getElementById('overlay').addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  if (button.dataset.action === 'close-tutorial') { state.tutorialSeen = true; afterAction(); }
  if (button.dataset.action === 'close-summary') { state.summary = null; refreshPanels(); }
});

attachCanvasInput(canvas, {
  onPlot: useToolOnPlot,
  onHover: (index) => { if (state.activePlot !== index) { state.activePlot = index; document.getElementById('plot-info').textContent = renderPlotInfo(state); } },
});
attachKeyboardInput(() => state, {
  onPlot: useToolOnPlot,
  onHover: (index) => { state.activePlot = index; document.getElementById('plot-info').textContent = renderPlotInfo(state); },
  onTool: chooseTool,
  onEndDay: finishDay,
  onHelp: () => { state.tutorialSeen = false; refreshPanels(); },
});

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  tickEffects(state, dt);
  drawGarden(ctx, state, now / 1000);
  requestAnimationFrame(frame);
}

refreshPanels();
requestAnimationFrame(frame);

// Exposed for headless smoke tests in the build scratch folder.
window.__sunpatch = { getState: () => state, useToolOnPlot, finishDay };
