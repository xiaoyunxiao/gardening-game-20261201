// Moonlight Garden — mouse and keyboard input.
// Clicks are mapped from screen pixels into the 1280x800 game view, then
// routed to beds, the pond, the seed shop, the sell button or the day button.

import { CROP_ORDER, CAN_CAPACITY, freshState } from './state.js';
import {
  plantSeed, waterPlot, harvestPlot, buySeeds, sellAllHarvest,
  selectSeed, selectCan, refillCan, endDay, shooMoth,
} from './garden.js';
import { playSound } from './audio.js';
import { VIEW_W, VIEW_H, PANEL_X, PANEL_W, plotIndexAt } from './render.js';

const POND = { x: 50, y: 600, w: 280, h: 120 };
const END_DAY = { x: 360, y: 620, w: 220, h: 64 };
const SELL = { x: PANEL_X + 10, y: 556, w: PANEL_W - 20, h: 38 };

function inside(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

export function createInput(canvas, state, ui) {
  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  }

  function seedRowAt(x, y) {
    if (x < PANEL_X + 10 || x >= PANEL_X + PANEL_W - 10) return -1;
    const rel = y - 140;
    if (rel < 0) return -1;
    const row = Math.floor(rel / 64);
    if (row < 0 || row >= CROP_ORDER.length) return -1;
    if (rel % 64 > 56) return -1;
    return row;
  }

  function clickAt(x, y) {
    if (!state.started) {
      state.started = true;
      state.message = '夜幕降临，点击种子，再点一块空地种下它。';
      return;
    }
    if (state.over) {
      Object.assign(state, freshState(), { started: true });
      state.message = '新的一轮开始了，月亮又升起来了。';
      return;
    }
    // Moth first: it sits on a bed, so check it before the bed.
    if (state.moth) {
      const row = Math.floor(state.moth.plot / 4);
      const col = state.moth.plot % 4;
      const bedX = 50 + col * 220;
      const bedY = 100 + row * 160;
      if (x >= bedX && x < bedX + 200 && y >= bedY && y < bedY + 80) {
        if (shooMoth(state, state.moth.plot)) playSound('moth', state.muted);
        return;
      }
    }
    if (inside(POND, x, y)) {
      if (refillCan(state)) playSound('water', state.muted);
      return;
    }
    if (inside(END_DAY, x, y)) {
      if (endDay(state)) playSound('day', state.muted);
      return;
    }
    if (inside(SELL, x, y)) {
      if (sellAllHarvest(state)) playSound('coin', state.muted);
      else playSound('error', state.muted);
      return;
    }
    const seedRow = seedRowAt(x, y);
    if (seedRow >= 0) {
      const id = CROP_ORDER[seedRow];
      // Clicking a seed row selects it; shift-click buys one pack.
      if (ui.shiftKey) {
        if (buySeeds(state, id, 1)) playSound('coin', state.muted);
        else playSound('error', state.muted);
      } else {
        selectSeed(state, id);
      }
      return;
    }
    const plot = plotIndexAt(x, y);
    if (plot >= 0) {
      const p = state.plots[plot];
      if (p.crop && p.stage >= 4) {
        if (harvestPlot(state, plot)) playSound('harvest', state.muted);
        return;
      }
      if (state.tool === 'can') {
        if (p.crop) {
          if (waterPlot(state, plot)) playSound('water', state.muted);
          else playSound('error', state.muted);
        } else {
          state.message = '空地不用浇水，先种点什么。';
        }
        return;
      }
      if (plantSeed(state, plot)) playSound('plant', state.muted);
      else playSound('error', state.muted);
    }
  }

  canvas.addEventListener('click', (event) => {
    const { x, y } = toGameCoords(event);
    ui.shiftKey = event.shiftKey;
    clickAt(x, y);
  });

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toGameCoords(event);
    ui.x = x;
    ui.y = y;
    ui.mouseInCanvas = true;
    ui.hoverPlot = plotIndexAt(x, y);
    ui.hoverPond = inside(POND, x, y);
    ui.hoverEndDay = inside(END_DAY, x, y);
    ui.hoverSell = inside(SELL, x, y);
  });

  canvas.addEventListener('mouseleave', () => {
    ui.mouseInCanvas = false;
    ui.hoverPlot = -1;
    ui.hoverPond = false;
    ui.hoverEndDay = false;
    ui.hoverSell = false;
  });

  window.addEventListener('keydown', (event) => {
    if (!state.started) {
      if (event.key === 'Enter' || event.key === ' ') {
        state.started = true;
        event.preventDefault();
      }
      return;
    }
    if (state.over) {
      if (event.key === 'Enter' || event.key === ' ') {
        Object.assign(state, freshState(), { started: true });
        event.preventDefault();
      }
      return;
    }
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '4') {
      selectSeed(state, CROP_ORDER[Number(key) - 1]);
    } else if (key === '5' || key === 'c') {
      selectCan(state);
    } else if (key === 'r') {
      if (refillCan(state)) playSound('water', state.muted);
    } else if (key === 's') {
      if (sellAllHarvest(state)) playSound('coin', state.muted);
    } else if (key === ' ') {
      if (endDay(state)) playSound('day', state.muted);
      event.preventDefault();
    } else if (key === 'm') {
      state.muted = !state.muted;
      state.message = state.muted ? '声音关了。' : '声音开了。';
    } else if (key === 'b') {
      // Buy one pack of the seed in hand.
      if (state.tool !== 'can') {
        if (buySeeds(state, state.tool, 1)) playSound('coin', state.muted);
        else playSound('error', state.muted);
      }
    }
  });
}
