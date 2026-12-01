// Sunpatch Garden — DOM panels: calendar, tools, shop, basket, orders.
import { CROPS, SEASONS, TOOLS, ACHIEVEMENTS, dayOfSeason, seasonIndexOfDay, cropById } from './config.js';
import { currentSeason } from './state.js';
import { priceOf } from './economy.js';
import { weatherById, seasonProgressText } from './events.js';
import { describePlot } from './garden.js';

function esc(text) {
  return String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;');
}

export function renderCalendar(state) {
  const current = seasonIndexOfDay(state.day);
  const today = dayOfSeason(state.day);
  const cells = SEASONS.map((season, sIdx) => {
    const dots = Array.from({ length: 7 }, (_, d) => {
      const cls = sIdx === current && d + 1 === today ? 'cal-dot today' : sIdx < current || (sIdx === current && d + 1 < today) ? 'cal-dot past' : 'cal-dot';
      return `<span class="${cls}" title="${season.name} day ${d + 1}"></span>`;
    }).join('');
    return `<div class="cal-season ${sIdx === current ? 'cal-now' : ''}"><div class="cal-name">${season.icon} ${season.name}</div><div class="cal-dots">${dots}</div></div>`;
  }).join('');
  return `<div class="calendar" aria-label="Season calendar"><div class="cal-title">📅 Season calendar — ${esc(seasonProgressText(state))}</div><div class="cal-row">${cells}</div></div>`;
}

export function renderHeader(state) {
  const weather = weatherById(state.weather);
  const season = currentSeason(state);
  return `<span class="pill">🪙 <b>${state.coins}</b> coins</span>
    <span class="pill">${season.icon} <b>${season.name}</b> · Day ${state.day}</span>
    <span class="pill">${weather.icon} ${weather.name}</span>
    <span class="pill">⭐ Rank ${state.level} · ${state.xp} XP</span>
    <span class="pill">♻️ Compost ×${state.compost}</span>`;
}

export function renderTools(state) {
  return TOOLS.map((tool) => `
    <button class="tool ${state.tool === tool.id ? 'tool-on' : ''}" data-action="tool" data-id="${tool.id}" title="${esc(tool.hint)}">
      <span class="tool-icon">${tool.icon}</span><span>${tool.name}</span><kbd>${tool.key}</kbd>
    </button>`).join('');
}

export function renderSeedShop(state) {
  const season = currentSeason(state);
  const rows = CROPS.map((crop) => {
    const locked = state.level < crop.unlockLevel;
    const fav = crop.favoured === season.id;
    const chosen = state.chosenSeed === crop.id && state.tool === 'seed';
    return `<div class="crop-row ${chosen ? 'crop-chosen' : ''} ${locked ? 'crop-locked' : ''}">
      <button class="crop-main" data-action="choose-seed" data-id="${crop.id}" ${locked ? 'disabled' : ''}>
        <span class="crop-emoji">${crop.emoji}</span>
        <span class="crop-text"><b>${crop.name}</b> <small>${crop.days}d · sells ${priceOf(state, crop.id)}🪙${fav ? ' · ★ in season' : ''} · ${locked ? `Rank ${crop.unlockLevel}` : crop.blurb}</small></span>
        <span class="crop-count">seeds ×${state.seeds[crop.id] ?? 0}</span>
      </button>
      <button class="buy-btn" data-action="buy-seed" data-id="${crop.id}" ${locked ? 'disabled' : ''}>Buy ${crop.seedCost}🪙</button>
    </div>`;
  }).join('');
  return `${rows}<button class="wide-btn" data-action="buy-compost">♻️ Buy compost bag ×3 — 6🪙 (you have ×${state.compost})</button>`;
}

export function renderHarvestBasket(state) {
  const rows = CROPS.filter((c) => (state.harvest[c.id] ?? 0) > 0).map((crop) => `
    <div class="basket-row"><span>${crop.emoji} ${crop.name} ×${state.harvest[crop.id]}</span>
    <span class="basket-value">${state.harvest[crop.id] * priceOf(state, crop.id)}🪙</span>
    <button data-action="sell" data-id="${crop.id}">Sell</button></div>`).join('');
  return rows || '<p class="muted">Basket empty. Harvest a ★ RIPE crop, then sell it here.</p>';
}

export function renderOrders(state) {
  if (!state.orders.length) return '<p class="muted">No orders right now.</p>';
  return state.orders.map((order) => {
    const crop = cropById(order.cropId);
    const have = state.harvest[order.cropId] ?? 0;
    const ready = have >= order.qty;
    return `<div class="order-row ${ready ? 'order-ready' : ''}">
      <span>${crop.emoji} Deliver <b>${order.qty}× ${crop.name}</b> → <b>${order.reward}🪙</b><br><small>you have ${have} · ${order.daysLeft} day(s) left</small></span>
      <button data-action="deliver" data-id="${order.id}" ${ready ? '' : 'disabled'}>Deliver</button></div>`;
  }).join('');
}

export function renderAchievements(state) {
  return ACHIEVEMENTS.map((a) => {
    const done = state.achievements.includes(a.id);
    return `<span class="badge ${done ? 'badge-on' : ''}" title="${esc(a.name)}">${a.icon} ${done ? a.name : '···'}</span>`;
  }).join('');
}

export function renderLog(state) {
  return state.log.slice(0, 3).map((line) => `<div class="log-line">${esc(line)}</div>`).join('');
}

export function renderPlotInfo(state) {
  return esc(describePlot(state, state.activePlot));
}

export function renderSummary(state) {
  if (!state.summary) return '';
  const items = state.summary.notes.map((n) => `<li>${esc(n)}</li>`).join('');
  return `<div class="modal-backdrop"><div class="modal" role="dialog" aria-label="Day summary">
    <h2>🌅 Day ${state.summary.day} — ${esc(state.summary.season)}</h2>
    <ul>${items}</ul>
    <p class="muted">Water thirsty beds, plant for the season, then End Day again when ready.</p>
    <button class="primary-btn" data-action="close-summary">Start the day</button></div></div>`;
}

export function renderTutorial(state) {
  if (state.tutorialSeen) return '';
  return `<div class="modal-backdrop"><div class="modal" role="dialog" aria-label="How to play">
    <h2>🌻 Welcome to Sunpatch Garden!</h2>
    <ol>
      <li><b>Hoe</b> a grassy bed to till it (tool 1).</li>
      <li><b>Plant</b> a seed (tool 2 — pick a crop on the right).</li>
      <li><b>Water</b> it with the watering can (tool 3). Crops only grow on watered nights!</li>
      <li>Press <b>End Day</b>. Watch growth stages: seed → sprout → leafy → budding → ★ RIPE.</li>
      <li><b>Harvest</b> ripe crops (tool 4), sell them or deliver orders for bonus coins.</li>
      <li>Seasons change every 7 days — in-season crops grow faster and yield more. Compost (tool 5) feeds soil and stops pests.</li>
    </ol>
    <p class="muted">Mouse: click beds and buttons. Keyboard: 1-5 tools, arrows move, Space uses a tool, E ends the day, H help.</p>
    <button class="primary-btn" data-action="close-tutorial">Start gardening</button></div></div>`;
}
