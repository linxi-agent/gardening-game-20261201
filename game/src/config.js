// Sunpatch Garden — crop, season, tool and weather data.
// One job: the numbers and names every other module reads.

export const COLS = 8;
export const ROWS = 4;
export const SEASON_DAYS = 7;
export const START_COINS = 42;

export const SEASONS = [
  { id: 'spring', name: 'Spring', icon: '🌸', sky: ['#bfe8ff', '#eafbe7'], ground: '#8fce6e', note: 'Sprouts love spring rain' },
  { id: 'summer', name: 'Summer', icon: '☀️', sky: ['#8fd4ff', '#fff3c4'], ground: '#7ec850', note: 'Sun crops pay best now' },
  { id: 'autumn', name: 'Autumn', icon: '🍂', sky: ['#ffd9a0', '#fff0d6'], ground: '#b5a44e', note: 'Pumpkin season — big payoffs' },
  { id: 'winter', name: 'Winter', icon: '❄️', sky: ['#cfe4f5', '#f4fbff'], ground: '#cfe8d8', note: 'Growth is slow; plan ahead' },
];

// days: watered days to mature. favoured: season id with bonus yield + faster growth.
export const CROPS = [
  { id: 'radish', name: 'Radish', emoji: '🫜', seedCost: 2, sellPrice: 6, days: 1, favoured: 'spring', unlockLevel: 1, leaf: '#3fae4a', fruit: '#e5484d', blurb: 'Ready tomorrow' },
  { id: 'carrot', name: 'Carrot', emoji: '🥕', seedCost: 3, sellPrice: 10, days: 2, favoured: 'spring', unlockLevel: 1, leaf: '#2f9e44', fruit: '#f08c00', blurb: 'Steady 2-day earner' },
  { id: 'lettuce', name: 'Lettuce', emoji: '🥬', seedCost: 3, sellPrice: 11, days: 2, favoured: 'spring', unlockLevel: 1, leaf: '#66c24a', fruit: '#a9e34b', blurb: 'Crisp and quick' },
  { id: 'tomato', name: 'Tomato', emoji: '🍅', seedCost: 5, sellPrice: 22, days: 3, favoured: 'summer', unlockLevel: 1, leaf: '#2b8a3e', fruit: '#e03131', blurb: 'Summer favourite' },
  { id: 'sunflower', name: 'Sunflower', emoji: '🌻', seedCost: 6, sellPrice: 26, days: 3, favoured: 'summer', unlockLevel: 2, leaf: '#37b24d', fruit: '#fab005', blurb: 'Tall summer gold' },
  { id: 'berry', name: 'Berry', emoji: '🫐', seedCost: 7, sellPrice: 34, days: 4, favoured: 'summer', unlockLevel: 2, leaf: '#2f9e44', fruit: '#5f3dc4', blurb: 'Slow, sweet, pricey' },
  { id: 'pumpkin', name: 'Pumpkin', emoji: '🎃', seedCost: 9, sellPrice: 52, days: 5, favoured: 'autumn', unlockLevel: 2, leaf: '#40c057', fruit: '#fd7e14', blurb: 'Autumn jackpot' },
];

export const TOOLS = [
  { id: 'hoe', name: 'Hoe', icon: '⛏️', key: '1', hint: 'Till a bed / clear a withered crop' },
  { id: 'seed', name: 'Seeds', icon: '🌱', key: '2', hint: 'Plant the chosen seed in tilled soil' },
  { id: 'water', name: 'Watering Can', icon: '💧', key: '3', hint: 'Water a bed so crops grow overnight' },
  { id: 'harvest', name: 'Harvest', icon: '🧺', key: '4', hint: 'Pick a mature crop into your basket' },
  { id: 'compost', name: 'Compost', icon: '♻️', key: '5', hint: 'Feed soil: faster growth, pest-proof' },
];

export const WEATHERS = [
  { id: 'sunny', name: 'Sunny', icon: '☀️', weight: 46, text: 'A bright day. Soil dries a little.' },
  { id: 'rain', name: 'Rain', icon: '🌧️', weight: 26, text: 'Rain waters every bed.' },
  { id: 'cloudy', name: 'Cloudy', icon: '☁️', weight: 16, text: 'Soft light, soil keeps its moisture.' },
  { id: 'drought', name: 'Dry spell', icon: '🏜️', weight: 12, text: 'Hot wind dries the soil faster.' },
];

export const ACHIEVEMENTS = [
  { id: 'first-harvest', name: 'First Harvest', icon: '🧺', test: (s) => s.stats.harvested >= 1 },
  { id: 'ten-harvests', name: 'Busy Basket ×10', icon: '🥕', test: (s) => s.stats.harvested >= 10 },
  { id: 'rich-150', name: 'Coin Jar 150', icon: '🪙', test: (s) => s.stats.earned >= 150 },
  { id: 'order-master', name: 'Order Master ×3', icon: '📋', test: (s) => s.stats.ordersDone >= 3 },
  { id: 'four-seasons', name: 'Four Seasons', icon: '🍂', test: (s) => s.stats.seasonsSeen.length >= 4 },
  { id: 'level-3', name: 'Garden Rank 3', icon: '⭐', test: (s) => s.level >= 3 },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) ?? null;
}

export function seasonIndexOfDay(day) {
  return Math.floor((day - 1) / SEASON_DAYS) % SEASONS.length;
}

export function dayOfSeason(day) {
  return ((day - 1) % SEASON_DAYS) + 1;
}
