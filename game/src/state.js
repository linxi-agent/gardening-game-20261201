// Sunpatch Garden — game state, seeded randomness and saving.
import { COLS, ROWS, START_COINS, CROPS, SEASONS, seasonIndexOfDay } from './config.js';

const SAVE_KEY = 'sunpatch-garden-save-v1';

export function makeRng(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function emptyPlot() {
  return { tilled: false, moisture: 1, fertility: 0, cropId: null, growth: 0, dryDays: 0, withered: false };
}

export function newGameState(seed = 20261202) {
  const seeds = {};
  const harvest = {};
  const prices = {};
  for (const crop of CROPS) {
    seeds[crop.id] = 0;
    harvest[crop.id] = 0;
    prices[crop.id] = crop.sellPrice;
  }
  seeds.radish = 3;
  seeds.carrot = 2;
  seeds.lettuce = 2;
  seeds.tomato = 1;
  return {
    version: 1,
    rngSeed: seed,
    rngCalls: 0,
    day: 1,
    coins: START_COINS,
    xp: 0,
    level: 1,
    tool: 'hoe',
    chosenSeed: 'radish',
    activePlot: 9,
    weather: 'sunny',
    plots: Array.from({ length: COLS * ROWS }, () => emptyPlot()),
    seeds,
    harvest,
    prices,
    compost: 3,
    orders: [],
    achievements: [],
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0, ordersDone: 0, seasonsSeen: ['spring'] },
    fx: [],
    log: ['Welcome to Sunpatch Garden! Hoe a bed, plant seeds, water them, then End Day.'],
    summary: null,
    tutorialSeen: false,
    muted: false,
  };
}

export function random(state) {
  const rng = makeRng(state.rngSeed + state.rngCalls * 7919);
  state.rngCalls += 1;
  return rng();
}

export function currentSeason(state) {
  return SEASONS[seasonIndexOfDay(state.day)];
}

export function growthStage(plot) {
  if (!plot.cropId) return 'empty';
  if (plot.withered) return 'withered';
  const crop = CROPS.find((c) => c.id === plot.cropId);
  const ratio = crop ? plot.growth / crop.days : 0;
  if (ratio >= 1) return 'mature';
  if (ratio >= 0.66) return 'budding';
  if (ratio >= 0.34) return 'leafy';
  if (ratio > 0) return 'sprout';
  return 'seed';
}

export function saveGame(state) {
  try {
    const { fx, ...rest } = state;
    localStorage.setItem(SAVE_KEY, JSON.stringify(rest));
  } catch {
    // Saving is a bonus; the game still plays without storage.
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.plots)) return null;
    parsed.fx = [];
    return parsed;
  } catch {
    return null;
  }
}

export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
}

export function pushLog(state, line) {
  state.log.unshift(line);
  state.log = state.log.slice(0, 6);
}
