/**
 * Static art painted once: outside view, room, counter, paper texture.
 */

let outC;
let bgC;
let counterC;
let paperC;
const OUTPAL = {
  sunny: {
    far: '#b9d3a8',
    near: '#9dbf8a',
    line: '#8fb37e',
    haze: '#dcebd2',
    leaf: ['#6f9e58', '#7fab64', '#5d8a4c'],
    pine: ['#4f7f52', '#5a8a5a'],
    shadow: '#3f6438',
    light: '#c6e08f',
    trunk: '#7a5a42',
    bush: ['#76a262', '#86b06c'],
    grass: '#5d8a4c',
    flowers: ['#fff3f0', '#f6dd8f', '#e9a7a2', '#c9b4e0'],
  },
  rainy: {
    far: '#a7b8a4',
    near: '#8aa486',
    line: '#7d957a',
    haze: '#c3ccc8',
    leaf: ['#5a7a54', '#64845d', '#4f6e4b'],
    pine: ['#46644a', '#4e6e52'],
    shadow: '#34493a',
    light: '#93ac8c',
    trunk: '#5f4a3c',
    bush: ['#5f7f58', '#6b8a63'],
    grass: '#4f6e4b',
  },
  winter: {
    far: '#e8eff3',
    near: '#d9e5ec',
    line: '#b4c7cf',
    haze: '#eef3f7',
    leaf: ['#5f7f70', '#6b8a7c', '#55756a'],
    pine: ['#4f7364', '#5a7d6e'],
    shadow: '#3c5a4f',
    light: '#dfeef2',
    trunk: '#6a5446',
    bush: ['#e4ecf1', '#eef3f6'],
    grass: '#b4c7cf',
    snow: true,
  },
  night: {
    far: '#2e4a4a',
    near: '#263f3f',
    line: '#1f3636',
    haze: '#2a3560',
    leaf: ['#22403c', '#28483f', '#1c3633'],
    pine: ['#1d3a35', '#22413b'],
    shadow: '#10221f',
    light: '#5a8a96',
    trunk: '#2e2620',
    bush: ['#1f3633', '#253e3a'],
    grass: '#1c3633',
    night: true,
  },
};
function buildOutside() {
  outC = mk();
  const c = outC.getContext('2d');
  S(11, true);
  const P = OUTPAL[WEATHER];
  // distant hills and a soft treeline
  Pg(
    c,
    [
      [0, 250],
      [200, 205],
      [420, 230],
      [640, 190],
      [860, 225],
      [1080, 200],
      [1280, 235],
      [1280, 480],
      [0, 480],
    ],
    P.far,
    { lw: 1.6, step: 60 },
  );
  for (let x = -10; x < 1290; x += rand(9, 16)) {
    const h = rand(26, 52);
    const b = rand(250, 268);
    c.fillStyle = P.line;
    c.beginPath();
    c.moveTo(x - h * 0.22, b);
    c.lineTo(x, b - h);
    c.lineTo(x + h * 0.22, b);
    c.closePath();
    c.fill();
  }
  if (P.snow) {
    for (let x = -10; x < 1290; x += rand(10, 16)) {
      c.fillStyle = 'rgba(255,255,255,.75)';
      c.beginPath();
      c.moveTo(x, rand(214, 228));
      c.lineTo(x - 4, 236);
      c.lineTo(x + 4, 236);
      c.fill();
    }
  }
  if (P.night) {
    for (let i = 0; i < 9; i++) {
      const x = rand(40, 1240);
      const y = rand(262, 282);
      Rr(c, x - 9, y - 8, 18, 14, 2, '#3a4a5a', { lw: 1.4 });
      Pg(
        c,
        [
          [x - 11, y - 8],
          [x, y - 16],
          [x + 11, y - 8],
        ],
        '#4a3a4a',
        { lw: 1.4, step: 8 },
      );
      Rr(c, x - 3, y - 5, 6, 5, 1, '#f6d77a', { lw: 0.8, shade: false });
    }
  }
  Pg(
    c,
    [
      [0, 300],
      [260, 272],
      [520, 292],
      [760, 262],
      [1000, 288],
      [1280, 268],
      [1280, 480],
      [0, 480],
    ],
    P.near,
    { lw: 1.6, step: 60 },
  );
  // back row of trees, then haze so they sit further away
  for (let x = -20; x < 1300; x += rand(48, 70)) {
    const h = rand(120, 160);
    const b = rand(298, 312);
    if (P.snow) {
      RNG() < 0.5 ? pineTree(c, x, b, h, P, true) : bareTree(c, x, b, h * 0.95, P);
    } else {
      RNG() < 0.45 ? pineTree(c, x, b, h, P, false) : leafyTree(c, x, b, h, P);
    }
  }
  c.fillStyle = P.haze;
  c.globalAlpha = WEATHER === 'rainy' ? 0.42 : P.night ? 0.3 : 0.32;
  c.fillRect(0, 0, 1280, 480);
  c.globalAlpha = 1;
  // front row: bigger trees whose crowns show through the windows
  for (let x = 10; x < 1300; x += rand(80, 115)) {
    const h = rand(190, 250);
    const b = rand(338, 356);
    if (P.snow) {
      RNG() < 0.55 ? pineTree(c, x, b, h, P, true) : bareTree(c, x, b, h * 0.9, P);
    } else {
      RNG() < 0.4 ? pineTree(c, x, b, h, P, false) : leafyTree(c, x, b, h, P);
    }
  }
  if (P.night) {
    c.globalCompositeOperation = 'source-atop';
    const g = c.createLinearGradient(1280, 0, 0, 480);
    g.addColorStop(0, 'rgba(150,190,220,.12)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 1280, 480);
    c.globalCompositeOperation = 'source-over';
  }
  // ground cover
  for (let i = 0; i < 34; i++) {
    S(500 + i, true);
    clump(c, rand(0, 1280), rand(360, 470), rand(12, 24), P, {
      col: pick(P.bush),
      lw: 1.3,
      snow: P.snow,
      lightA: P.snow ? 0.2 : 0.5,
    });
  }
  grassTufts(c, 370, 478, P.snow ? 20 : 90, P.grass);
  if (P.flowers) {
    for (let i = 0; i < 40; i++) {
      const fx = rand(0, 1280);
      const fy = rand(372, 476);
      const fc = pick(P.flowers);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        dotI(c, fx + Math.cos(a) * 2.6, fy + Math.sin(a) * 2.6, 2, 2, fc);
      }
      dotI(c, fx, fy, 1.4, 1.4, '#e0a040');
    }
  }
  if (P.snow) {
    for (let i = 0; i < 26; i++) {
      E(c, rand(0, 1280), rand(370, 476), rand(16, 34), rand(4, 7), '#ffffff', { lw: 1.1, shade: false });
    }
  }
  if (WEATHER === 'rainy') {
    for (let i = 0; i < 14; i++) {
      E(c, rand(0, 1280), rand(380, 476), rand(18, 34), rand(3, 5), 'rgba(170,190,205,.8)', {
        lw: 1.1,
        shade: false,
      });
    }
  }
}
const WINDOWS = [
  { x: 392, y: 62, w: 170, h: 210 },
  { x: 792, y: 80, w: 132, h: 190 },
  { x: 1124, y: 80, w: 130, h: 190 },
];
function archPts(x, y, w, h) {
  const r = w / 2;
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    pts.push([x + r + Math.cos(a) * r, y + r + Math.sin(a) * r]);
  }
  pts.push([x + w, y + h], [x, y + h]);
  return pts;
}
// clean arch path: straight sides, square bottom corners, half-ellipse top (ry keeps the top round when a door is squeezed)
function archPath(c, x, y, w, h, ry = w / 2) {
  c.beginPath();
  c.moveTo(x, y + h);
  c.lineTo(x, y + ry);
  c.ellipse(x + w / 2, y + ry, w / 2, ry, 0, Math.PI, Math.PI * 2);
  c.lineTo(x + w, y + h);
  c.closePath();
}
function buildBg() {
  bgC = mk();
  const c = bgC.getContext('2d');
  S(21, true);
  // plaster wall with soft blotches
  c.fillStyle = PAINT().wall;
  c.fillRect(0, 0, W, FLOOR_Y + 4);
  for (let i = 0; i < 90; i++) {
    c.fillStyle = `rgba(${pick(['200,160,110', '255,245,225', '215,180,140'])},${rand(0.05, 0.12)})`;
    c.beginPath();
    c.ellipse(rand(0, W), rand(0, FLOOR_Y), rand(20, 90), rand(10, 40), rand(0, 3), 0, 7);
    c.fill();
  }
  // wainscot
  Rr(c, -10, 330, W + 20, FLOOR_Y - 326, 4, PAINT().wain, { lw: 2.4, step: 60 });
  for (let x = 10; x < W; x += 34) {
    Ln(
      c,
      [
        [x, 340],
        [x, FLOOR_Y - 6],
      ],
      1.4,
      'rgba(75,51,37,.45)',
      0.6,
    );
  }
  Rr(c, -10, 322, W + 20, 14, 4, PAL.woodL, { lw: 2.2, step: 60 });
  // floor
  c.fillStyle = PAL.floor;
  c.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
  let yy = FLOOR_Y;
  let hh = 18;
  while (yy < H) {
    for (let x = -rand(0, 120); x < W; x += rand(120, 220)) {
      Rr(c, x, yy, rand(120, 220), hh, 3, pick(['#c99a6c', '#c3936a', '#d0a374', '#bf8f64']), {
        lw: 1.5,
        step: 60,
        shade: false,
      });
    }
    yy += hh;
    hh *= 1.12;
  }
  // rug under the seating area
  E(c, 1035, 640, 300, 78, '#d98a6c', { lw: 2.6, n: 30 });
  E(c, 1035, 640, 262, 60, '#f3c99a', { lw: 2, n: 28 });
  E(c, 1035, 640, 226, 46, '#d98a6c', { lw: 1.8, n: 26 });
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    heart(c, 1035 + Math.cos(a) * 244, 640 + Math.sin(a) * 53, 0.8, '#fbf3e2');
  }
  // beams & posts
  Rr(c, -10, -6, W + 20, 40, 4, PAL.beam, { lw: 2.6, step: 60 });
  [
    [-6, 24],
    [780, 24],
    [1262, 24],
  ].forEach(([x, w]) => Rr(c, x, 20, w, FLOOR_Y - 14, 4, PAL.woodD, { lw: 2.4, step: 50 }));
  // windows (frames now, glass cut out below)
  WINDOWS.forEach((w) => {
    Pg(c, archPts(w.x - 12, w.y - 12, w.w + 24, w.h + 24), PAL.woodL, { lw: 2.6, step: 20 });
  });
  // doorway
  Pg(c, archPts(DOOR.x - 66, 250, 132, FLOOR_Y - 250 + 6), PAL.woodD, { lw: 2.6, step: 20 });
  // cut glass & doorway holes so the outside shows through
  c.save();
  c.globalCompositeOperation = 'destination-out';
  WINDOWS.forEach((w) => {
    archPath(c, w.x, w.y, w.w, w.h);
    c.fill();
  });
  archPath(c, DOOR.x - 54, 262, 108, FLOOR_Y - 262 + 4);
  c.fill();
  c.restore();
  c.lineWidth = 2.2;
  c.strokeStyle = INK;
  c.lineJoin = 'round';
  WINDOWS.forEach((w) => {
    archPath(c, w.x, w.y, w.w, w.h);
    c.stroke();
  });
  archPath(c, DOOR.x - 54, 262, 108, FLOOR_Y - 262 + 4);
  c.stroke();
  // muntins & reflections
  WINDOWS.forEach((w) => {
    Ln(
      c,
      [
        [w.x + w.w / 2, w.y],
        [w.x + w.w / 2, w.y + w.h],
      ],
      5,
      PAL.woodL,
      0.5,
    );
    Ln(
      c,
      [
        [w.x, w.y + w.h * 0.58],
        [w.x + w.w, w.y + w.h * 0.58],
      ],
      5,
      PAL.woodL,
      0.5,
    );
    Ln(
      c,
      [
        [w.x + w.w / 2, w.y],
        [w.x + w.w / 2, w.y + w.h],
      ],
      1.6,
      INK,
      0.5,
    );
    Ln(
      c,
      [
        [w.x, w.y + w.h * 0.58],
        [w.x + w.w, w.y + w.h * 0.58],
      ],
      1.6,
      INK,
      0.5,
    );
    Ln(
      c,
      [
        [w.x + 18, w.y + w.h * 0.5],
        [w.x + 40, w.y + w.h * 0.25],
      ],
      4,
      'rgba(255,255,255,.45)',
      1,
    );
    Ln(
      c,
      [
        [w.x + 30, w.y + w.h * 0.52],
        [w.x + 46, w.y + w.h * 0.34],
      ],
      2.5,
      'rgba(255,255,255,.35)',
      1,
    );
    Rr(c, w.x - 18, w.y + w.h + 4, w.w + 36, 14, 4, PAL.woodL, { lw: 2.2 });
    // little pots on sills
    WINDOWS.indexOf(w) >= 0 &&
      [0, 1].forEach((k) => {
        const px = w.x + 20 + k * (w.w - 40);
        const base = w.y + w.h + 4;
        const kind = (WINDOWS.indexOf(w) * 2 + k) % 3;
        pot(c, px, base, 26, 18, ['#d88a6a', '#e9e1d3', '#86bfae'][kind]);
        if (kind === 0) {
          succulent(c, px, base - 24, 13);
        } else if (kind === 1) {
          peperomia(c, px, base - 25, 24);
        } else {
          snakePlant(c, px, base - 24, 34);
        }
      });
  });
  // sign over door
  Rr(c, DOOR.x - 80, 214, 160, 34, 10, PAL.woodL, { lw: 2.4 });
  txt(c, '~ the acorn ~', DOOR.x, 231, 24);
  Ln(
    c,
    [
      [DOOR.x - 60, 214],
      [DOOR.x - 48, 190],
    ],
    1.6,
  );
  Ln(
    c,
    [
      [DOOR.x + 60, 214],
      [DOOR.x + 48, 190],
    ],
    1.6,
  );
  E(c, DOOR.x, 190, 5, 5, PAL.metalD, { lw: 1.4 });
  // chalk menu board
  Rr(c, 600, 70, 170, 196, 10, PAL.woodD, { lw: 2.6 });
  Rr(c, 612, 82, 146, 172, 6, '#46504a', { lw: 2, shade: false });
  txt(c, 'menu', 685, 104, 32, '#fbf3e2');
  let my = 138;
  Object.entries(DRINKS).forEach(([k, d]) => {
    const on = d.day <= G.day;
    txt(
      c,
      on ? d.name.toLowerCase() : '? ? ?',
      622,
      my,
      20,
      on ? '#fbf3e2' : 'rgba(251,243,226,.35)',
      'left',
    );
    txt(c, on ? money(d.price) : 'soon', 748, my, 18, on ? '#f6dd8f' : 'rgba(246,221,143,.35)', 'right');
    my += 24;
  });
  for (let i = 0; i < 5; i++) {
    E(c, 630 + i * 30, 244, 5, 5, pick(['#e9a7a2', '#a9c49a', '#f6dd8f']), { lw: 1, shade: false });
  }
  // shelves behind the counter
  Rr(c, 36, 182, 300, 12, 4, PAL.woodD, { lw: 2.2 });
  Rr(c, 36, 96, 190, 12, 4, PAL.woodD, { lw: 2.2 });
  [
    [60, '#e9a7a2'],
    [104, '#f6dd8f'],
    [148, '#a9c49a'],
  ].forEach(([x, col]) => {
    Pg(
      c,
      [
        [x - 15, 182],
        [x - 15, 146],
        [x - 9, 138],
        [x + 9, 138],
        [x + 15, 146],
        [x + 15, 182],
      ],
      'rgba(240,245,240,.7)',
      { lw: 2, step: 12 },
    );
    Rr(c, x - 12, 150, 24, 30, 4, col, { lw: 1.4, shade: false });
    Rr(c, x - 11, 130, 22, 10, 3, PAL.woodL, { lw: 1.8 });
  });
  [
    [200, '#c99a6c'],
    [240, '#a9c49a'],
  ].forEach(([x, col]) => {
    Rr(c, x - 18, 138, 36, 44, 8, col, { lw: 2.2 });
    txt(c, 'beans', x, 162, 13);
  });
  pot(c, 303, 182, 28, 20, '#d88a6a');
  snakePlant(c, 303, 156, 46);
  Rr(c, 52, 60, 26, 36, 3, '#a98bb5', { lw: 2 });
  Rr(c, 80, 66, 22, 30, 3, '#86bfae', { lw: 2 });
  Rr(c, 104, 56, 24, 40, 3, '#e9a7a2', { lw: 2 });
  pot(c, 175, 96, 30, 20, '#e9e1d3');
  vine(
    c,
    [
      [163, 72],
      [150, 86],
      [144, 104],
      [146, 126],
      [140, 142],
    ],
    { size: 7 },
  );
  vine(
    c,
    [
      [187, 72],
      [198, 90],
      [204, 110],
      [200, 128],
    ],
    { size: 7 },
  );
  for (let k = 0; k < 6; k++) {
    leaf(c, 175 + (k - 2.5) * 5, 72, 11, 7, -Math.PI / 2 + (k - 2.5) * 0.45, pick(['#6f9a5a', '#7fa766']), {
      kind: 'heart',
      lw: 1.1,
      vari: k % 2 === 0,
    });
  }
  // hanging plants from the beam
  [
    [350, 120],
    [1095, 92],
    [760, 110],
  ].forEach(([x, len]) => {
    Ln(
      c,
      [
        [x, 34],
        [x, len],
      ],
      1.6,
    );
    Ln(
      c,
      [
        [x - 10, len],
        [x, 34],
      ],
      1.2,
    );
    Ln(
      c,
      [
        [x + 10, len],
        [x, 34],
      ],
      1.2,
    );
    for (let k = 0; k < 5; k++) {
      const vx = x - 14 + k * 7;
      vine(c, droop(vx, len + 18, rand(34, 78), rand(-12, 12)), { size: 7, step: 8 });
    }
    Pg(
      c,
      [
        [x - 18, len],
        [x + 18, len],
        [x + 12, len + 24],
        [x - 12, len + 24],
      ],
      '#fbf3e2',
      { lw: 2, step: 12 },
    );
    for (let k = 0; k < 7; k++) {
      leaf(
        c,
        x + (k - 3) * 5,
        len + 2,
        11,
        7,
        -Math.PI / 2 + (k - 3) * 0.42,
        pick(['#6f9a5a', '#7fa766', '#5f8a4f']),
        { kind: 'heart', lw: 1.1, vari: k % 3 === 0 },
      );
    }
  });
  // framed leaf print & clock
  Rr(c, 880, 300, 0, 0, 1, null, { lw: 0 });
  Rr(c, 1180, 290, 0, 0, 0, null, { lw: 0 });
  // string lights (bulbs glow added live)
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const x = i * 32;
    pts.push([x, 44 + Math.abs(Math.sin((i / 40) * Math.PI * 5)) * 22]);
  }
  Ln(c, pts, 1.4, INK, 0.3);
  LIGHTS.length = 0;
  pts.forEach((p, i) => {
    if (i % 2 === 0) {
      LIGHTS.push({ x: p[0], y: p[1] + 8, col: pick(['#f6dd8f', '#f5c9a0', '#fbf3e2', '#e9a7a2']) });
    }
  });
}
const LIGHTS = [];
function buildCounter() {
  counterC = mk();
  const c = counterC.getContext('2d');
  S(31, true);
  c.fillStyle = 'rgba(75,51,37,.18)';
  c.beginPath();
  c.ellipse(400, 664, 420, 16, 0, 0, 7);
  c.fill();
  Rr(c, 18, 452, 770, 210, 8, PAL.wood, { lw: 2.6, step: 50 });
  for (let x = 40; x < 780; x += 26) {
    Ln(
      c,
      [
        [x, 470],
        [x, 656],
      ],
      1.4,
      'rgba(75,51,37,.4)',
      0.8,
    );
  }
  [
    [40, 480, 220, 150],
    [290, 480, 220, 150],
    [540, 480, 220, 150],
  ].forEach(([x, y, w, h]) => {
    Rr(c, x, y, w, h, 8, PAL.woodL, { lw: 2, step: 40 });
    Rr(c, x + 10, y + 10, w - 20, h - 20, 6, PAINT().wain, { lw: 1.6, step: 40 });
  });
  // chalk sign hanging on the counter
  Rr(c, 330, 510, 140, 70, 8, '#46504a', { lw: 2.2 });
  txt(c, 'today:', 400, 530, 20, '#fbf3e2');
  {
    const v = VIBE || 'cozy vibes';
    let fs = 24;
    c.font = `${fs}px ${FONT}`;
    while (fs > 12 && c.measureText(v).width > 124) {
      fs--;
      c.font = `${fs}px ${FONT}`;
    }
    txt(c, v, 400, 556, fs, '#f6dd8f');
  }
  Ln(
    c,
    [
      [340, 510],
      [352, 494],
    ],
    1.4,
  );
  Ln(
    c,
    [
      [460, 510],
      [448, 494],
    ],
    1.4,
  );
  // potted plants at the counter base
  monstera(c, 60, 620, 1.25, PAINT().wain);
  pot(c, 60, 652, 46, 32, '#d88a6a');
  fern(c, 760, 620, 1.05);
  pot(c, 760, 652, 46, 32, '#86bfae');
  // counter top slab
  Rr(c, 8, TOP - 10, 790, 22, 6, PAL.woodL, { lw: 2.6, step: 50 });
  Ln(
    c,
    [
      [16, TOP + 3],
      [790, TOP + 3],
    ],
    1.2,
    'rgba(75,51,37,.35)',
    0.5,
  );
}
function buildPaper() {
  paperC = mk();
  const c = paperC.getContext('2d');
  c.fillStyle = 'rgba(0,0,0,0)';
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 14000; i++) {
    c.fillStyle = `rgba(${pick(['90,60,30', '255,250,235'])},${rand(0.03, 0.09)})`;
    c.fillRect(rand(0, W), rand(0, H), rand(1, 2.2), rand(1, 2.2));
  }
  for (let i = 0; i < 220; i++) {
    c.strokeStyle = `rgba(110,80,50,${rand(0.03, 0.07)})`;
    c.lineWidth = rand(0.5, 1);
    c.beginPath();
    const x = rand(0, W);
    const y = rand(0, H);
    c.moveTo(x, y);
    c.quadraticCurveTo(x + rand(-20, 20), y + rand(-20, 20), x + rand(-40, 40), y + rand(-40, 40));
    c.stroke();
  }
  const g = c.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(60,35,20,0)');
  g.addColorStop(1, 'rgba(60,35,20,.35)');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
}
function drawMenu() {
  buildBg();
}
