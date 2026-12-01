// Sunpatch Garden — canvas drawing: sky, beds, plants, gardener, effects.
import { COLS, ROWS, cropById } from './config.js';
import { growthStage, currentSeason } from './state.js';

export const CANVAS_W = 800;
export const CANVAS_H = 500;
const BED_X = 26;
const BED_Y = 110;
const BED_W = 748;
const BED_H = 376;

export function plotRect(index) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  const cellW = BED_W / COLS;
  const cellH = BED_H / ROWS;
  return { x: BED_X + col * cellW + 4, y: BED_Y + row * cellH + 4, w: cellW - 8, h: cellH - 8, cx: BED_X + col * cellW + cellW / 2, cy: BED_Y + row * cellH + cellH / 2 };
}

export function plotAtPoint(px, py) {
  for (let i = 0; i < COLS * ROWS; i += 1) {
    const r = plotRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}

function roundRect(ctx, x, y, w, h, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawSky(ctx, state, time) {
  const season = currentSeason(state);
  const gradient = ctx.createLinearGradient(0, 0, 0, 130);
  gradient.addColorStop(0, season.sky[0]);
  gradient.addColorStop(1, season.sky[1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = season.ground;
  ctx.fillRect(0, 100, CANVAS_W, CANVAS_H - 100);
  // Sun with soft rays
  ctx.fillStyle = '#ffd93b';
  ctx.beginPath(); ctx.arc(716, 46, 24, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,180,0,0.5)'; ctx.lineWidth = 3;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + time * 0.15;
    ctx.beginPath();
    ctx.moveTo(716 + Math.cos(a) * 30, 46 + Math.sin(a) * 30);
    ctx.lineTo(716 + Math.cos(a) * 40, 46 + Math.sin(a) * 40);
    ctx.stroke();
  }
  // Drifting clouds
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (const base of [90, 320, 540]) {
    const cx = ((base + time * 8) % 860) - 30;
    ctx.beginPath();
    ctx.ellipse(cx, 38, 42, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 28, 30, 30, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(70,140,220,0.75)'; ctx.lineWidth = 2;
    for (let i = 0; i < 46; i += 1) {
      const x = (i * 53 + time * 260) % CANVAS_W;
      const y = (i * 37 + time * 420) % 150;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 14); ctx.stroke();
    }
  }
  if (season.id === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    for (let i = 0; i < 40; i += 1) {
      const x = (i * 61 + Math.sin(time + i) * 8 + CANVAS_W) % CANVAS_W;
      const y = (i * 43 + time * 36) % 170;
      ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Fence along the top of the beds
  ctx.fillStyle = '#a9743f';
  for (let x = 14; x < CANVAS_W - 10; x += 34) ctx.fillRect(x, 88, 10, 26);
  ctx.fillRect(10, 94, CANVAS_W - 20, 6);
  ctx.fillStyle = '#7c4a21';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('🌻 Sunpatch beds — click a bed, use keys 1-5 for tools', 18, 82);
}

function soilColour(plot) {
  if (!plot.tilled) return '#69b455';
  return ['#bd9260', '#9a6f3e', '#75502a', '#573a1e'][plot.moisture] ?? '#9a6f3e';
}

function drawLeaves(ctx, x, y, size, colour) {
  ctx.fillStyle = colour;
  for (const [dx, dy, r] of [[-0.32, 0.05, 0.34], [0.3, 0.02, 0.36], [0, -0.24, 0.4], [-0.14, -0.05, 0.3], [0.16, -0.08, 0.3]]) {
    ctx.beginPath(); ctx.arc(x + dx * size, y + dy * size, r * size, 0, Math.PI * 2); ctx.fill();
  }
}

function drawFruit(ctx, crop, x, y, size) {
  ctx.fillStyle = crop.fruit;
  if (crop.id === 'carrot') {
    for (const dx of [-0.24, 0, 0.24]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * size - 6, y + size * 0.18);
      ctx.lineTo(x + dx * size + 6, y + size * 0.18);
      ctx.lineTo(x + dx * size, y + size * 0.5);
      ctx.closePath(); ctx.fill();
    }
    return;
  }
  if (crop.id === 'pumpkin') {
    ctx.beginPath(); ctx.ellipse(x, y + size * 0.22, size * 0.42, size * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d9480f'; ctx.lineWidth = 2;
    for (const dx of [-0.2, 0, 0.2]) { ctx.beginPath(); ctx.ellipse(x + dx * size, y + size * 0.22, size * 0.12, size * 0.28, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = '#2b8a3e'; ctx.fillRect(x - 3, y - size * 0.12, 6, 10);
    return;
  }
  if (crop.id === 'sunflower') {
    ctx.fillStyle = '#fab005';
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * size * 0.3, y - size * 0.34 + Math.sin(a) * size * 0.3, size * 0.16, size * 0.08, a, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#7c4a21';
    ctx.beginPath(); ctx.arc(x, y - size * 0.34, size * 0.2, 0, Math.PI * 2); ctx.fill();
    return;
  }
  if (crop.id === 'lettuce') {
    ctx.fillStyle = '#8ce86a';
    ctx.beginPath(); ctx.arc(x, y + size * 0.14, size * 0.36, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d8ffb0';
    ctx.beginPath(); ctx.arc(x, y + size * 0.12, size * 0.24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x, y + size * 0.1, size * 0.12, 0, Math.PI * 2); ctx.fill();
    return;
  }
  const spots = crop.id === 'berry' ? [[-0.2, 0.05], [0.05, -0.1], [0.22, 0.12], [-0.02, 0.2]] : [[-0.22, 0.08], [0.2, 0.02], [0, 0.24]];
  for (const [dx, dy] of spots) {
    ctx.beginPath(); ctx.arc(x + dx * size, y + dy * size, size * (crop.id === 'berry' ? 0.11 : 0.16), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.arc(x + dx * size - 3, y + dy * size - 3, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.fruit;
  }
}

function drawPlant(ctx, plot, rect) {
  const crop = cropById(plot.cropId);
  if (!crop) return;
  const stage = growthStage(plot);
  const x = rect.cx;
  const groundY = rect.y + rect.h - 16;
  if (stage === 'withered') {
    ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, groundY); ctx.quadraticCurveTo(x + 10, groundY - 18, x + 20, groundY - 8); ctx.stroke();
    ctx.fillStyle = '#b08954';
    ctx.beginPath(); ctx.ellipse(x + 20, groundY - 8, 10, 5, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.font = '13px system-ui'; ctx.fillText('🥀', x - 8, rect.y + 16);
    return;
  }
  if (stage === 'seed') {
    ctx.fillStyle = '#5c3d1e';
    for (const dx of [-16, 0, 16]) { ctx.beginPath(); ctx.arc(x + dx, groundY - 3, 4, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = '#57cc4a'; ctx.lineWidth = 2.4;
    for (const dx of [-16, 0, 16]) {
      ctx.beginPath(); ctx.moveTo(x + dx, groundY - 5); ctx.lineTo(x + dx, groundY - 13); ctx.stroke();
      ctx.fillStyle = '#57cc4a';
      ctx.beginPath(); ctx.ellipse(x + dx - 4, groundY - 14, 5, 3, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + dx + 4, groundY - 14, 5, 3, 0.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.font = 'bold 10px system-ui, sans-serif';
    const seedLabel = `${crop.emoji} ${crop.name} seeds`;
    const sw = ctx.measureText(seedLabel).width + 8;
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    roundRect(ctx, x - sw / 2, rect.y + 3, sw, 15, 7); ctx.fill();
    ctx.fillStyle = '#274e13'; ctx.textAlign = 'center';
    ctx.fillText(seedLabel, x, rect.y + 14);
    ctx.textAlign = 'left';
    return;
  }
  if (stage === 'sprout') {
    ctx.strokeStyle = '#2b8a3e'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(x, groundY); ctx.lineTo(x, groundY - 22); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(x - 11, groundY - 24, 11, 6, -0.55, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 11, groundY - 24, 11, 6, 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, groundY - 30, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.font = 'bold 10px system-ui, sans-serif';
    const sproutLabel = `${crop.emoji} ${crop.name} sprout`;
    const pw = ctx.measureText(sproutLabel).width + 8;
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    roundRect(ctx, x - pw / 2, rect.y + 3, pw, 15, 7); ctx.fill();
    ctx.fillStyle = '#274e13'; ctx.textAlign = 'center';
    ctx.fillText(sproutLabel, x, rect.y + 14);
    ctx.textAlign = 'left';
    return;
  }
  const sizes = { sprout: 30, leafy: 46, budding: 56, mature: 64 };
  const size = sizes[stage] ?? 40;
  ctx.strokeStyle = '#2b8a3e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, groundY); ctx.lineTo(x, groundY - size * 0.55); ctx.stroke();
  drawLeaves(ctx, x, groundY - size * 0.62, size, crop.leaf);
  if (stage === 'budding') {
    ctx.fillStyle = '#ff8fab';
    for (const dx of [-0.22, 0, 0.2]) { ctx.beginPath(); ctx.arc(x + dx * size, groundY - size * 0.66, 7.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath(); ctx.arc(x, groundY - size * 0.66, 3, 0, Math.PI * 2); ctx.fill();
  }
  if (stage === 'mature') drawFruit(ctx, crop, x, groundY - size * 0.62, size);
  // Crop label chip so stages are recognisable at a glance
  ctx.font = 'bold 10px system-ui, sans-serif';
  const label = `${crop.emoji} ${crop.name}`;
  const w = ctx.measureText(label).width + 8;
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  roundRect(ctx, x - w / 2, rect.y + 3, w, 15, 7); ctx.fill();
  ctx.fillStyle = '#274e13'; ctx.textAlign = 'center';
  ctx.fillText(label, x, rect.y + 14);
  ctx.textAlign = 'left';
  if (stage === 'mature') {
    ctx.fillStyle = '#ffb703';
    ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('★ RIPE', x, rect.y + rect.h - 4);
    ctx.textAlign = 'left';
  }
}

function drawPlot(ctx, state, plot, index, time) {
  const rect = plotRect(index);
  ctx.fillStyle = '#6d4c2f';
  roundRect(ctx, rect.x - 2, rect.y - 2, rect.w + 4, rect.h + 4, 10); ctx.fill();
  ctx.fillStyle = soilColour(plot);
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8); ctx.fill();
  if (plot.tilled) {
    ctx.strokeStyle = 'rgba(0,0,0,0.14)'; ctx.lineWidth = 2;
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath(); ctx.moveTo(rect.x + 6, rect.y + (rect.h / 4) * i); ctx.lineTo(rect.x + rect.w - 6, rect.y + (rect.h / 4) * i); ctx.stroke();
    }
    if (plot.moisture >= 2) {
      ctx.fillStyle = 'rgba(120,190,255,0.35)';
      ctx.beginPath(); ctx.ellipse(rect.cx, rect.y + rect.h - 10, rect.w * 0.3, 5, 0, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = 0; i < plot.fertility; i += 1) {
      ctx.fillStyle = '#ffe066';
      ctx.beginPath(); ctx.arc(rect.x + 9 + i * 10, rect.y + rect.h - 8, 3.4, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    ctx.strokeStyle = '#4c9440'; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      const gx = rect.x + 12 + i * 16;
      ctx.beginPath(); ctx.moveTo(gx, rect.y + rect.h - 8); ctx.lineTo(gx + 4, rect.y + rect.h - 20); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '10px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('hoe me', rect.cx, rect.y + 14);
    ctx.textAlign = 'left';
  }
  drawPlant(ctx, plot, rect);
  if (index === state.activePlot) {
    ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 3 + Math.sin(time * 5) * 0.8;
    roundRect(ctx, rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6, 11); ctx.stroke();
  }
}

function drawGardener(ctx, state, time) {
  const rect = plotRect(state.activePlot);
  const x = Math.min(CANVAS_W - 86, rect.x + rect.w - 4);
  const y = rect.y + rect.h - 52 + Math.sin(time * 2.2) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.55, 1.55);
  ctx.translate(-x, -y);
  // Soft shadow + white outline halo so the gardener pops over plants
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.ellipse(x + 8, y + 36, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Legs + overalls
  ctx.fillStyle = '#3b6ea5'; ctx.fillRect(x - 9, y + 18, 8, 16); ctx.fillRect(x + 2, y + 18, 8, 16);
  ctx.fillStyle = '#2f5597'; roundRect(ctx, x - 12, y - 2, 25, 24, 6); ctx.fill();
  // Head + sun hat
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(x, y - 12, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4d35e'; ctx.beginPath(); ctx.ellipse(x, y - 18, 17, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 9, y - 26, 18, 9);
  // Arm holding the selected tool
  ctx.strokeStyle = '#f2c79b'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 10, y + 4); ctx.lineTo(x + 24, y + 12); ctx.stroke();
  if (state.tool === 'water') {
    // Watering can in hand: body, spout, handle, pouring droplets
    ctx.fillStyle = '#4dabf7';
    roundRect(ctx, x + 20, y + 6, 24, 18, 4); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 44, y + 10); ctx.lineTo(x + 58, y + 2); ctx.lineTo(x + 58, y + 10); ctx.lineTo(x + 44, y + 16); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1971c2'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x + 32, y + 6, 9, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#74c0fc';
    for (let i = 0; i < 5; i += 1) {
      const dropY = y + 14 + ((time * 60 + i * 9) % 26);
      ctx.beginPath(); ctx.arc(x + 56 + (i % 3) * 3, dropY, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, x + 2, y - 40, 62, 14, 7); ctx.fill();
    ctx.fillStyle = '#0b4f8a'; ctx.font = 'bold 9px system-ui';
    ctx.fillText('watering can', x + 6, y - 30);
  } else if (state.tool === 'hoe') {
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + 22, y + 22); ctx.lineTo(x + 38, y - 2); ctx.stroke();
    ctx.fillStyle = '#868e96'; ctx.fillRect(x + 34, y - 6, 14, 6);
  } else if (state.tool === 'harvest') {
    ctx.fillStyle = '#b08954'; roundRect(ctx, x + 18, y + 10, 26, 16, 4); ctx.fill();
    ctx.fillStyle = '#e03131'; ctx.beginPath(); ctx.arc(x + 28, y + 10, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fab005'; ctx.beginPath(); ctx.arc(x + 38, y + 10, 5, 0, Math.PI * 2); ctx.fill();
  } else if (state.tool === 'seed') {
    ctx.fillStyle = '#ffe8cc'; roundRect(ctx, x + 18, y + 8, 22, 18, 3); ctx.fill();
    ctx.font = '13px system-ui'; ctx.fillText('🌱', x + 21, y + 22);
  } else {
    ctx.fillStyle = '#69db7c'; roundRect(ctx, x + 18, y + 8, 24, 17, 4); ctx.fill();
    ctx.font = '11px system-ui'; ctx.fillText('♻️', x + 22, y + 21);
  }
  ctx.restore();
}

function drawEffects(ctx, state) {
  for (const fx of state.fx) {
    const rect = plotRect(fx.plot);
    if (fx.kind === 'drop') {
      const y = rect.y + 12 + fx.t * 90;
      if (y > rect.y + rect.h - 8) continue;
      ctx.fillStyle = 'rgba(90,170,255,0.9)';
      ctx.beginPath(); ctx.arc(rect.cx + fx.dx * rect.w, y, 3, 0, Math.PI * 2); ctx.fill();
    } else if (fx.kind === 'spark') {
      ctx.fillStyle = '#ffd60a';
      ctx.font = '13px system-ui';
      ctx.fillText('✦', rect.cx + fx.dx * rect.w, rect.y + 22 + fx.dy * 40 - fx.t * 16);
    } else if (fx.kind === 'text') {
      ctx.fillStyle = fx.colour;
      ctx.font = 'bold 16px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(fx.text, rect.cx, rect.y + 30 - fx.t * 26);
      ctx.textAlign = 'left';
    }
  }
}

export function drawGarden(ctx, state, time) {
  drawSky(ctx, state, time);
  state.plots.forEach((plot, index) => drawPlot(ctx, state, plot, index, time));
  drawGardener(ctx, state, time);
  drawEffects(ctx, state);
}

export function tickEffects(state, dt) {
  for (const fx of state.fx) fx.t += dt;
  state.fx = state.fx.filter((fx) => fx.t < fx.life);
}
