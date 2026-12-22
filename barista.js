/**
 * The barista: characters, outfits, movement and drawing.
 */

const REST_L = { x: 381, y: TOP - 6 };
const REST_R = { x: 469, y: TOP - 6 };
// handL / handR are where each hand is *trying* to be (actions tween these);
// vis.L / vis.R are the drawn hands, which follow on a soft spring so motion has weight and a tiny overshoot.
const handL = { x: REST_L.x, y: REST_L.y, active: false, tok: 0 };
const handR = { x: REST_R.x, y: REST_R.y, active: false, tok: 0 };
const vis = { L: { x: REST_L.x, y: REST_L.y, vx: 0, vy: 0 }, R: { x: REST_R.x, y: REST_R.y, vx: 0, vy: 0 } };
const bar = {
  x: 425,
  mood: 'idle',
  moodT: 0,
  mouthV: 0.45,
  blinkT: 2,
  lastSay: -9,
  bounce: 0,
  lookX: 0,
  lean: 0,
};
const hold = (p, dx = 24, dy = -20) => ({ x: p.x + dx, y: p.y + dy });
const restPos = (side) => ({ x: bar.x + side * 48, y: TOP - 10 });
function handsRest(d = 0.34) {
  const tl = handL.tok;
  const tr = handR.tok;
  const l = restPos(-1);
  const r = restPos(1);
  return Promise.all([
    moveTo(handL, l.x, l.y, d, undefined, true),
    moveTo(handR, r.x, r.y, d, undefined, true),
  ]).then(() => {
    if (handL.tok === tl + 1) {
      handL.active = false;
    }
    if (handR.tok === tr + 1) {
      handR.active = false;
    }
  });
}
function baristaMood(m, dur = 1.2) {
  bar.mood = m;
  bar.moodT = dur;
}
function baristaSay(text, force = false) {
  if (!force && G.clock - bar.lastSay < 1.6) {
    return;
  }
  bar.lastSay = G.clock;
  floatText({ x: bar.x, y: 168 }, text, 'speech');
}
function springTo(p, tx, ty, dt) {
  const k = 260;
  const c = 2 * Math.sqrt(k) * 0.72; // slightly under-damped
  const steps = Math.ceil(dt / 0.016);
  for (let i = 0; i < steps; i++) {
    const h = dt / steps;
    p.vx += (k * (tx - p.x) - c * p.vx) * h;
    p.vy += (k * (ty - p.y) - c * p.vy) * h;
    p.x += p.vx * h;
    p.y += p.vy * h;
  }
}
function updateBarista(dt, t) {
  // body steps toward whichever hand is working, and otherwise stays put
  let tx = bar.x;
  const dL = Math.abs(handL.x - bar.x);
  const dR = Math.abs(handR.x - bar.x);
  if (leadHand && leadHand.active) {
    tx = leadHand === handR ? handR.x - 40 : handL.x + 40;
  }
  tx = clamp(tx, 92, 700);
  const prev = bar.x;
  bar.x += (tx - bar.x) * (1 - Math.exp(-dt * 5));
  const v = (bar.x - prev) / Math.max(dt, 1e-4);
  bar.lean += (clamp(v / 260, -1, 1) - bar.lean) * (1 - Math.exp(-dt * 8));
  // resting hands sit relaxed on the counter and drift with the body, with a little breathing sway
  [
    [handL, -1],
    [handR, 1],
  ].forEach(([h, sd]) => {
    if (!h.active) {
      const r = restPos(sd);
      h.x = r.x + Math.sin(t * 1.3 + sd) * 1.2;
      h.y = r.y + Math.sin(t * 1.8 + sd * 0.7) * 1.4;
    }
  });
  springTo(vis.L, handL.x, handL.y, dt);
  springTo(vis.R, handR.x, handR.y, dt);
  bar.moodT -= dt;
  if (bar.moodT <= 0) {
    bar.mood = 'idle';
  }
  let m = 0.45;
  let b = 0;
  if (bar.mood === 'cheer') {
    m = 1;
    b = Math.abs(Math.sin(t * 11)) * 7;
  } else if (bar.mood === 'happy') {
    m = 0.85;
    b = Math.abs(Math.sin(t * 7)) * 3;
  } else if (bar.mood === 'oops') {
    m = -0.7;
  } else if (G.busy || meter.active) {
    m = 0.2;
  }
  const k = 1 - Math.exp(-dt * 10);
  bar.mouthV += (m - bar.mouthV) * k;
  bar.bounce += (b - bar.bounce) * k;
  bar.blinkT -= dt;
  if (bar.blinkT < -0.12) {
    bar.blinkT = rand(2, 5);
  }
  const sel = G.selected && G.selected.state === 'waiting' ? G.selected : null;
  const work = handR.active || handL.active;
  const focus = leadHand === handL ? vis.L : vis.R;
  const lx = work ? clamp((focus.x - bar.x) / 14, -6, 6) : sel ? 5 : Math.sin(t * 0.6) * 2;
  bar.lookX += (lx - bar.lookX) * (1 - Math.exp(-dt * 6));
}
const SH_Y = 302;
const ARM_A = 76;
const ARM_B = 72;
// two-bone IK; the elbow is always placed on the outside of the body and a little down, like a real arm
function ikArm(sx, sy, hand, bodyX) {
  let dx = hand.x - sx;
  let dy = hand.y - sy;
  let d = Math.hypot(dx, dy);
  const max = ARM_A + ARM_B - 1;
  if (d > max) {
    hand.x = sx + (dx / d) * max;
    hand.y = sy + (dy / d) * max;
    dx = hand.x - sx;
    dy = hand.y - sy;
    d = max;
  }
  d = Math.max(d, 24);
  const a = Math.atan2(dy, dx);
  const off = Math.acos(clamp((ARM_A * ARM_A + d * d - ARM_B * ARM_B) / (2 * ARM_A * d), -1, 1));
  const c1 = { ex: sx + Math.cos(a + off) * ARM_A, ey: sy + Math.sin(a + off) * ARM_A };
  const c2 = { ex: sx + Math.cos(a - off) * ARM_A, ey: sy + Math.sin(a - off) * ARM_A };
  const score = (e) => Math.abs(e.ex - bodyX) * 1.0 + e.ey * 0.35;
  return score(c1) > score(c2) ? c1 : c2;
}
// two baristas to pick from; each has their own outfit colors and head
const BARISTAS = {
  girl: {
    name: 'Maria',
    shirt: '#fbf3e2',
    apron: '#88a57a',
    strap: '#6f8f5a',
    pocket: '#a9c49a',
    patch: '#e9a7a2',
  },
  boy: {
    name: 'Jacob',
    shirt: '#d9e7ef',
    apron: '#b9845a',
    strap: '#8a5a3c',
    pocket: '#d9aa78',
    patch: '#f6dd8f',
  },
};
let BARISTA = store.get('barista2d_char', 'girl');
if (!BARISTAS[BARISTA]) {
  BARISTA = 'girl';
}
const BST = () => BARISTAS[BARISTA];
// each barista dresses for the weather the player picked
const OUTFITS = {
  girl: {
    sunny: { shirt: '#fbf3e2', layer: 'none', kerchief: '#d8705c' },
    rainy: { shirt: '#e5bd62', layer: 'cardigan', inner: '#fbf3e2', kerchief: '#86bfae' },
    winter: { shirt: '#d8705c', layer: 'sweater', knit: '#fbf3e2', scarf: '#88a57a', earmuffs: '#fbf3e2' },
    night: { shirt: '#b9a3c9', layer: 'sweater', knit: '#f0e4ee', kerchief: '#5a4a7a' },
  },
  boy: {
    sunny: { shirt: '#d9e7ef', layer: 'collar' },
    rainy: { shirt: '#9aa86a', layer: 'cardigan', inner: '#ffffff' },
    winter: { shirt: '#4f7a8a', layer: 'sweater', knit: '#fbf3e2', scarf: '#d8705c', beanie: '#d8705c' },
    night: { shirt: '#4a5578', layer: 'hoodie' },
  },
};
const OUTFIT = (who = BARISTA, w = WEATHER) => OUTFITS[who][w] || OUTFITS[who].sunny;
function drawBaristaBody(c, t) {
  S(1001);
  const x = bar.x;
  const y = -bar.bounce + Math.sin(t * 1.8) * 1.2;
  const lean = bar.lean * -5;
  const B = BST();
  const O = OUTFIT();
  if (BARISTA === 'girl') {
    E(c, x + lean * 0.4, y + 262, 40, 30, '#5a3a2a', { lw: 2.2 });
  } // hair falling behind
  if (O.layer === 'hoodie') {
    E(c, x, y + 296, 38, 16, O.shirt, { lw: 2.2 });
  } // hood resting behind the neck
  E(c, x, y + 384, 49, 92, O.shirt, { lw: 2.6 }); // top
  if (O.layer === 'sweater') {
    // knitted yoke band
    c.save();
    c.beginPath();
    c.ellipse(x, y + 384, 48, 91, 0, 0, 7);
    c.clip();
    c.fillStyle = O.knit;
    c.fillRect(x - 50, y + 304, 100, 9);
    for (let i = -48; i < 50; i += 8) {
      dotI(c, x + i, y + 308.5, 1.8, 1.8, O.shirt);
    }
    c.strokeStyle = 'rgba(75,51,37,.5)';
    c.lineWidth = 1.2;
    c.strokeRect(x - 50, y + 304, 100, 9);
    c.restore();
  }
  if (O.layer === 'cardigan') {
    Pg(
      c,
      [
        [x - 13, y + 291],
        [x + 13, y + 291],
        [x, y + 322],
      ],
      O.inner,
      { lw: 1.6, step: 8 },
    );
    dotI(c, x, y + 316, 1.8, 1.8, INK);
  }
  if (O.layer === 'collar' || (BARISTA === 'boy' && O.layer === 'cardigan')) {
    Pg(
      c,
      [
        [x - 14, y + 292],
        [x, y + 310],
        [x + 14, y + 292],
        [x + 8, y + 300],
        [x, y + 304],
        [x - 8, y + 300],
      ],
      '#ffffff',
      { lw: 1.8, step: 8 },
    );
  }
  if (O.layer === 'hoodie') {
    Ln(
      c,
      [
        [x - 7, y + 302],
        [x - 8, y + 334],
      ],
      1.6,
      '#fbf3e2',
      0.3,
    );
    Ln(
      c,
      [
        [x + 7, y + 302],
        [x + 8, y + 334],
      ],
      1.6,
      '#fbf3e2',
      0.3,
    );
    dotI(c, x - 8, y + 335, 2, 2.4, '#fbf3e2');
    dotI(c, x + 8, y + 335, 2, 2.4, '#fbf3e2');
  }
  Pg(
    c,
    [
      [x - 33, y + 326],
      [x + 33, y + 326],
      [x + 40, y + 474],
      [x - 40, y + 474],
    ],
    B.apron,
    { lw: 2.4, step: 20 },
  ); // apron
  Ln(
    c,
    [
      [x - 25, y + 326],
      [x - 13, y + 293],
    ],
    3,
    B.strap,
  );
  Ln(
    c,
    [
      [x + 25, y + 326],
      [x + 13, y + 293],
    ],
    3,
    B.strap,
  );
  Rr(c, x - 14, y + 364, 28, 22, 5, B.pocket, { lw: 1.8 });
  if (BARISTA === 'girl') {
    heart(c, x, y + 374, 0.55, B.patch);
  } else {
    E(c, x, y + 375, 6, 8, '#6b4430', { lw: 1.4, rot: 0.5 });
    Ln(
      c,
      [
        [x - 2, y + 369],
        [x + 2, y + 381],
      ],
      1.2,
      '#fbf3e2',
      0.2,
    );
  } // coffee-bean patch
  Rr(c, x - 9 + lean * 0.3, y + 268, 18, 22, 6, PAL.skin, { lw: 2 }); // neck
  if (O.layer === 'sweater' && !O.scarf) {
    Rr(c, x - 15 + lean * 0.3, y + 282, 30, 11, 5, O.knit, { lw: 1.8 });
  } // ribbed neckline
  if (O.scarf) {
    Rr(c, x - 25 + lean * 0.3, y + 280, 50, 14, 7, O.scarf, { lw: 2 });
    Rr(c, x + 7, y + 288, 12, 36, 4, O.scarf, { lw: 1.8 });
    for (let i = 0; i < 3; i++) {
      Ln(
        c,
        [
          [x + 9 + i * 4, y + 324],
          [x + 9 + i * 4, y + 330],
        ],
        1.4,
        O.scarf === PAL.red ? '#b85a48' : 'rgba(75,51,37,.7)',
        0.2,
      );
    }
    Ln(
      c,
      [
        [x + 8, y + 300],
        [x + 18, y + 300],
      ],
      1.2,
      'rgba(255,255,255,.6)',
      0.2,
    );
  }
  drawBaristaHead(c, x + lean + bar.lookX * 0.4, y + 230, BARISTA, {
    lookX: bar.lookX,
    blink: bar.blinkT < 0,
    mood: bar.mood,
    mouthV: bar.mouthV,
    outfit: O,
  });
}
function drawBaristaHead(c, hx, hy, who, o) {
  const ex = o.lookX || 0;
  const O = o.outfit || OUTFIT(who);
  if (who === 'girl') {
    E(c, hx, hy, 38, 36, PAL.skin, { lw: 2.6 }); // face
    if (O.earmuffs) {
      arcLn(c, hx, hy - 4, 40, Math.PI * 1.05, Math.PI * 1.95, 6, '#a39d92', 48);
      arcLn(c, hx, hy - 4, 40, Math.PI * 1.05, Math.PI * 1.95, 2, INK, 48);
    }
    E(c, hx + 2, hy - 42, 16, 14, '#5a3a2a', { lw: 2.2 }); // bun
    Pg(
      c,
      [
        [hx - 40, hy - 6],
        [hx - 34, hy - 28],
        [hx - 12, hy - 38],
        [hx + 17, hy - 38],
        [hx + 36, hy - 27],
        [hx + 40, hy - 4],
        [hx + 25, hy - 19],
        [hx + 6, hy - 15],
        [hx - 13, hy - 21],
        [hx - 27, hy - 11],
      ],
      '#5a3a2a',
      { lw: 2.2, step: 12 },
    );
    if (O.kerchief) {
      const kc = O.kerchief;
      Pg(
        c,
        [
          [hx - 38, hy - 23],
          [hx - 19, hy - 38],
          [hx + 19, hy - 38],
          [hx + 38, hy - 23],
          [hx + 28, hy - 29],
          [hx, hy - 33],
          [hx - 28, hy - 29],
        ],
        kc,
        { lw: 2, step: 12 },
      ); // kerchief
      E(c, hx + 38, hy - 23, 6.5, 4.5, kc, { lw: 1.6 });
      Pg(
        c,
        [
          [hx + 40, hy - 21],
          [hx + 51, hy - 12],
          [hx + 44, hy - 10],
        ],
        kc,
        { lw: 1.6, step: 8 },
      );
      for (let i = 0; i < 5; i++) {
        dotI(c, hx - 25 + i * 12.5, hy - 30 + (i % 2 ? 2 : 0), 1.5, 1.5, '#fbf3e2');
      }
    }
    if (O.earmuffs) {
      [-1, 1].forEach((sd) => {
        E(c, hx + sd * 38, hy - 2, 10, 12, O.earmuffs, { lw: 2 });
        for (let k = 0; k < 4; k++) {
          dotI(c, hx + sd * 38 + jit(4), hy - 2 + jit(5), 1.4, 1.4, 'rgba(200,180,160,.8)');
        }
      });
    }
  } else {
    [-1, 1].forEach((s) => E(c, hx + s * 37, hy + 4, 6, 8, PAL.skin, { lw: 2 })); // ears
    E(c, hx, hy, 37, 35, PAL.skin, { lw: 2.6 }); // face
    // short tousled hair with a swoopy fringe
    Pg(
      c,
      [
        [hx - 38, hy + 2],
        [hx - 40, hy - 20],
        [hx - 30, hy - 36],
        [hx - 12, hy - 44],
        [hx + 8, hy - 46],
        [hx + 28, hy - 40],
        [hx + 40, hy - 26],
        [hx + 39, hy + 0],
        [hx + 33, hy - 14],
        [hx + 22, hy - 22],
        [hx + 14, hy - 14],
        [hx + 4, hy - 22],
        [hx - 10, hy - 16],
        [hx - 20, hy - 24],
        [hx - 31, hy - 12],
      ],
      '#3e2a1e',
      { lw: 2.2, step: 12 },
    );
    if (O.beanie) {
      // knit beanie for winter
      Pg(
        c,
        [
          [hx - 38, hy - 16],
          [hx - 35, hy - 34],
          [hx - 18, hy - 50],
          [hx + 18, hy - 50],
          [hx + 35, hy - 34],
          [hx + 38, hy - 16],
        ],
        O.beanie,
        { lw: 2.2, step: 10 },
      );
      for (let i = -3; i <= 3; i++) {
        Ln(
          c,
          [
            [hx + i * 9, hy - 20],
            [hx + i * 7, hy - 44 + Math.abs(i) * 2],
          ],
          1.1,
          'rgba(75,51,37,.35)',
          0.2,
        );
      }
      Rr(c, hx - 40, hy - 24, 80, 13, 6, O.knit, { lw: 2 });
      for (let i = -4; i <= 4; i++) {
        Ln(
          c,
          [
            [hx + i * 8, hy - 22],
            [hx + i * 8, hy - 13],
          ],
          1,
          'rgba(75,51,37,.3)',
          0.1,
        );
      }
      E(c, hx, hy - 54, 9, 9, O.knit, { lw: 1.8 });
    } else {
      Ln(
        c,
        [
          [hx - 6, hy - 44],
          [hx - 14, hy - 54],
          [hx - 4, hy - 50],
        ],
        2.4,
        '#3e2a1e',
        0.3,
      ); // cowlick
      Ln(
        c,
        [
          [hx - 6, hy - 44],
          [hx - 14, hy - 54],
          [hx - 4, hy - 50],
        ],
        1,
        '#3e2a1e',
        0.3,
      );
    }
    // pencil tucked behind the ear
    Limb(
      c,
      [
        [hx + 30, hy - 18],
        [hx + 48, hy + 4],
      ],
      3,
      '#f6dd8f',
    );
    E(c, hx + 48, hy + 5, 2, 2, '#e9a7a2', { lw: 1 });
    [-1, 1].forEach((s) =>
      Ln(
        c,
        [
          [hx + s * 19 + ex, hy - 10],
          [hx + s * 7 + ex, hy - 11],
        ],
        2.6,
      ),
    ); // eyebrows
  }
  const blink = o.blink;
  [-1, 1].forEach((s) => {
    const px = hx + s * 13 + ex;
    const py = hy + 2;
    if (blink || o.mood === 'cheer') {
      arcLn(c, px, py + 2, 5, Math.PI * 1.1, Math.PI * 1.9, 2.2);
    } else {
      dotI(c, px, py, 3.3, 4.3);
      dotI(c, px + 1.2, py - 1.6, 1.1, 1.1, '#fff');
    }
  });
  if (o.mood === 'oops') {
    Ln(
      c,
      [
        [hx + 28, hy - 19],
        [hx + 31, hy - 9],
      ],
      2,
      '#86bfae',
    );
    E(c, hx + 31, hy - 5, 3, 4, '#bfe6f0', { lw: 1.2 });
  }
  [-1, 1].forEach((s) => {
    c.globalAlpha = who === 'girl' ? 0.55 : 0.35;
    dotI(c, hx + s * 24 + ex * 0.6, hy + 12, 6.5, 4.2, '#f09a9a');
    c.globalAlpha = 1;
    for (let k = 0; k < 3; k++) {
      dotI(c, hx + s * 21 + ex * 0.6 + (k - 1) * 4, hy + 5 + (k % 2) * 2, 0.9, 0.9, '#b5704f');
    }
  });
  const mv = o.mouthV ?? 0.6;
  const my = hy + 16;
  if (mv >= 0) {
    arcLn(c, hx + ex * 0.6, my - 5 * mv, 6 + 4 * mv, Math.PI * 0.15, Math.PI * 0.85, 2.2, INK, 4 + 5 * mv);
  } else {
    arcLn(c, hx + ex * 0.6, my + 4, 6, Math.PI * 1.15, Math.PI * 1.85, 2.2, INK, 4);
  }
}
// resting arms are drawn behind the counter things, working arms in front of them
function drawBaristaArms(c, layer) {
  S(1101);
  const x = bar.x;
  const sy = SH_Y - bar.bounce + Math.sin(G.clock * 1.8) * 1.2;
  [
    [vis.L, -1, handL],
    [vis.R, 1, handR],
  ].forEach(([h, side, tgt]) => {
    if ((layer === 'front') !== !!tgt.active) {
      return;
    }
    const sx = x + side * 37 + bar.lean * -4;
    const { ex, ey } = ikArm(sx, sy, h, x);
    const OF = OUTFIT();
    const SHIRT = OF.shirt;
    E(c, sx, sy + 4, 14, 12, SHIRT, { lw: 2.2 }); // shoulder
    Limb(
      c,
      [
        [sx, sy + 2],
        [(sx + ex) / 2 + side * 2, (sy + ey) / 2],
        [ex, ey],
      ],
      16,
      SHIRT,
    );
    Limb(
      c,
      [
        [ex, ey],
        [(ex + h.x) / 2, (ey + h.y) / 2],
        [h.x, h.y],
      ],
      11,
      PAL.skin,
    );
    E(c, ex, ey, 9, 8, OF.knit || SHIRT, { lw: 2 }); // rolled sleeve / knit cuff at the elbow
    const ang = Math.atan2(h.y - ey, h.x - ex);
    const tx = h.x + Math.cos(ang - side * 1.4) * 8;
    const ty = h.y + Math.sin(ang - side * 1.4) * 8;
    E(c, tx, ty, 5, 4, PAL.skin, { lw: 1.8, rot: ang });
    E(c, h.x + Math.cos(ang) * 3, h.y + Math.sin(ang) * 3, 12, 9, PAL.skin, { lw: 2.2, rot: ang });
  });
}
