// Moonlight Garden — screenshot presets.
// ?shot=start | play | harvest | end opens the game in a staged scene so the
// maker can photograph it. These are only demo states for screenshots; the
// real game always starts fresh on day 1.

import { freshState } from './state.js';

function setPlot(state, index, crop, stage, watered = false) {
  const plot = state.plots[index];
  plot.crop = crop;
  plot.stage = stage;
  plot.growth = stage >= 4 ? { moonflower: 2, dewmint: 1, starberry: 3, glowpumpkin: 4 }[crop]
    : stage === 3 ? 2 : stage === 2 ? 1 : 0;
  plot.watered = watered;
  plot.dryDays = 0;
}

export function applyShot(state, name) {
  if (name === 'start') {
    // Leave started=false so the title screen shows.
    state.message = '夜幕降临，点击种子，再点一块空地种下它。';
    return;
  }
  if (name === 'play') {
    state.started = true;
    state.day = 7;
    state.coins = 86;
    state.earned = 54;
    state.seeds = { moonflower: 2, dewmint: 4, starberry: 2, glowpumpkin: 1 };
    state.harvest = { moonflower: 2, dewmint: 0, starberry: 1, glowpumpkin: 0 };
    state.water = 4;
    state.tool = 'can';
    setPlot(state, 0, 'moonflower', 4);
    setPlot(state, 1, 'moonflower', 3, true);
    setPlot(state, 2, 'dewmint', 2, true);
    setPlot(state, 3, 'starberry', 1);
    setPlot(state, 4, 'starberry', 3, true);
    setPlot(state, 5, 'moonflower', 2);
    setPlot(state, 6, 'dewmint', 4);
    setPlot(state, 7, 'glowpumpkin', 2, true);
    setPlot(state, 8, 'moonflower', 3);
    setPlot(state, 9, 'starberry', 4);
    setPlot(state, 10, 'dewmint', 1);
    state.moth = { plot: 4, ttl: 1 };
    state.message = '月蛾落在星莓上！快点它把它赶走，不然天亮它就吃了。';
    return;
  }
  if (name === 'harvest') {
    state.started = true;
    state.day = 12;
    state.coins = 148;
    state.earned = 132;
    state.seeds = { moonflower: 5, dewmint: 2, starberry: 3, glowpumpkin: 1 };
    state.harvest = { moonflower: 4, dewmint: 3, starberry: 2, glowpumpkin: 1 };
    state.water = 6;
    state.tool = 'can';
    setPlot(state, 0, 'moonflower', 4);
    setPlot(state, 1, 'starberry', 4);
    setPlot(state, 2, 'glowpumpkin', 4);
    setPlot(state, 3, 'dewmint', 4);
    setPlot(state, 4, 'moonflower', 4);
    setPlot(state, 5, 'starberry', 3, true);
    setPlot(state, 6, 'glowpumpkin', 3, true);
    setPlot(state, 7, 'moonflower', 2);
    setPlot(state, 8, 'dewmint', 3);
    setPlot(state, 9, 'starberry', 2, true);
    state.message = '好多作物开花了！点一下摘进篮子，再点“全部卖出”。';
    return;
  }
  if (name === 'end') {
    state.started = true;
    state.day = 20;
    state.coins = 324;
    state.earned = 296;
    state.over = true;
    state.won = true;
    state.harvest = { moonflower: 1, dewmint: 0, starberry: 2, glowpumpkin: 0 };
    setPlot(state, 0, 'moonflower', 4);
    setPlot(state, 5, 'starberry', 4);
    state.message = '二十天过去了，你攒下 324 金币，月光菜园大丰收！';
    return;
  }
  // Unknown shot: leave the fresh state alone.
}

export function shotState(name) {
  const state = freshState();
  applyShot(state, name);
  return state;
}
