// Sunpatch Garden — shop, market prices, orders and achievements.
import { CROPS, ACHIEVEMENTS, cropById } from './config.js';
import { random, pushLog, currentSeason } from './state.js';
import { soundCoin, soundError } from './audio.js';

export function priceOf(state, cropId) {
  return state.prices[cropId] ?? cropById(cropId)?.sellPrice ?? 1;
}

export function rollPrices(state) {
  const season = currentSeason(state);
  for (const crop of CROPS) {
    const swing = 0.8 + random(state) * 0.6;
    const seasonLift = crop.favoured === season.id ? 1.2 : 1;
    state.prices[crop.id] = Math.max(1, Math.round(crop.sellPrice * swing * seasonLift));
  }
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  if (state.level < crop.unlockLevel) {
    pushLog(state, `${crop.name} unlocks at Garden Rank ${crop.unlockLevel}. Earn XP by harvesting.`);
    soundError(state);
    return false;
  }
  if (state.coins < crop.seedCost) {
    pushLog(state, `Not enough coins for ${crop.name} seeds (${crop.seedCost}🪙). Sell a harvest first.`);
    soundError(state);
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  state.chosenSeed = cropId;
  state.tool = 'seed';
  soundCoin(state);
  pushLog(state, `Bought 1× ${crop.name} seed. Click a tilled bed to plant it.`);
  return true;
}

export function buyCompost(state) {
  const cost = 6;
  if (state.coins < cost) {
    pushLog(state, `A compost bag costs ${cost}🪙. Sell a harvest first.`);
    soundError(state);
    return false;
  }
  state.coins -= cost;
  state.compost += 3;
  soundCoin(state);
  pushLog(state, 'Bought a compost bag (+3). Rich soil grows faster and resists pests.');
  return true;
}

export function sellHarvest(state, cropId) {
  const count = state.harvest[cropId] ?? 0;
  if (count <= 0) return false;
  const gain = count * priceOf(state, cropId);
  state.harvest[cropId] = 0;
  state.coins += gain;
  state.stats.earned += gain;
  state.xp += 2;
  soundCoin(state);
  pushLog(state, `Sold ${count}× ${cropById(cropId).name} for ${gain}🪙.`);
  return true;
}

export function sellEverything(state) {
  let sold = false;
  for (const crop of CROPS) {
    if ((state.harvest[crop.id] ?? 0) > 0) sold = sellHarvest(state, crop.id) || sold;
  }
  if (!sold) pushLog(state, 'Basket is empty — harvest a ripe crop first.');
  return sold;
}

export function makeOrder(state) {
  const unlocked = CROPS.filter((c) => state.level >= c.unlockLevel);
  const crop = unlocked[Math.floor(random(state) * unlocked.length)] ?? CROPS[0];
  const qty = 2 + Math.floor(random(state) * 3);
  const reward = Math.round(qty * priceOf(state, crop.id) * 1.6) + 5;
  return { id: `order-${state.day}-${state.orders.length}-${Math.floor(random(state) * 9999)}`, cropId: crop.id, qty, reward, daysLeft: 3 };
}

export function ensureOrders(state) {
  while (state.orders.length < 2) state.orders.push(makeOrder(state));
}

export function deliverOrder(state, orderId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return false;
  if ((state.harvest[order.cropId] ?? 0) < order.qty) {
    pushLog(state, `Order needs ${order.qty}× ${cropById(order.cropId).name} — keep growing!`);
    soundError(state);
    return false;
  }
  state.harvest[order.cropId] -= order.qty;
  state.coins += order.reward;
  state.stats.earned += order.reward;
  state.stats.ordersDone += 1;
  state.xp += 10;
  state.orders = state.orders.filter((o) => o.id !== orderId);
  ensureOrders(state);
  soundCoin(state);
  pushLog(state, `Order delivered! +${order.reward}🪙 and +10 XP.`);
  return true;
}

export function updateLevelAndAchievements(state) {
  const newLevel = 1 + Math.floor(state.xp / 30);
  const notes = [];
  if (newLevel > state.level) {
    state.level = newLevel;
    notes.push(`⭐ Garden Rank ${newLevel}! New seeds unlocked in the shop.`);
  }
  for (const achievement of ACHIEVEMENTS) {
    if (!state.achievements.includes(achievement.id) && achievement.test(state)) {
      state.achievements.push(achievement.id);
      notes.push(`${achievement.icon} Achievement: ${achievement.name}!`);
    }
  }
  for (const note of notes) pushLog(state, note);
  return notes;
}
