// Sunpatch Garden — the day rollover: weather, overnight growth, pests.
import { WEATHERS, SEASONS, cropById, seasonIndexOfDay } from './config.js';
import { random, growthStage, currentSeason } from './state.js';
import { rollPrices, ensureOrders, updateLevelAndAchievements } from './economy.js';
import { soundDay } from './audio.js';

export function rollWeather(state) {
  const total = WEATHERS.reduce((sum, w) => sum + w.weight, 0);
  let roll = random(state) * total;
  for (const weather of WEATHERS) {
    roll -= weather.weight;
    if (roll <= 0) return weather.id;
  }
  return 'sunny';
}

export function weatherById(id) {
  return WEATHERS.find((w) => w.id === id) ?? WEATHERS[0];
}

export function growOvernight(state, notes) {
  const season = currentSeason(state);
  let grew = 0;
  let ripened = 0;
  for (const plot of state.plots) {
    if (!plot.cropId || plot.withered) continue;
    const crop = cropById(plot.cropId);
    const before = growthStage(plot);
    if (plot.moisture > 0) {
      let rate = 1;
      if (crop.favoured === season.id) rate = 1.25;
      if (season.id === 'winter') rate *= 0.6;
      rate *= 1 + plot.fertility * 0.15;
      plot.growth += rate;
      plot.dryDays = 0;
      grew += 1;
    } else {
      plot.dryDays += 1;
      if (plot.dryDays >= 2) {
        plot.withered = true;
        notes.push(`🥀 A ${crop.name} withered from thirst. Hoe it clear and replant.`);
        continue;
      }
    }
    if (before !== 'mature' && growthStage(plot) === 'mature') ripened += 1;
  }
  if (grew > 0) notes.push(`🌿 ${grew} crop(s) grew overnight${ripened ? ` — ${ripened} ripened and ready to harvest!` : '.'}`);
  if (grew === 0) notes.push('No crops grew — water your beds before ending the day.');
  return { grew, ripened };
}

export function applyPests(state, notes) {
  if (random(state) > 0.14) return;
  const targets = state.plots.filter((p) => p.cropId && !p.withered && p.fertility < 2 && growthStage(p) !== 'seed');
  if (!targets.length) return;
  const victim = targets[Math.floor(random(state) * targets.length)];
  victim.growth = Math.max(0, victim.growth - 0.4);
  notes.push(`🐛 Pests nibbled a ${cropById(victim.cropId).name}! Rich compost soil (level 2) keeps pests away.`);
}

export function endDay(state) {
  const notes = [];
  const oldSeason = currentSeason(state);
  state.weather = rollWeather(state);
  const weather = weatherById(state.weather);
  notes.push(`${weather.icon} ${weather.name}: ${weather.text}`);
  if (state.weather === 'rain') {
    for (const plot of state.plots) plot.moisture = Math.min(3, plot.moisture + 2);
  }
  growOvernight(state, notes);
  applyPests(state, notes);
  const drying = state.weather === 'drought' ? 2 : state.weather === 'cloudy' ? 0 : 1;
  for (const plot of state.plots) plot.moisture = Math.max(0, plot.moisture - drying);
  state.day += 1;
  const newSeason = currentSeason(state);
  if (newSeason.id !== oldSeason.id) {
    notes.push(`${newSeason.icon} ${newSeason.name} has arrived! ${newSeason.note}.`);
    if (!state.stats.seasonsSeen.includes(newSeason.id)) state.stats.seasonsSeen.push(newSeason.id);
  }
  for (const order of state.orders) order.daysLeft -= 1;
  const expired = state.orders.filter((o) => o.daysLeft <= 0);
  if (expired.length) notes.push(`📋 ${expired.length} order(s) expired. Fresh orders are on the board.`);
  state.orders = state.orders.filter((o) => o.daysLeft > 0);
  ensureOrders(state);
  rollPrices(state);
  updateLevelAndAchievements(state);
  state.summary = { day: state.day, season: newSeason.name, notes };
  soundDay(state);
  return state.summary;
}

export function seasonProgressText(state) {
  const season = SEASONS[seasonIndexOfDay(state.day)];
  const next = SEASONS[(seasonIndexOfDay(state.day) + 1) % SEASONS.length];
  return `${season.icon} ${season.name} · Day ${((state.day - 1) % 7) + 1} of 7 · next: ${next.name}`;
}
