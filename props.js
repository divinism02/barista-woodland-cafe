/**
 * Counter props and cups: grinder, machine, pitcher, jar, register.
 */

const pf = { x: PF_HOME.x, y: PF_HOME.y, grounds: 0 };
const pitcher = { x: PITCHER_REST.x, y: PITCHER_REST.y, rot: 0, foam: 0, steam: 0 };
const machine = { shake: 0, led: 0, gauge: 0.15 };
const grinder = { shake: 0 };
const drawerO = { o: 0 };
let jarCoins = 0;
function setCoinPile(v) {
  jarCoins = v;
}
let regDisplay = 0;
const streams = []; // {x,y0,y1,col,w}
const flyers = []; // coins and ice cubes in flight {kind,x,y}

function drawGrinder(c) {
  S(301);
  const x = 95 + grinder.shake;
  Pg(
    c,
    [
      [x - 32, 298],
      [x + 32, 298],
      [x + 15, 352],
      [x - 15, 352],
    ],
    'rgba(235,244,248,.75)',
    { lw: 2.2, step: 16 },
  );
  for (let i = 0; i < 14; i++) {
    E(c, x + rand(-18, 18) * (1 - (i % 4) * 0.1), 330 + rand(-6, 16), 4, 3, '#6b4430', {
      lw: 1,
      shade: false,
      n: 7,
    });
  }
  E(c, x, 298, 34, 8, '#7a5a44', { lw: 2 });
  E(c, x, 290, 8, 6, '#5a4436', { lw: 1.6 });
  Rr(c, x - 26, 350, 52, 72, 12, '#e0875a', { lw: 2.4 });
  E(c, x + 14, 372, 6, 6, '#fbf3e2', { lw: 1.4 });
  txt(c, 'grind', x - 4, 404, 15, INK);
  Pg(
    c,
    [
      [x - 9, 422],
      [x + 9, 422],
      [x + 5, 404],
      [x - 5, 404],
    ],
    '#a39d92',
    { lw: 1.6, step: 10 },
  );
  Rr(c, x - 34, 432, 68, 14, 5, '#6b4c3c', { lw: 2.2 });
}
function drawMachine(c) {
  S(201);
  const sx = machine.shake;
  // a shorter machine so the barista's face and shoulders stay visible behind it
  Rr(c, 183 + sx, 316, 124, 9, 4, '#d9a66b', { lw: 2 });
  [
    [206, '#e9a7a2'],
    [236, '#fbf3e2'],
    [266, '#a9c49a'],
  ].forEach(([x, col]) => {
    Pg(
      c,
      [
        [x - 10 + sx, 316],
        [x + 10 + sx, 316],
        [x + 7 + sx, 300],
        [x - 7 + sx, 300],
      ],
      col,
      { lw: 1.8, step: 10 },
    );
  });
  Rr(c, 175 + sx, 325, 140, 117, 20, '#9cc7b4', { lw: 2.6, step: 30 });
  Rr(c, 188 + sx, 336, 114, 40, 11, PAL.cream, { lw: 2 });
  E(c, SHOT_BTN.x + sx, SHOT_BTN.y, 8, 8, machine.led > 0 ? '#f06a50' : '#b0584a', { lw: 1.8 });
  if (machine.led > 0) {
    c.globalAlpha = 0.4;
    dotI(c, SHOT_BTN.x + sx, SHOT_BTN.y, 15, 15, '#ffb08a');
    c.globalAlpha = 1;
  }
  txt(c, 'barista', 240 + sx, 357, 16, INK);
  E(c, 280 + sx, 356, 13, 13, '#fffaf0', { lw: 2 });
  const ga = Math.PI * 0.8 + machine.gauge * Math.PI * 1.4;
  Ln(
    c,
    [
      [280 + sx, 356],
      [280 + sx + Math.cos(ga) * 9, 356 + Math.sin(ga) * 9],
    ],
    2,
    '#c0504a',
    0.2,
  );
  dotI(c, 280 + sx, 356, 2.2, 2.2);
  Ln(
    c,
    [
      [182 + sx, 330],
      [308 + sx, 330],
    ],
    1.2,
    'rgba(255,255,255,.6)',
    0.5,
  );
  Pg(
    c,
    [
      [221 + sx, 386],
      [269 + sx, 386],
      [262 + sx, 397],
      [228 + sx, 397],
    ],
    '#c9c3b8',
    { lw: 2, step: 12 },
  );
  Rr(c, 198 + sx, 436, 94, 12, 4, '#8a847a', { lw: 2 });
  for (let i = 0; i < 6; i++) {
    Ln(
      c,
      [
        [206 + i * 14 + sx, 439],
        [206 + i * 14 + sx, 445],
      ],
      1.2,
      'rgba(75,51,37,.6)',
      0.2,
    );
  }
  Limb(
    c,
    [
      [312 + sx, 350],
      [328 + sx, 356],
      [337 + sx, 378],
      [341 + sx, 402],
    ],
    4,
    '#cfcac0',
  );
  E(c, 314 + sx, 345, 7, 7, '#6b4c3c', { lw: 1.8 });
  Rr(c, 180 + sx, 440, 14, 8, 3, '#6b4c3c', { lw: 1.6 });
  Rr(c, 296 + sx, 440, 14, 8, 3, '#6b4c3c', { lw: 1.6 });
}
function drawPortafilter(c) {
  S(401);
  const { x, y } = pf;
  Limb(
    c,
    [
      [x + 12, y + 2],
      [x + 30, y + 12],
      [x + 44, y + 22],
    ],
    7,
    '#6b4430',
  );
  E(c, x, y, 20, 8, '#cfcac0', { lw: 2 });
  if (pf.grounds > 0.02) {
    E(c, x, y - 2, 15 * pf.grounds, 4 * pf.grounds, '#5a3a26', { lw: 1, shade: false });
  }
}
function drawPitcher(c) {
  S(501);
  c.save();
  c.translate(pitcher.x, pitcher.y);
  c.rotate(pitcher.rot);
  arcLn(c, 17, -28, 13, -Math.PI / 2, Math.PI / 2, 5, '#a39d92');
  arcLn(c, 17, -28, 13, -Math.PI / 2, Math.PI / 2, 2, INK);
  Pg(
    c,
    [
      [-16, -54],
      [-4, -56],
      [2, -62],
      [14, -54],
      [19, 0],
      [-19, 0],
    ],
    '#d9d5cc',
    { lw: 2.3, step: 14 },
  );
  Ln(
    c,
    [
      [-12, -44],
      [-14, -8],
    ],
    2,
    'rgba(255,255,255,.7)',
    0.3,
  );
  if (pitcher.foam > 0.02) {
    E(c, -1, -56, 14 * pitcher.foam + 2, 6 * pitcher.foam + 1, '#fffdf6', { lw: 1.6 });
  }
  c.restore();
}
function drawStacks(c) {
  S(601);
  for (let i = 2; i >= 0; i--) {
    const y = CUPS.y - i * 12;
    Pg(
      c,
      [
        [CUPS.x - 20, y - 30],
        [CUPS.x + 20, y - 30],
        [CUPS.x + 15, y],
        [CUPS.x - 15, y],
      ],
      i ? '#fbf3e2' : '#f5e6e0',
      { lw: 2, step: 14 },
    );
  }
  E(c, CUPS.x, CUPS.y - 54, 20, 5, '#fffaf0', { lw: 1.8 });
  for (let i = 0; i < 3; i++) {
    const x = GLASSES.x - 12 + i * 12;
    Pg(
      c,
      [
        [x - 11, TOP - 52],
        [x + 11, TOP - 52],
        [x + 9, TOP],
        [x - 9, TOP],
      ],
      'rgba(225,240,248,.55)',
      { lw: 1.8, step: 14, shade: false },
    );
  }
  // ice bucket
  Pg(
    c,
    [
      [ICE.x - 30, TOP - 40],
      [ICE.x + 30, TOP - 40],
      [ICE.x + 24, TOP],
      [ICE.x - 24, TOP],
    ],
    '#cfcac0',
    { lw: 2.3, step: 14 },
  );
  for (let i = 0; i < 6; i++) {
    Rr(c, ICE.x - 24 + i * 8 + rand(-2, 2), TOP - 50 + rand(-4, 4), 14, 13, 3, '#e8f6ff', {
      lw: 1.5,
      shade: false,
    });
  }
  E(c, ICE.x, TOP - 40, 30, 6, 'rgba(220,235,245,.4)', { lw: 1.6, shade: false });
  Ln(
    c,
    [
      [ICE.x - 30, TOP - 34],
      [ICE.x + 30, TOP - 34],
    ],
    1.2,
    'rgba(75,51,37,.4)',
    0.3,
  );
}
function drawJar(c) {
  S(701);
  const x = JAR.x;
  const h = Math.min(46, 3 + jarCoins / 2.2);
  if (jarCoins > 0.01) {
    Rr(c, x - 20, TOP - h - 2, 40, h, 8, '#f2c75a', { lw: 1.6 });
    for (let i = 0; i < Math.min(10, h / 5); i++) {
      E(c, x + rand(-12, 12), TOP - 6 - i * 4.6, 7, 2.4, '#f6dd8f', { lw: 1, shade: false, n: 8 });
    }
  }
  Pg(
    c,
    [
      [x - 25, TOP - 62],
      [x + 25, TOP - 62],
      [x + 27, TOP - 8],
      [x + 20, TOP],
      [x - 20, TOP],
      [x - 27, TOP - 8],
    ],
    'rgba(225,240,248,.35)',
    { lw: 2.3, step: 14, shade: false },
  );
  Rr(c, x - 22, TOP - 70, 44, 10, 4, PAL.woodL, { lw: 2 });
  Rr(c, x - 20, TOP - 42, 40, 18, 4, PAL.cream, { lw: 1.6 });
  txt(c, 'tips', x - 5, TOP - 33, 15);
  heart(c, x + 13, TOP - 34, 0.55, '#e57f7f');
}
function drawRegister(c) {
  S(801);
  const x = REG.x;
  Rr(c, x - 46, TOP - 26 + drawerO.o * 0, 92, 26, 6, '#8a6a8f', { lw: 2.3 });
  Rr(c, x - 40, TOP - 12 + drawerO.o * 10, 80, 14, 4, '#a98bb5', { lw: 2 });
  E(c, x, TOP - 5 + drawerO.o * 10, 5, 3, '#f6dd8f', { lw: 1.2 });
  Pg(
    c,
    [
      [x - 42, TOP - 26],
      [x + 42, TOP - 26],
      [x + 34, TOP - 70],
      [x - 34, TOP - 70],
    ],
    '#a98bb5',
    { lw: 2.3, step: 16 },
  );
  for (let r = 0; r < 2; r++) {
    for (let k = 0; k < 4; k++) {
      E(c, x - 21 + k * 14 + r * 2, TOP - 36 - r * 14, 5, 4, PAL.cream, { lw: 1.2 });
    }
  }
  Rr(c, x - 30, TOP - 104, 60, 30, 5, '#5a4a5f', { lw: 2.2 });
  Rr(c, x - 24, TOP - 98, 48, 18, 3, '#c8e8b0', { lw: 1.4, shade: false });
  txt(c, money(regDisplay), x, TOP - 89, 15, '#3a5a30');
}
function drawStreams(c) {
  for (const s of streams) {
    S(s.seed || 901);
    const wob = Math.sin(G.clock * 30) * 0.8;
    Limb(
      c,
      [
        [s.x, s.y0],
        [s.x + wob, (s.y0 + s.y1) / 2],
        [s.x, s.y1],
      ],
      s.w,
      s.col,
    );
  }
}

