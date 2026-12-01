// Sunpatch Garden — deterministic screenshot staging via ?shot=1..4.
import { CROPS } from './config.js';
import { ensureOrders, rollPrices } from './economy.js';
import { spawnDroplets, spawnFloater } from './garden.js';

function setPlot(state, index, patch) {
  Object.assign(state.plots[index], patch);
}

function stageGarden(state) {
  for (const plot of state.plots) {
    plot.tilled = true;
    plot.moisture = 2;
    plot.fertility = 1;
  }
  // A full spread of growth stages across the beds.
  const plan = [
    ['tomato', 3], ['tomato', 2.1], ['sunflower', 3], ['carrot', 2],
    ['lettuce', 1.2], ['radish', 0], ['pumpkin', 3.4], ['berry', 4],
    ['carrot', 0.6], ['tomato', 1.1], ['sunflower', 1.8], ['radish', 1],
    ['lettuce', 2], ['berry', 1.4], ['pumpkin', 1.2], ['tomato', 0.2],
    ['sunflower', 0.8], ['carrot', 1.5], ['radish', 0.4], ['lettuce', 0.9],
    ['berry', 2.6], ['tomato', 2.8], ['pumpkin', 4.6], ['carrot', 0],
    ['lettuce', 1.7], ['sunflower', 2.4], ['radish', 0.8], ['berry', 0.5],
    ['tomato', 1.6], ['pumpkin', 2.2], ['carrot', 1.1], [null, 0],
  ];
  plan.forEach(([cropId, growth], index) => {
    if (!cropId) { setPlot(state, index, { cropId: null, moisture: 1, fertility: 0 }); return; }
    setPlot(state, index, { cropId, growth, moisture: index % 4 === 0 ? 3 : 2, fertility: index % 5 === 0 ? 2 : 1 });
  });
}

function stockInventories(state) {
  state.coins = 128;
  state.xp = 74;
  state.level = 3;
  state.compost = 4;
  state.seeds = { radish: 4, carrot: 3, lettuce: 2, tomato: 3, sunflower: 2, berry: 1, pumpkin: 2 };
  state.harvest = { radish: 2, carrot: 3, lettuce: 1, tomato: 4, sunflower: 2, berry: 0, pumpkin: 1 };
  state.stats = { planted: 34, watered: 41, harvested: 16, earned: 186, ordersDone: 2, seasonsSeen: ['spring', 'summer'] };
  state.achievements = ['first-harvest', 'ten-harvests', 'rich-150', 'level-3'];
  state.orders = [
    { id: 'shot-order-1', cropId: 'tomato', qty: 3, reward: 92, daysLeft: 2 },
    { id: 'shot-order-2', cropId: 'pumpkin', qty: 2, reward: 150, daysLeft: 3 },
  ];
}

export function applyShot(state, shotNumber) {
  state.tutorialSeen = true;
  state.summary = null;
  stageGarden(state);
  stockInventories(state);
  rollPrices(state);
  if (shotNumber === 1) {
    state.day = 11; // Summer, day 4
    state.weather = 'sunny';
    state.tool = 'water';
    state.activePlot = 10;
    state.chosenSeed = 'tomato';
    spawnDroplets(state, 10);
    state.log = ['Watered! It will grow tonight.', 'Harvested 2× Tomato! Sell it or fill an order.', '☀️ Summer loves tomatoes and sunflowers — bonus yield!'];
  } else if (shotNumber === 2) {
    state.day = 5; // Spring, day 5
    state.weather = 'rain';
    state.tool = 'seed';
    state.activePlot = 31;
    state.chosenSeed = 'carrot';
    setPlot(state, 31, { cropId: null, moisture: 3, fertility: 2 });
    state.log = ['Rain waters every bed today.', 'Pick a seed, then click a tilled bed to plant.', '🌸 Spring crops grow 25% faster.'];
  } else if (shotNumber === 3) {
    state.day = 18; // Autumn, day 4
    state.weather = 'sunny';
    state.tool = 'harvest';
    state.activePlot = 12;
    state.stats.seasonsSeen = ['spring', 'summer', 'autumn'];
    spawnFloater(state, 12, '+2 🥬');
    state.log = ['Harvested 2× Lettuce! Sell it or fill an order.', '🍂 Autumn has arrived! Pumpkin season — big payoffs.', 'Order ready: deliver 3× Tomato for 92🪙.'];
  } else if (shotNumber === 4) {
    state.day = 20; // Autumn, day 6 — last autumn push before winter
    state.weather = 'cloudy';
    state.tool = 'compost';
    state.activePlot = 22;
    state.summary = {
      day: 20,
      season: 'Autumn',
      notes: [
        '☁️ Cloudy: soft light, soil keeps its moisture.',
        '🌿 19 crops grew overnight — 4 ripened and ready to harvest!',
        '🍂 Autumn pumpkins are selling high. Harvest ripe ones before winter.',
        '⭐ Garden Rank 3! New seeds unlocked in the shop.',
      ],
    };
    state.log = ['Rich soil! Faster growth and pests stay away.', '🌿 19 crops grew overnight — 4 ripened!'];
  }
  ensureOrders(state);
  return state;
}

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const shot = Number(params.get('shot'));
  return Number.isInteger(shot) && shot >= 1 && shot <= 4 ? shot : 0;
}

export function cropCountForTest() {
  return CROPS.length;
}
