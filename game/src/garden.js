// Moonlight Garden — garden rules: planting, watering, growth, harvest, days.
// Pure logic: no DOM or canvas here, so the rules can be tested on their own.

import {
  CROPS, CROP_ORDER, DAYS_PER_SEASON, GOAL_COINS, CAN_CAPACITY,
  TOTAL_DAYS, seasonOfDay,
} from './state.js';

export function plotAt(state, row, col) {
  return state.plots[row * 4 + col];
}

export function selectSeed(state, cropId) {
  if (!CROPS[cropId]) return false;
  state.tool = cropId;
  state.message = `手里拿着${CROPS[cropId].name}种子，点一块空地种下。`;
  return true;
}

export function selectCan(state) {
  state.tool = 'can';
  state.message = '手里拿着浇水壶，点一株作物浇水。';
  return true;
}

export function refillCan(state) {
  if (state.water >= CAN_CAPACITY) {
    state.message = '水壶已经是满的。';
    return false;
  }
  state.water = CAN_CAPACITY;
  state.message = '在月光池边把水壶装满了。';
  return true;
}

export function plantSeed(state, index) {
  const plot = state.plots[index];
  if (!plot || plot.crop) return false;
  const cropId = state.tool;
  if (!CROPS[cropId]) return false;
  if (state.seeds[cropId] <= 0) {
    state.message = `${CROPS[cropId].name}种子不够了，先去买一些。`;
    return false;
  }
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.stage = 1;
  plot.growth = 0;
  plot.watered = false;
  plot.dryDays = 0;
  state.message = `种下了${CROPS[cropId].name}，记得浇水，它才会长大。`;
  return true;
}

export function waterPlot(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.crop) return false;
  if (plot.stage >= 4) return false;
  if (plot.watered) {
    state.message = '这块地已经浇过水了，等明天再说。';
    return false;
  }
  if (state.water <= 0) {
    state.message = '水壶空了，去月光池边装满（按 R 或点水池）。';
    return false;
  }
  state.water -= 1;
  plot.watered = true;
  plot.dryDays = 0;
  state.message = `${CROPS[plot.crop].name}喝饱了水，今晚会长大。`;
  return true;
}

export function harvestPlot(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.crop || plot.stage < 4) return false;
  state.harvest[plot.crop] += 1;
  state.message = `摘下了一朵${CROPS[plot.crop].name}，放进收获篮。`;
  plot.crop = null;
  plot.stage = 0;
  plot.growth = 0;
  plot.watered = false;
  plot.dryDays = 0;
  return true;
}

export function buySeeds(state, cropId, count) {
  const crop = CROPS[cropId];
  if (!crop) return false;
  const cost = crop.seedCost * count;
  if (state.coins < cost) {
    state.message = `金币不够，买 ${count} 包${crop.name}种子要 ${cost} 金币。`;
    return false;
  }
  state.coins -= cost;
  state.seeds[cropId] += count;
  state.message = `买了 ${count} 包${crop.name}种子。`;
  return true;
}

export function sellHarvest(state, cropId) {
  const crop = CROPS[cropId];
  if (!crop || state.harvest[cropId] <= 0) return false;
  const season = seasonOfDay(state.day);
  const price = crop.sellPrice * (crop.season === season.id ? 2 : 1);
  const total = price * state.harvest[cropId];
  state.coins += total;
  state.earned += total;
  state.message = crop.season === season.id
    ? `正是${crop.name}的季节！卖了 ${state.harvest[cropId]} 个，得 ${total} 金币（双倍价）。`
    : `卖了 ${state.harvest[cropId]} 个${crop.name}，得 ${total} 金币。`;
  state.harvest[cropId] = 0;
  return true;
}

export function sellAllHarvest(state) {
  let total = 0;
  const season = seasonOfDay(state.day);
  for (const id of CROP_ORDER) {
    const n = state.harvest[id];
    if (n <= 0) continue;
    const crop = CROPS[id];
    total += n * crop.sellPrice * (crop.season === season.id ? 2 : 1);
    state.harvest[id] = 0;
  }
  if (total <= 0) {
    state.message = '收获篮是空的，先摘些成熟的作物。';
    return false;
  }
  state.coins += total;
  state.earned += total;
  state.message = `卖掉了全部收获，得 ${total} 金币。`;
  return true;
}

function maybeSpawnMoth(state) {
  if (state.moth) return;
  if (Math.random() > 0.3) return;
  const grown = state.plots
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => p.crop && p.stage >= 2);
  if (grown.length === 0) return;
  const pick = grown[Math.floor(Math.random() * grown.length)];
  state.moth = { plot: pick.i, ttl: 1 };
  state.message = '一只月蛾落在作物上！快点它把它赶走，不然天亮它就吃了。';
}

export function shooMoth(state, index) {
  if (!state.moth || state.moth.plot !== index) return false;
  state.moth = null;
  state.message = '月蛾被赶跑了，作物保住了。';
  return true;
}

export function endDay(state) {
  if (state.over) return false;
  const log = [];
  // The moth eats its crop if it was not shooed.
  if (state.moth) {
    const plot = state.plots[state.moth.plot];
    if (plot.crop) {
      log.push(`月蛾吃掉了${CROPS[plot.crop].name}。`);
      plot.crop = null;
      plot.stage = 0;
      plot.growth = 0;
      plot.watered = false;
    }
    state.moth = null;
  }
  // Watered crops grow: one watered day adds one growth point, and the
  // visible stage follows the crop's own schedule (1 to 4 days to bloom).
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    if (plot.watered) {
      const crop = CROPS[plot.crop];
      const wasMature = plot.stage >= 4;
      plot.growth += 1;
      plot.stage = plot.growth >= crop.growDays
        ? 4
        : 1 + Math.floor((plot.growth / crop.growDays) * 3);
      plot.watered = false;
      if (plot.stage === 4 && !wasMature) log.push(`${crop.name}开花了，可以收获！`);
    } else {
      plot.dryDays += 1;
    }
  }
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    state.over = true;
    state.won = state.coins >= GOAL_COINS;
    state.message = state.won
      ? `二十天过去了，你攒下 ${state.coins} 金币，月光菜园大丰收！`
      : `二十天过去了，只攒下 ${state.coins} 金币，离 ${GOAL_COINS} 的目标还差一点。`;
    return true;
  }
  const season = seasonOfDay(state.day);
  if (state.day % DAYS_PER_SEASON === 1) {
    log.push(`季节变了，现在是${season.name}季，${CROPS[Object.keys(CROPS).find((k) => CROPS[k].season === season.id)].name}卖双倍价。`);
  }
  maybeSpawnMoth(state);
  state.message = log.length > 0 ? log.join(' ') : `第 ${state.day} 天，月亮又升起来了。`;
  return true;
}

export function harvestValue(state) {
  const season = seasonOfDay(Math.min(state.day, TOTAL_DAYS));
  let value = 0;
  for (const id of CROP_ORDER) {
    value += state.harvest[id] * CROPS[id].sellPrice * (CROPS[id].season === season.id ? 2 : 1);
  }
  return value;
}

export function score(state) {
  return state.coins + harvestValue(state);
}
