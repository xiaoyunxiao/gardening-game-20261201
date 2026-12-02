// Moonlight Garden — game data and state.
// A night garden: plant moonlit crops, water them, harvest and sell for coins.
// Four crops, four seasons, twenty days. Reach 300 coins by the last day to win.

export const CROPS = {
  moonflower: {
    id: 'moonflower',
    name: '月光花',
    latin: 'Moonflower',
    seedCost: 5,
    sellPrice: 12,
    growDays: 2,
    season: 'spring',
    sproutColor: '#9fe8b0',
    bloomColor: '#eef6ff',
    glow: '#bcd8ff',
  },
  dewmint: {
    id: 'dewmint',
    name: '露薄荷',
    latin: 'Dewmint',
    seedCost: 3,
    sellPrice: 7,
    growDays: 1,
    season: 'summer',
    sproutColor: '#7ed491',
    bloomColor: '#4fc06a',
    glow: '#8ff0a8',
  },
  starberry: {
    id: 'starberry',
    name: '星莓',
    latin: 'Starberry',
    seedCost: 10,
    sellPrice: 26,
    growDays: 3,
    season: 'autumn',
    sproutColor: '#8fd07a',
    bloomColor: '#ff7d9c',
    glow: '#ffb3c6',
  },
  glowpumpkin: {
    id: 'glowpumpkin',
    name: '夜光南瓜',
    latin: 'Glowpumpkin',
    seedCost: 18,
    sellPrice: 50,
    growDays: 4,
    season: 'winter',
    sproutColor: '#a8d97e',
    bloomColor: '#ff9e2c',
    glow: '#ffc46b',
  },
};

export const CROP_ORDER = ['moonflower', 'dewmint', 'starberry', 'glowpumpkin'];

// Stage 0 = empty soil, 1 = seed, 2 = sprout, 3 = bud, 4 = bloom (ready to pick).
export const STAGE_NAMES = ['', '种子', '嫩芽', '花苞', '可收获'];

export const SEASONS = [
  { id: 'spring', name: '春', color: '#8fd694' },
  { id: 'summer', name: '夏', color: '#ffd166' },
  { id: 'autumn', name: '秋', color: '#ff9e6b' },
  { id: 'winter', name: '冬', color: '#a8d8ff' },
];

export const DAYS_PER_SEASON = 5;
export const TOTAL_DAYS = SEASONS.length * DAYS_PER_SEASON; // 20
export const GOAL_COINS = 300;
export const CAN_CAPACITY = 6;
export const START_COINS = 40;
export const GRID_COLS = 4;
export const GRID_ROWS = 3;

export function seasonOfDay(day) {
  const index = Math.min(Math.floor((day - 1) / DAYS_PER_SEASON), SEASONS.length - 1);
  return SEASONS[index];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function seasonBonus(crop, seasonId) {
  return crop.season === seasonId ? 2 : 1;
}

export function sellValue(crop, seasonId) {
  return crop.sellPrice * seasonBonus(crop, seasonId);
}

export function freshState() {
  const plots = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i += 1) {
    plots.push({ crop: null, stage: 0, growth: 0, watered: false, dryDays: 0 });
  }
  return {
    day: 1,
    coins: START_COINS,
    earned: 0,
    seeds: { moonflower: 3, dewmint: 3, starberry: 1, glowpumpkin: 0 },
    harvest: { moonflower: 0, dewmint: 0, starberry: 0, glowpumpkin: 0 },
    water: CAN_CAPACITY,
    tool: 'can', // 'can' or a crop id (the seed in hand)
    plots,
    moth: null, // { plot, x, y, ttl } when a moon moth is eating a crop
    message: '夜幕降临，点击种子，再点一块空地种下它。',
    over: false,
    won: false,
    started: false,
    muted: false,
    dayLog: [],
  };
}
