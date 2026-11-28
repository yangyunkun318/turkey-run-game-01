// Gobble Dash — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 640 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** Pixels that make one metre of distance. */
export const PX_PER_METRE = 40;

/** The forest gate: reaching it means the turkey escaped. */
export const ESCAPE_DISTANCE = 1500;

export const TURKEY = {
  width: 64,
  height: 56,
  duckHeight: 34,
  baseX: 240,
  minX: 60,
  maxX: 560,
  moveSpeed: 420,
  jumpSpeed: 1000,
  gravity: 2200,
  fastFall: 1500,
  invulnerable: 1.5,
};

export const LIVES = 3;

export const WORLD = {
  speed: 330,
  speedPerLevel: 18,
  maxSpeed: 620,
  /** Metres per level; speed and spawn rate grow with the level. */
  metresPerLevel: 300,
  maxLevel: 12,
};

export const SPAWN = {
  interval: 1.4,
  intervalPerLevel: 0.07,
  minInterval: 0.75,
  jitter: 0.45,
  knifeChance: 0.22,
  pumpkinChance: 0.1,
};

/** Ground obstacles: jump over them. The oven's fire reaches above its box. */
export const OBSTACLE = {
  fence: { width: 28, height: 70 },
  hay: { width: 64, height: 96 },
  oven: { width: 64, height: 72, fire: 18 },
  /** A low branch: it clips a standing turkey, a ducking one slides under. */
  branch: { width: 90, height: 18, top: 52 },
  knife: { width: 26, height: 70, gravity: 1400, stickSeconds: 1.5 },
  corn: { size: 30, points: 10 },
  pumpkin: { size: 44, points: 25 },
};

export const STAGES = [
  { name: 'Farmyard', skyTop: '#7ec8f7', skyBottom: '#fdf3d0', sun: '#ffd94d' },
  { name: 'Cornfield', skyTop: '#f7b733', skyBottom: '#ffe9a8', sun: '#ff9a3d' },
  { name: 'Kitchen Road', skyTop: '#5b4a8a', skyBottom: '#ff9a6b', sun: '#ff6b4a' },
];

export const PALETTE = {
  backdrop: '#1c2433',
  ground: '#7a5230',
  grass: '#5da24a',
  dirt: '#8a5f38',
  barn: '#a03d2d',
  barnRoof: '#7c2d20',
  silo: '#b8c4cc',
  fence: '#c9a06a',
  tree: '#2f6b2f',
  treeDark: '#245224',
  turkeyBody: '#8a5230',
  turkeyDark: '#6b3d22',
  tail: ['#a0522d', '#d2691e', '#e8a33c'],
  head: '#e8eef7',
  beak: '#f2a93b',
  wattle: '#e5534b',
  farmerShirt: '#c0392b',
  farmerOveralls: '#2e5fa3',
  farmerHat: '#e8c96a',
  farmerSkin: '#e8b98a',
  ovenBrick: '#9c4a2f',
  ovenDark: '#6e2f1d',
  fire: ['#ffd94d', '#ff9a3d', '#ff5b2e'],
  knifeBlade: '#d7dde6',
  knifeHandle: '#5b3a1e',
  corn: '#f2c94c',
  cornHusk: '#5da24a',
  pumpkin: '#e67e22',
  pumpkinDark: '#b85c14',
  panel: '#252b38',
  panelEdge: '#3a4356',
  text: '#eef1f5',
  muted: '#aab2c0',
  gold: '#f2c94c',
  danger: '#ff6b5e',
  good: '#7ddb7d',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-dash.best';
