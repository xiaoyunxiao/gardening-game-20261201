// Moonlight Garden — canvas drawing: night sky, beds, crops, HUD.
// All art is drawn with canvas paths; no image files are loaded.

import {
  CROPS, CROP_ORDER, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS,
  GOAL_COINS, CAN_CAPACITY, seasonOfDay, dayInSeason, sellValue,
} from './state.js';
import { score } from './garden.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const BED_W = 200;
export const BED_H = 140;
export const BED_GAP_X = 20;
export const BED_GAP_Y = 20;
export const BED_X0 = 50;
export const BED_Y0 = 100;
export const PANEL_X = 940;
export const PANEL_W = 310;

export function bedRect(row, col) {
  return {
    x: BED_X0 + col * (BED_W + BED_GAP_X),
    y: BED_Y0 + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

export function plotIndexAt(x, y) {
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const r = bedRect(row, col);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
        return row * 4 + col;
      }
    }
  }
  return -1;
}

const STARS = [];
for (let i = 0; i < 90; i += 1) {
  STARS.push({
    x: (i * 137.5) % VIEW_W,
    y: (i * 89.3) % 420,
    r: 0.6 + ((i * 7) % 10) / 10,
    tw: (i % 5) + 1,
  });
}

const FIREFLIES = [];
for (let i = 0; i < 14; i += 1) {
  FIREFLIES.push({ x: 80 + ((i * 173) % 1100), y: 120 + ((i * 211) % 480), p: i * 0.7 });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, '#0b1030');
  sky.addColorStop(0.55, '#1b2450');
  sky.addColorStop(1, '#2c3358');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (const s of STARS) {
    const a = 0.35 + 0.55 * Math.abs(Math.sin(time / 900 + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#dfe8ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The moon, low over the garden between the pond and the side panel.
  ctx.save();
  ctx.shadowColor = '#fff7c0';
  ctx.shadowBlur = 46;
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(770, 668, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#e8dd9a';
  ctx.beginPath();
  ctx.arc(759, 659, 6, 0, Math.PI * 2);
  ctx.arc(781, 676, 4, 0, Math.PI * 2);
  ctx.arc(779, 654, 3, 0, Math.PI * 2);
  ctx.fill();
  // Fireflies drifting over the garden.
  for (const f of FIREFLIES) {
    const fx = f.x + Math.sin(time / 1400 + f.p) * 26;
    const fy = f.y + Math.cos(time / 1100 + f.p * 2) * 16;
    const a = 0.25 + 0.6 * Math.abs(Math.sin(time / 500 + f.p * 3));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffe98a';
    ctx.beginPath();
    ctx.arc(fx, fy, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(8, 12, 32, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, 72);
  ctx.fillStyle = '#ffe98a';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('🌙 月光菜园', 24, 30);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#c9d4ff';
  ctx.fillText('Moonlight Garden · 种月光花，卖给月亮', 24, 56);

  // Coins and goal.
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.textAlign = 'left';
  ctx.fillText(`🪙 ${state.coins} 金币`, 330, 30);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#c9d4ff';
  ctx.fillText(`目标 ${GOAL_COINS} 金币 · 已赚 ${state.earned}`, 330, 56);

  // Water level.
  ctx.font = 'bold 16px sans-serif';
  ctx.fillStyle = '#a8d8ff';
  ctx.fillText('💧 水壶', 560, 30);
  ctx.fillStyle = '#24304f';
  roundRect(ctx, 560, 44, 120, 14, 7);
  ctx.fill();
  ctx.fillStyle = state.water > 0 ? '#5fb8ff' : '#e05a5a';
  const w = (120 * state.water) / CAN_CAPACITY;
  if (w > 0) {
    roundRect(ctx, 560, 44, w, 14, 7);
    ctx.fill();
  }
  ctx.font = '12px sans-serif';
  ctx.fillStyle = '#c9d4ff';
  ctx.fillText(`${state.water}/${CAN_CAPACITY}`, 688, 52);

  // Season calendar: 4 seasons x 5 days.
  const season = seasonOfDay(state.day);
  ctx.font = 'bold 15px sans-serif';
  ctx.fillStyle = '#eef2ff';
  ctx.textAlign = 'right';
  ctx.fillText(`第 ${state.day} / ${TOTAL_DAYS} 天 · ${season.name}季第 ${dayInSeason(state.day)} 天`, 1256, 22);
  let cx = 770;
  ctx.textAlign = 'center';
  for (const s of SEASONS) {
    ctx.fillStyle = s.id === season.id ? s.color : '#3a4470';
    roundRect(ctx, cx, 34, 118, 26, 6);
    ctx.fill();
    ctx.fillStyle = s.id === season.id ? '#10142a' : '#aab4dd';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(`${s.name}季`, cx + 18, 48);
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const dayNo = SEASONS.indexOf(s) * DAYS_PER_SEASON + d + 1;
      const dx = cx + 40 + d * 14;
      ctx.beginPath();
      ctx.arc(dx, 47, 5, 0, Math.PI * 2);
      if (dayNo < state.day) {
        ctx.fillStyle = '#7ee2a0';
        ctx.fill();
      } else if (dayNo === state.day) {
        ctx.fillStyle = '#ffd166';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else {
        ctx.fillStyle = '#2c355e';
        ctx.fill();
      }
    }
    cx += 124;
  }
  ctx.textAlign = 'left';
}

function drawBed(ctx, plot, rect, time, hovered) {
  // Soil.
  ctx.fillStyle = plot.watered ? '#4a2f1d' : '#5d3a22';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  ctx.fill();
  ctx.strokeStyle = hovered ? '#ffe98a' : '#7a5233';
  ctx.lineWidth = hovered ? 3 : 2;
  ctx.stroke();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i += 1) {
    const y = rect.y + (rect.h * i) / 4;
    ctx.beginPath();
    ctx.moveTo(rect.x + 14, y);
    ctx.lineTo(rect.x + rect.w - 14, y);
    ctx.stroke();
  }
  if (plot.watered) {
    ctx.fillStyle = 'rgba(120,180,255,0.5)';
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.arc(rect.x + 30 + i * 46, rect.y + rect.h - 18, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (plot.crop) drawCrop(ctx, plot, rect, time);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCrop(ctx, plot, rect, time) {
  const crop = CROPS[plot.crop];
  const cx = rect.x + rect.w / 2;
  const base = rect.y + rect.h - 26;
  const sway = Math.sin(time / 700 + rect.x) * 2;
  ctx.save();
  ctx.translate(sway, 0);
  if (plot.stage === 1) {
    ctx.fillStyle = crop.sproutColor;
    ctx.beginPath();
    ctx.arc(cx - 6, base - 4, 4, 0, Math.PI * 2);
    ctx.arc(cx + 6, base - 4, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (plot.stage === 2) {
    ctx.strokeStyle = '#3f9e57';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, base);
    ctx.lineTo(cx, base - 34);
    ctx.stroke();
    leaf(ctx, cx, base - 22, 22, -0.7, crop.sproutColor);
    leaf(ctx, cx, base - 28, 22, 0.7, crop.sproutColor);
  } else if (plot.stage === 3) {
    ctx.strokeStyle = '#3f9e57';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, base);
    ctx.lineTo(cx, base - 52);
    ctx.stroke();
    leaf(ctx, cx, base - 26, 26, -0.7, crop.sproutColor);
    leaf(ctx, cx, base - 34, 26, 0.7, crop.sproutColor);
    ctx.fillStyle = crop.bloomColor;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(cx, base - 60, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else {
    // Bloom: crop-specific flower.
    ctx.shadowColor = crop.glow;
    ctx.shadowBlur = 18;
    if (plot.crop === 'moonflower') {
      ctx.strokeStyle = '#3f9e57';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, base);
      ctx.lineTo(cx, base - 58);
      ctx.stroke();
      leaf(ctx, cx, base - 30, 26, -0.7, crop.sproutColor);
      leaf(ctx, cx, base - 38, 26, 0.7, crop.sproutColor);
      ctx.fillStyle = crop.bloomColor;
      for (let i = 0; i < 5; i += 1) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * 13, base - 66 + Math.sin(a) * 13, 9, 13, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(cx, base - 66, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (plot.crop === 'dewmint') {
      for (let i = 0; i < 5; i += 1) {
        const ox = (i - 2) * 16;
        ctx.strokeStyle = '#3f9e57';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx + ox, base);
        ctx.lineTo(cx + ox, base - 34 - (i % 2) * 10);
        ctx.stroke();
        leaf(ctx, cx + ox, base - 22, 20, -0.5, crop.bloomColor);
        leaf(ctx, cx + ox, base - 28, 20, 0.5, crop.bloomColor);
      }
      ctx.fillStyle = '#eafff0';
      ctx.beginPath();
      ctx.arc(cx, base - 48, 4, 0, Math.PI * 2);
      ctx.arc(cx - 18, base - 40, 3, 0, Math.PI * 2);
      ctx.arc(cx + 18, base - 42, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (plot.crop === 'starberry') {
      ctx.strokeStyle = '#3f9e57';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, base);
      ctx.lineTo(cx, base - 50);
      ctx.stroke();
      leaf(ctx, cx, base - 24, 30, -0.8, crop.sproutColor);
      leaf(ctx, cx, base - 32, 30, 0.8, crop.sproutColor);
      ctx.fillStyle = crop.bloomColor;
      const berries = [[-14, -52], [0, -62], [14, -52], [-7, -44], [8, -44]];
      for (const [bx, by] of berries) {
        ctx.beginPath();
        ctx.arc(cx + bx, base + by, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(cx - 16, -54 + base, 2, 0, Math.PI * 2);
      ctx.arc(cx - 2, -64 + base, 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // glowpumpkin
      ctx.strokeStyle = '#2f7d3d';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, base);
      ctx.quadraticCurveTo(cx + 24, base - 20, cx + 44, base - 8);
      ctx.stroke();
      leaf(ctx, cx + 20, base - 12, 22, -0.6, crop.sproutColor);
      ctx.fillStyle = crop.bloomColor;
      ctx.beginPath();
      ctx.ellipse(cx, base - 16, 34, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d97b12';
      ctx.lineWidth = 2;
      for (const off of [-14, 0, 14]) {
        ctx.beginPath();
        ctx.ellipse(cx + off, base - 16, 8, 24, 0, -Math.PI / 2.4, Math.PI / 2.4);
        ctx.stroke();
      }
      ctx.strokeStyle = '#3f9e57';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, base - 40);
      ctx.quadraticCurveTo(cx + 4, base - 52, cx + 12, base - 50);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  }
  ctx.restore();
  // Stage label under the crop.
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const label = plot.stage >= 4
    ? `${crop.name} · 可收获！`
    : `${crop.name} · ${['', '种子', '嫩芽', '花苞', ''][plot.stage]}`;
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h - 8);
  ctx.textAlign = 'left';
}

function drawMoth(ctx, state, time) {
  if (!state.moth) return;
  const row = Math.floor(state.moth.plot / 4);
  const col = state.moth.plot % 4;
  const r = bedRect(row, col);
  const flap = Math.sin(time / 90) * 0.5;
  const x = r.x + r.w / 2 + Math.sin(time / 300) * 8;
  const y = r.y + 34 + Math.cos(time / 260) * 5;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#d8c9ff';
  ctx.save();
  ctx.rotate(-0.5 - flap);
  ctx.beginPath();
  ctx.ellipse(-10, 0, 12, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.rotate(0.5 + flap);
  ctx.beginPath();
  ctx.ellipse(10, 0, 12, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#6b5a8f';
  ctx.beginPath();
  ctx.ellipse(0, 0, 4, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.textAlign = 'center';
  ctx.fillText('月蛾！点它赶走', x, y - 26);
  ctx.textAlign = 'left';
}

function drawPond(ctx, state, time, hovered) {
  const x = 50;
  const y = 600;
  const w = 280;
  const h = 120;
  ctx.fillStyle = '#16224d';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = hovered ? '#ffe98a' : '#4a6a9e';
  ctx.lineWidth = hovered ? 3 : 2;
  ctx.stroke();
  ctx.fillStyle = '#274b7a';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h / 2 + 8, w / 2 - 16, h / 2 - 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(180,220,255,0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2 + 8, 30 + i * 26 + Math.sin(time / 600 + i) * 4, 16 + i * 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.font = 'bold 17px sans-serif';
  ctx.fillStyle = '#cfe6ff';
  ctx.textAlign = 'center';
  ctx.fillText('🌊 月光池 · 点这里装满水壶 (R)', x + w / 2, y + 26);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#9fb6e8';
  ctx.fillText(`水壶 ${state.water}/${CAN_CAPACITY}`, x + w / 2, y + h - 12);
  ctx.textAlign = 'left';
}

function drawEndDayButton(ctx, ui) {
  const x = 360;
  const y = 620;
  const w = 220;
  const h = 64;
  ctx.fillStyle = ui.hoverEndDay ? '#ffd166' : '#e8a93c';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.fillStyle = '#241a05';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌙 结束今天 (空格)', x + w / 2, y + h / 2 + 1);
  ctx.textAlign = 'left';
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(8, 12, 32, 0.72)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#3a4470';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#ffe98a';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(title, x + 14, y + 24);
}

function drawSidePanel(ctx, state, ui) {
  const x = PANEL_X;
  panel(ctx, x, 100, PANEL_W, 300, '🌱 种子铺 · 点种子，再点空地');
  let y = 140;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const selected = state.tool === id;
    const affordable = state.coins >= crop.seedCost;
    ctx.fillStyle = selected ? 'rgba(255, 233, 138, 0.22)' : 'rgba(255,255,255,0.05)';
    roundRect(ctx, x + 10, y, PANEL_W - 20, 56, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#ffe98a';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = crop.bloomColor;
    ctx.beginPath();
    ctx.arc(x + 32, y + 28, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eef2ff';
    ctx.font = 'bold 15px sans-serif';
    const season = seasonOfDay(state.day);
    const bonus = crop.season === season.id ? ' ★当季双倍' : '';
    ctx.fillText(`${crop.name} × ${state.seeds[id]}${bonus}`, x + 52, y + 22);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#c9d4ff';
    ctx.fillText(`${crop.growDays} 天长成 · 卖 ${sellValue(crop, season.id)} 金币 · 买 1 包 ${crop.seedCost} 金币 [${CROP_ORDER.indexOf(id) + 1}]`, x + 52, y + 42);
    if (!affordable && state.seeds[id] === 0) {
      ctx.fillStyle = '#ff9a9a';
      ctx.fillText('金币不够', x + PANEL_W - 76, y + 22);
    }
    y += 64;
  }

  panel(ctx, x, 416, PANEL_W, 190, '🧺 收获篮 · 点“全部卖出”换金币');
  y = 456;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    ctx.fillStyle = '#eef2ff';
    ctx.font = '15px sans-serif';
    ctx.fillText(`${crop.name} × ${state.harvest[id]}`, x + 16, y);
    ctx.fillStyle = '#c9d4ff';
    ctx.font = '12px sans-serif';
    const season = seasonOfDay(state.day);
    ctx.fillText(`单价 ${sellValue(crop, season.id)} 金币`, x + 150, y);
    y += 26;
  }
  const hx = x + 10;
  const hy = 556;
  ctx.fillStyle = ui.hoverSell ? '#8fd694' : '#57b96f';
  roundRect(ctx, hx, hy, PANEL_W - 20, 38, 8);
  ctx.fill();
  ctx.fillStyle = '#0d2412';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('全部卖出 (S)', hx + (PANEL_W - 20) / 2, hy + 20);
  ctx.textAlign = 'left';

  panel(ctx, x, 622, PANEL_W, 118, '🪣 手里的工具');
  const toolText = state.tool === 'can'
    ? '浇水壶 [5/C] · 点作物浇水'
    : `${CROPS[state.tool].name}种子 · 点空地种下`;
  ctx.fillStyle = '#eef2ff';
  ctx.font = '15px sans-serif';
  ctx.fillText(toolText, x + 16, 662);
  ctx.fillStyle = '#c9d4ff';
  ctx.font = '13px sans-serif';
  ctx.fillText('成熟的作物点一下就摘。月蛾来了要赶走。', x + 16, 688);
  ctx.fillText('快捷键：1-4 种子 · 5 浇水壶 · R 装水', x + 16, 712);
}

function drawCursorTool(ctx, state, ui) {
  if (!ui.mouseInCanvas) return;
  const { x, y } = ui;
  ctx.save();
  if (state.tool === 'can') {
    // Little watering can following the mouse.
    ctx.translate(x, y);
    ctx.fillStyle = '#7fb3e8';
    roundRect(ctx, -16, -8, 30, 18, 5);
    ctx.fill();
    ctx.fillStyle = '#5a8fc4';
    ctx.fillRect(-2, -16, 6, 8);
    ctx.strokeStyle = '#7fb3e8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(14, -2);
    ctx.lineTo(26, 6);
    ctx.stroke();
    ctx.fillStyle = 'rgba(140,200,255,0.8)';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(28 + i * 4, 12 + i * 5, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const crop = CROPS[state.tool];
    ctx.translate(x, y);
    ctx.fillStyle = '#d8b25a';
    roundRect(ctx, -14, -12, 28, 24, 4);
    ctx.fill();
    ctx.fillStyle = crop.bloomColor;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a5a1e';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('种', 0, -16);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

function drawMessage(ctx, state) {
  ctx.fillStyle = 'rgba(8, 12, 32, 0.72)';
  ctx.fillRect(0, 752, VIEW_W, 48);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`💬 ${state.message}`, 24, 778);
  ctx.fillStyle = '#8fa0cc';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('月光菜园 · 原创小游戏', 1256, 778);
  ctx.textAlign = 'left';
}

function drawTitleOverlay(ctx, state) {
  if (state.started) return;
  ctx.fillStyle = 'rgba(6, 8, 24, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#ffe98a';
  ctx.font = 'bold 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌙 月光菜园', VIEW_W / 2, 240);
  ctx.fillStyle = '#eef2ff';
  ctx.font = '22px sans-serif';
  ctx.fillText('在月光下种花、浇水、收获，20 天里攒够 300 金币', VIEW_W / 2, 300);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = '#c9d4ff';
  ctx.fillText('点种子种下，点作物浇水，成熟了点一下收获，卖掉换金币买更多种子', VIEW_W / 2, 340);
  ctx.fillText('当季作物卖双倍价 · 月蛾来了要赶走 · 水壶空了去月光池装水', VIEW_W / 2, 372);
  ctx.fillStyle = '#ffd166';
  roundRect(ctx, VIEW_W / 2 - 150, 420, 300, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#241a05';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('开始种菜', VIEW_W / 2, 458);
  ctx.textAlign = 'left';
}

function drawEndOverlay(ctx, state) {
  if (!state.over) return;
  ctx.fillStyle = 'rgba(6, 8, 24, 0.78)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  if (state.won) {
    ctx.fillStyle = '#ffe98a';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText('🎉 大丰收！', VIEW_W / 2, 280);
    ctx.fillStyle = '#eef2ff';
    ctx.font = '24px sans-serif';
    ctx.fillText(`20 天攒下 ${state.coins} 金币，超过了 ${GOAL_COINS} 的目标`, VIEW_W / 2, 340);
  } else {
    ctx.fillStyle = '#ffb3b3';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText('🌙 菜园打烊了', VIEW_W / 2, 280);
    ctx.fillStyle = '#eef2ff';
    ctx.font = '24px sans-serif';
    ctx.fillText(`20 天只攒下 ${state.coins} 金币，离 ${GOAL_COINS} 的目标还差 ${GOAL_COINS - state.coins}`, VIEW_W / 2, 340);
  }
  ctx.fillStyle = '#c9d4ff';
  ctx.font = '20px sans-serif';
  ctx.fillText(`总得分：${score(state)}（手里金币 ${state.coins} + 篮子里的收获值 ${score(state) - state.coins}）· 点一下重新开始`, VIEW_W / 2, 400);
  ctx.textAlign = 'left';
}

export function drawGame(ctx, state, ui, time) {
  drawSky(ctx, time);
  drawTopBar(ctx, state);
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const index = row * 4 + col;
      drawBed(ctx, state.plots[index], bedRect(row, col), time, ui.hoverPlot === index);
    }
  }
  drawMoth(ctx, state, time);
  drawPond(ctx, state, time, ui.hoverPond);
  drawEndDayButton(ctx, ui);
  drawSidePanel(ctx, state, ui);
  drawCursorTool(ctx, state, ui);
  drawMessage(ctx, state);
  drawTitleOverlay(ctx, state);
  drawEndOverlay(ctx, state);
}
