/**
 * Canvas setup, color palette and hand-drawn ink drawing helpers.
 */

const W = 1280;
const H = 720;
const cv = $('c');
const ctx = cv.getContext('2d');
let SC = 1;
let OX = 0;
let OY = 0;
let DPR = 1;
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(innerWidth * DPR);
  cv.height = Math.round(innerHeight * DPR);
  SC = Math.min(innerWidth / W, innerHeight / H);
  OX = (innerWidth - W * SC) / 2;
  OY = (innerHeight - H * SC) / 2;
}
const toScreen = (x, y) => ({ x: OX + x * SC, y: OY + y * SC });
const toWorld = (sx, sy) => ({ x: (sx - OX) / SC, y: (sy - OY) / SC });

let RNG = Math.random;
let BOIL = 0;
function mulberry(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function S(n, still = false) {
  RNG = mulberry(n * 7919 + (still ? 0 : BOIL * 104729) + 1);
} // seed: shapes "boil" a little like hand-drawn animation
const jit = (a) => (RNG() - 0.5) * 2 * a;
const INK = '#4b3325';
const FONT = '"Patrick Hand","Comic Sans MS","Chalkboard SE","Segoe Print",cursive';
const PAL = {
  cream: '#fbf3e2',
  paper: '#f3e4c6',
  wall: '#f1dfbd',
  sage: '#a9c49a',
  sageD: '#88a57a',
  moss: '#6f8f5a',
  beam: '#8a5a3c',
  wood: '#b9845a',
  woodD: '#94643f',
  woodL: '#d9aa78',
  floor: '#c99a6c',
  rose: '#e9a7a2',
  peach: '#f5c9a0',
  butter: '#f6dd8f',
  sky: '#bcdcec',
  plum: '#a98bb5',
  teal: '#86bfae',
  red: '#d8705c',
  metal: '#cfcac0',
  metalD: '#a39d92',
  choc: '#6b4430',
  skin: '#f3c9a7',
};

function smooth(c, pts, closed) {
  const n = pts.length;
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  const L = closed ? n : n - 1;
  for (let i = 0; i < L; i++) {
    const p0 = closed ? pts[(i - 1 + n) % n] : pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = closed ? pts[(i + 2) % n] : pts[Math.min(n - 1, i + 2)];
    c.bezierCurveTo(
      p1[0] + (p2[0] - p0[0]) / 6,
      p1[1] + (p2[1] - p0[1]) / 6,
      p2[0] - (p3[0] - p1[0]) / 6,
      p2[1] - (p3[1] - p1[1]) / 6,
      p2[0],
      p2[1],
    );
  }
  if (closed) {
    c.closePath();
  }
}
function bbox(p) {
  let x0 = 1e9;
  let y0 = 1e9;
  let x1 = -1e9;
  let y1 = -1e9;
  for (const q of p) {
    if (q[0] < x0) {
      x0 = q[0];
    }
    if (q[1] < y0) {
      y0 = q[1];
    }
    if (q[0] > x1) {
      x1 = q[0];
    }
    if (q[1] > y1) {
      y1 = q[1];
    }
  }
  return { x0, y0, x1, y1 };
}
// fill with a soft watercolor wash (light top-left, warm shadow bottom), then a wobbly ink outline
function shape(c, pts, fill, o = {}) {
  smooth(c, pts, true);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
    if (o.shade !== false) {
      const b = bbox(pts);
      c.save();
      c.clip();
      const g = c.createLinearGradient(b.x0, b.y0, b.x0 + (b.x1 - b.x0) * 0.35, b.y1);
      g.addColorStop(0, 'rgba(255,250,232,.38)');
      g.addColorStop(0.45, 'rgba(255,255,255,0)');
      g.addColorStop(1, 'rgba(110,60,30,.2)');
      c.fillStyle = g;
      c.fillRect(b.x0 - 3, b.y0 - 3, b.x1 - b.x0 + 6, b.y1 - b.y0 + 6);
      c.restore();
      smooth(c, pts, true);
    }
  }
  const lw = o.lw ?? 2.3;
  if (lw > 0) {
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.strokeStyle = o.ink || INK;
    c.lineWidth = lw;
    c.stroke();
  }
}
function ellPts(x, y, rx, ry, j, n, rot = 0) {
  const p = [];
  const ph = RNG() * 6;
  const cr = Math.cos(rot);
  const sr = Math.sin(rot);
  for (let i = 0; i < n; i++) {
    const a = ph + (i / n) * Math.PI * 2;
    const px = Math.cos(a) * rx;
    const py = Math.sin(a) * ry;
    p.push([x + px * cr - py * sr + jit(j), y + px * sr + py * cr + jit(j)]);
  }
  return p;
}
function E(c, x, y, rx, ry, fill, o = {}) {
  const n = o.n || clamp(Math.round((rx + ry) / 4), 8, 26);
  shape(c, ellPts(x, y, rx, ry, o.j ?? 0.35 + Math.min(rx, ry) * 0.03, n, o.rot || 0), fill, o);
}
function polyPts(list, j, step = 30, closed = true) {
  const p = [];
  const n = list.length;
  const L = closed ? n : n - 1;
  for (let i = 0; i < L; i++) {
    const a = list[i];
    const b = list[(i + 1) % n];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const k = Math.max(1, Math.round(d / step));
    for (let s = 0; s < k; s++) {
      const t = s / k;
      p.push([a[0] + (b[0] - a[0]) * t + jit(j), a[1] + (b[1] - a[1]) * t + jit(j)]);
    }
  }
  if (!closed) {
    const e = list[n - 1];
    p.push([e[0] + jit(j), e[1] + jit(j)]);
  }
  return p;
}
function Pg(c, list, fill, o = {}) {
  shape(c, polyPts(list, o.j ?? 0.8, o.step || 30), fill, o);
}
function Rr(c, x, y, w, h, rad, fill, o = {}) {
  const r = Math.min(rad, w / 2, h / 2);
  Pg(
    c,
    [
      [x + r, y],
      [x + w - r, y],
      [x + w, y + r],
      [x + w, y + h - r],
      [x + w - r, y + h],
      [x + r, y + h],
      [x, y + h - r],
      [x, y + r],
    ],
    fill,
    o,
  );
}
function Ln(c, list, lw = 2.3, col = INK, j = 0.7) {
  const p = polyPts(list, j, 24, false);
  if (p.length < 2) {
    return;
  }
  smooth(c, p, false);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.strokeStyle = col;
  c.lineWidth = lw;
  c.stroke();
}
// outlined thick stroke (limbs, handles, streams)
function Limb(c, list, w, col, ink = INK) {
  Ln(c, list, w + 4.5, ink, 0.4);
  Ln(c, list, w, col, 0.2);
}
function arcLn(c, x, y, r, a0, a1, lw = 2.3, col = INK, ry) {
  const pts = [];
  const n = 8;
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push([x + Math.cos(a) * r, y + Math.sin(a) * (ry ?? r)]);
  }
  Ln(c, pts, lw, col, 0.3);
}
function dotI(c, x, y, rx, ry, col = INK) {
  c.fillStyle = col;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
}
function txt(c, s, x, y, size, col = INK, align = 'center') {
  c.font = `${size}px ${FONT}`;
  c.fillStyle = col;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(s, x, y);
}
function heart(c, x, y, s, col) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.beginPath();
  c.moveTo(0, 4);
  c.bezierCurveTo(-9, -3, -6, -11, 0, -6);
  c.bezierCurveTo(6, -11, 9, -3, 0, 4);
  c.closePath();
  c.fillStyle = col;
  c.fill();
  c.lineWidth = 1.6 / s;
  c.strokeStyle = INK;
  c.stroke();
  c.restore();
}
function star(c, x, y, r, col, rot = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rr = i % 2 ? r * 0.4 : r;
    c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  c.closePath();
  c.fillStyle = col;
  c.fill();
  c.lineWidth = 1.4;
  c.strokeStyle = INK;
  c.stroke();
  c.restore();
}
const mk = (w = W, h = H) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
