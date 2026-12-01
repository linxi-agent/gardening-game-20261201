// Sunpatch Garden — what each tool does to a bed.
import { cropById } from './config.js';
import { growthStage, currentSeason, pushLog } from './state.js';
import { soundPlant, soundWater, soundHarvest, soundError } from './audio.js';

export function spawnDroplets(state, plotIndex) {
  for (let i = 0; i < 10; i += 1) {
    state.fx.push({ kind: 'drop', plot: plotIndex, dx: (i % 5) / 4 - 0.5, t: i * 0.05, life: 0.7 });
  }
}

export function spawnFloater(state, plotIndex, text, colour = '#1b7a2e') {
  state.fx.push({ kind: 'text', plot: plotIndex, text, colour, t: 0, life: 1.4 });
}

export function spawnSparkles(state, plotIndex) {
  for (let i = 0; i < 6; i += 1) {
    state.fx.push({ kind: 'spark', plot: plotIndex, dx: (i % 3) / 2 - 0.5, dy: Math.floor(i / 3) * 0.3, t: i * 0.04, life: 0.8 });
  }
}

function fail(state, message) {
  pushLog(state, message);
  soundError(state);
  return { ok: false, message };
}

export function hoePlot(state, plot, index) {
  if (plot.withered) {
    Object.assign(plot, { cropId: null, growth: 0, withered: false, dryDays: 0, tilled: true });
    spawnSparkles(state, index);
    pushLog(state, 'Cleared the withered crop. Fresh soil, ready again.');
    return { ok: true };
  }
  if (plot.cropId) return fail(state, 'That bed is growing — harvest it first, or let it wither.');
  if (plot.tilled) return fail(state, 'Already tilled. Choose Seeds and plant something.');
  plot.tilled = true;
  spawnSparkles(state, index);
  soundPlant(state);
  pushLog(state, 'Bed tilled. Now plant a seed (tool 2).');
  return { ok: true };
}

export function plantSeed(state, plot, index) {
  const crop = cropById(state.chosenSeed);
  if (!crop) return fail(state, 'Pick a seed first.');
  if (state.level < crop.unlockLevel) return fail(state, `${crop.name} unlocks at Garden Rank ${crop.unlockLevel}.`);
  if (!plot.tilled) return fail(state, 'Hoe the bed first, then plant.');
  if (plot.cropId) return fail(state, 'Something is already growing there.');
  if ((state.seeds[crop.id] ?? 0) <= 0) return fail(state, `No ${crop.name} seeds left — buy more in the shop.`);
  state.seeds[crop.id] -= 1;
  plot.cropId = crop.id;
  plot.growth = 0;
  plot.dryDays = 0;
  plot.withered = false;
  state.stats.planted += 1;
  spawnSparkles(state, index);
  soundPlant(state);
  const season = currentSeason(state);
  const bonus = crop.favoured === season.id ? ` ${season.name} loves it — bonus yield!` : '';
  pushLog(state, `Planted ${crop.name}. Water it today so it grows tonight.${bonus}`);
  return { ok: true };
}

export function waterPlot(state, plot, index) {
  if (plot.moisture >= 3) return fail(state, 'That soil is already soaked.');
  plot.moisture = Math.min(3, plot.moisture + 2);
  state.stats.watered += 1;
  spawnDroplets(state, index);
  soundWater(state);
  pushLog(state, plot.cropId ? 'Watered! It will grow tonight.' : 'Soil watered and ready for seeds.');
  return { ok: true };
}

export function harvestPlot(state, plot, index) {
  if (!plot.cropId) return fail(state, 'Nothing to harvest there yet.');
  if (plot.withered) return fail(state, 'That crop withered — hoe it clear.');
  if (growthStage(plot) !== 'mature') return fail(state, 'Not ripe yet. Water it and End Day to grow.');
  const crop = cropById(plot.cropId);
  const season = currentSeason(state);
  let yieldCount = 1;
  if (crop.favoured === season.id) yieldCount += 1;
  if (plot.fertility >= 2) yieldCount += 1;
  state.harvest[crop.id] = (state.harvest[crop.id] ?? 0) + yieldCount;
  state.stats.harvested += yieldCount;
  state.xp += 6;
  plot.cropId = null;
  plot.growth = 0;
  plot.dryDays = 0;
  plot.moisture = Math.max(0, plot.moisture - 1);
  spawnFloater(state, index, `+${yieldCount} ${crop.emoji}`);
  spawnSparkles(state, index);
  soundHarvest(state);
  pushLog(state, `Harvested ${yieldCount}× ${crop.name}! Sell it or fill an order.`);
  return { ok: true, yieldCount };
}

export function compostPlot(state, plot, index) {
  if (!plot.tilled) return fail(state, 'Hoe the bed before feeding it compost.');
  if (plot.fertility >= 2) return fail(state, 'Soil is already rich and pest-proof.');
  if (state.compost <= 0) return fail(state, 'No compost left — buy a bag in the shop.');
  state.compost -= 1;
  plot.fertility += 1;
  spawnSparkles(state, index);
  soundPlant(state);
  pushLog(state, plot.fertility >= 2 ? 'Rich soil! Faster growth and pests stay away.' : 'Compost worked in. Growth will be a little faster.');
  return { ok: true };
}

export function applyToolToPlot(state, index) {
  const plot = state.plots[index];
  if (!plot) return { ok: false };
  state.activePlot = index;
  if (state.tool === 'hoe') return hoePlot(state, plot, index);
  if (state.tool === 'seed') return plantSeed(state, plot, index);
  if (state.tool === 'water') return waterPlot(state, plot, index);
  if (state.tool === 'harvest') return harvestPlot(state, plot, index);
  if (state.tool === 'compost') return compostPlot(state, plot, index);
  return fail(state, 'Choose a tool first.');
}

export function describePlot(state, index) {
  const plot = state.plots[index];
  if (!plot) return 'No bed selected.';
  const water = ['Dry', 'Damp', 'Wet', 'Soaked'][plot.moisture] ?? 'Damp';
  const soil = ['plain soil', 'fed soil', 'rich soil'][plot.fertility] ?? 'plain soil';
  if (!plot.tilled) return `Bed ${index + 1}: wild grass · ${water} · Hoe it to start.`;
  if (!plot.cropId) return `Bed ${index + 1}: tilled, ${soil} · ${water} · ready for seeds.`;
  const crop = cropById(plot.cropId);
  const stage = growthStage(plot);
  const daysLeft = Math.max(0, Math.ceil(crop.days - plot.growth));
  const stageText = { seed: 'just planted', sprout: 'sprouting', leafy: 'leafy and growing', budding: 'budding — nearly there', mature: 'RIPE — harvest it!', withered: 'withered — hoe it clear' }[stage];
  return `Bed ${index + 1}: ${crop.emoji} ${crop.name} · ${stageText} · ${water} · ${soil}${stage === 'mature' ? '' : ` · about ${daysLeft} watered day(s) to go`}`;
}
