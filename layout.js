/**
 * World positions of the counter, door, tables and seats.
 */

const FLOOR_Y = 470;
const TOP = 446; // back-wall floor line, counter top surface
const DOOR = { x: 1027, y: 472 };
const WORK = { x: 245, y: TOP };
const PF_HOME = { x: 245, y: 404 };
const PF_GR = { x: 95, y: 418 };
const GR_SPOUT = { x: 95, y: 398 };
const PITCHER_REST = { x: 352, y: TOP };
const PITCHER_WAND = { x: 343, y: TOP - 2 };
const CUPS = { x: 420, y: TOP };
const GLASSES = { x: 478, y: TOP };
const ICE = { x: 545, y: TOP };
const JAR = { x: 615, y: TOP };
const REG = { x: 700, y: TOP };
const SLIDE_END = { x: 772, y: TOP };
const SHOT_BTN = { x: 210, y: 356 };
const TABLE_DEFS = [
  { x: 890, y: 548 },
  { x: 1170, y: 548 },
  { x: 1030, y: 676 },
  { x: 850, y: 690 },
  { x: 1212, y: 690 },
];
const tables = TABLE_DEFS.map((d, i) => ({ ...d, i, active: false, pop: 1 }));
const seats = tables.map((t) => ({
  table: t,
  x: t.x,
  y: t.y - 6,
  cupPos: { x: t.x + 30, y: t.y - 3 },
  customer: null,
}));
function setActiveTables(n, anim) {
  tables.forEach((t, i) => {
    const on = i < n;
    if (on && !t.active && anim) {
      t.pop = 0.01;
      animate(0.6, (e) => (t.pop = Math.max(0.01, e)), Ease.back);
    } else if (on) {
      t.pop = 1;
    }
    t.active = on;
  });
}
