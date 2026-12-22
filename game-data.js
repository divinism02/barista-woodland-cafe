/**
 * Drinks, upgrades, paints, difficulty and the shared game state.
 */

const DRINKS = {
  espresso: {
    name: 'Espresso',
    price: 3.0,
    day: 1,
    steps: ['hot', 'grind', 'shot', 'serve'],
    sig: { cup: 'hot', shot: true, milk: null, ice: false, water: false },
  },
  latte: {
    name: 'Latte',
    price: 4.5,
    day: 1,
    steps: ['hot', 'grind', 'shot', 'steam', 'pour', 'serve'],
    sig: { cup: 'hot', shot: true, milk: 'steamed', ice: false, water: false },
  },
  iced: {
    name: 'Iced Coffee',
    price: 4.0,
    day: 1,
    steps: ['iced', 'ice', 'grind', 'shot', 'serve'],
    sig: { cup: 'iced', shot: true, milk: null, ice: true, water: false },
  },
  cappuccino: {
    name: 'Cappuccino',
    price: 4.75,
    day: 2,
    steps: ['hot', 'grind', 'shot', 'foam', 'pour', 'serve'],
    sig: { cup: 'hot', shot: true, milk: 'foam', ice: false, water: false },
  },
  americano: {
    name: 'Americano',
    price: 3.5,
    day: 3,
    steps: ['hot', 'grind', 'shot', 'water', 'serve'],
    sig: { cup: 'hot', shot: true, milk: null, ice: false, water: true },
  },
};
const STEP_TEXT = {
  hot: 'Grab a hot cup',
  iced: 'Grab an iced glass',
  grind: 'Grind the beans',
  shot: 'Pull an espresso shot',
  steam: 'Steam the milk',
  foam: 'Froth milk foam',
  pour: 'Pour the milk',
  ice: 'Add ice',
  water: 'Add hot water',
  serve: 'Serve the drink',
  trash: 'Trash this cup',
};
const UPGRADES = [
  {
    id: 'brew',
    icon: ICON.brew,
    name: 'Turbo Boiler',
    desc: 'Faster grinding, brewing & steaming',
    costs: [40, 85, 150],
  },
  {
    id: 'tables',
    icon: ICON.tables,
    name: 'Extra Table',
    desc: '+1 table: more guests & tips',
    costs: [60, 110, 180],
  },
  {
    id: 'music',
    icon: ICON.music,
    name: 'Cozy Playlist',
    desc: 'Customers wait 15% longer',
    costs: [45, 90, 150],
  },
  { id: 'jar', icon: ICON.jar, name: 'Fancy Tip Jar', desc: '+25% tips per drink', costs: [30, 65, 110] },
];
const PAINTS = [
  { id: 'sage', name: 'Sage', wall: '#f1dfbd', wain: '#a9c49a', cost: 0 },
  { id: 'rose', name: 'Rose', wall: '#f6e2d8', wain: '#e3aaa2', cost: 20 },
  { id: 'sky', name: 'Sky', wall: '#eee9dc', wain: '#9fc0dc', cost: 20 },
  { id: 'lavender', name: 'Lavender', wall: '#f0e4ee', wain: '#b9a3c9', cost: 25 },
  { id: 'honey', name: 'Honey', wall: '#f5e5bd', wain: '#e2b96c', cost: 25 },
];
const PAINT = () => PAINTS.find((p) => p.id === G.paint) || PAINTS[0];
const ZONES = { shot: [56, 78], steam: [46, 68], foam: [72, 92], pour: [68, 88] };

const G = {
  mode: 'start',
  day: 1,
  score: 0,
  coins: 0,
  rep: 5,
  combo: 0,
  bestCombo: 0,
  shiftLen: 100,
  shiftTime: 100,
  lastCall: false,
  spawnTimer: 2,
  endTimer: 0,
  clock: 0,
  customers: [],
  selected: null,
  busy: false,
  upg: { brew: 0, tables: 0, music: 0, jar: 0 },
  stats: null,
  newActions: new Set(),
  camT: 0,
  overTimer: 0,
  paint: 'sage',
  paintsOwned: new Set(['sage']),
};
const st = {
  cup: null,
  cupObj: null,
  ground: false,
  shot: false,
  ice: false,
  water: false,
  milk: null,
  pitcher: null,
  q: [],
};
function resetDrink() {
  Object.assign(st, {
    cup: null,
    cupObj: null,
    ground: false,
    shot: false,
    ice: false,
    water: false,
    milk: null,
    q: [],
  });
}

const speedMul = () => 1 / (1 + 0.3 * G.upg.brew);
function patienceFor() {
  return Math.max(30, 64 - (G.day - 1) * 6) * (1 + 0.15 * G.upg.music);
}
function spawnInterval() {
  const n = seats.filter((s) => s.table.active).length;
  return Math.max(3.8, 12.5 - (G.day - 1) * 1.3 - (n - 4) * 0.5) * rand(0.75, 1.25);
}
function unlockedDrinks() {
  return Object.keys(DRINKS).filter((k) => DRINKS[k].day <= G.day);
}