/* ---------- the drink being made ---------- */
const DCOL = {
  espresso: '#5b3220',
  americano: '#6b3f22',
  latte: '#caa078',
  cappuccino: '#c3966a',
  iced: '#5a321e',
};
function makeCup(type) {
  return {
    type,
    x: CUPS.x,
    y: CUPS.y - 40,
    fill: 0,
    col: DCOL.espresso,
    art: false,
    foam: false,
    ice: 0,
    straw: false,
    rot: 0,
    s: 1,
    seed: Math.floor(rand(1, 9999)),
  };
}
function drawCup(c, cup) {
  if (!cup) {
    return;
  }
  S(cup.seed);
  c.save();
  c.translate(cup.x, cup.y);
  c.rotate(cup.rot);
  c.scale(cup.s, cup.s);
  if (cup.type === 'hot') {
    if (cup.saucer !== false) {
      E(c, 0, -3, 30, 6, '#fbf3e2', { lw: 2 });
    }
    arcLn(c, 22, -22, 10, -Math.PI / 2, Math.PI / 2, 6, '#fbf3e2');
    arcLn(c, 22, -22, 10, -Math.PI / 2, Math.PI / 2, 1.8, INK);
    arcLn(c, 22, -22, 15, -Math.PI / 2.2, Math.PI / 2.2, 1.8, INK);
    Pg(
      c,
      [
        [-24, -38],
        [24, -38],
        [19, -8],
        [12, -3],
        [-12, -3],
        [-19, -8],
      ],
      '#fdf6ea',
      { lw: 2.3, step: 14 },
    );
    Ln(
      c,
      [
        [-20, -30],
        [-16, -10],
      ],
      2,
      'rgba(233,167,162,.8)',
      0.4,
    );
    E(c, 0, -38, 24, 6, '#fffcf4', { lw: 2 });
    if (cup.fill > 0.02) {
      E(c, 0, -37, 20 * (0.55 + 0.45 * cup.fill), 4.6 * (0.55 + 0.45 * cup.fill), cup.col, {
        lw: 1.3,
        shade: false,
      });
    }
    if (cup.art) {
      heart(c, 0, -37, 0.7, '#fffaf0');
    }
    if (cup.foam) {
      E(c, 0, -42, 18, 7, '#fffdf6', { lw: 1.6 });
    }
  } else {
    const h = 64;
    c.save();
    smooth(
      c,
      [
        [-18, -h],
        [18, -h],
        [14, -2],
        [-14, -2],
      ],
      true,
    );
    c.clip();
    const fh = (h - 4) * cup.fill;
    const surf = -2 - fh;
    if (cup.fill > 0.02) {
      const g = c.createLinearGradient(0, surf, 0, -2);
      g.addColorStop(0, cup.col);
      g.addColorStop(1, '#2e1709');
      c.fillStyle = g;
      c.fillRect(-20, surf, 40, fh);
      c.fillStyle = 'rgba(214,160,110,.55)';
      c.fillRect(-20, surf, 40, 4); // light crema line on top
      c.fillStyle = 'rgba(255,255,255,.18)';
      c.fillRect(-11, surf + 6, 4, Math.max(0, fh - 10)); // glass shine through the coffee
    }
    // ice cubes float near the top of the drink (or sit at the bottom of an empty glass)
    const iceBase = cup.fill > 0.15 ? surf + 8 : -12;
    const ICE_POS = [
      [-7, 0, 0.3],
      [7, 4, -0.2],
      [0, 16, 0.5],
    ];
    for (let i = 0; i < cup.ice; i++) {
      const [ix, iy, ir] = ICE_POS[i];
      const y = cup.fill > 0.15 ? iceBase + iy : iceBase - i * 12;
      c.save();
      c.translate(ix, y);
      c.rotate(ir);
      c.fillStyle = cup.fill > 0.15 ? 'rgba(235,248,255,.6)' : 'rgba(235,248,255,.85)';
      c.fillRect(-7, -7, 14, 14);
      c.strokeStyle = 'rgba(75,51,37,.55)';
      c.lineWidth = 1.3;
      c.strokeRect(-7, -7, 14, 14);
      c.fillStyle = 'rgba(255,255,255,.8)';
      c.fillRect(-5, -5, 4, 2);
      c.restore();
    }
    c.restore();
    Pg(
      c,
      [
        [-18, -h],
        [18, -h],
        [14, -2],
        [-14, -2],
      ],
      'rgba(230,244,250,.25)',
      { lw: 2.2, step: 14, shade: false },
    );
    Ln(
      c,
      [
        [-12, -h + 8],
        [-9, -12],
      ],
      2.2,
      'rgba(255,255,255,.7)',
      0.3,
    );
    E(c, 0, -h, 18, 4.5, 'rgba(240,250,255,.4)', { lw: 1.8, shade: false });
    if (cup.straw) {
      Limb(
        c,
        [
          [4, -h + 40],
          [10, -h - 26],
        ],
        3,
        '#a9c49a',
      );
    }
  }
  c.restore();
}
