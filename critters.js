/**
 * Woodland customer species and how they are drawn.
 */

const SPECIES = {
  bear: { fur: '#b07a55', muzzle: '#ecc9a2', ear: 'round', names: ['Bruno', 'Hazel', 'Barley'] },
  fox: {
    fur: '#e58c52',
    muzzle: '#fdf0e2',
    ear: 'pointy',
    tip: '#5a3a2a',
    names: ['Fern', 'Rusty', 'Juniper'],
  },
  bunny: {
    fur: '#f1e8de',
    muzzle: '#fffaf4',
    ear: 'long',
    inner: '#f3b9b9',
    names: ['Clover', 'Mochi', 'Pip'],
  },
  deer: { fur: '#cc9d6c', muzzle: '#f4e4ce', ear: 'side', antlers: true, names: ['Willow', 'Ash', 'Fawn'] },
  owl: { fur: '#a0806a', muzzle: '#ecdcc2', ear: 'tuft', owl: true, names: ['Prof. Hoot', 'Olive'] },
  hedgehog: { fur: '#8a6a52', muzzle: '#f2d9b6', ear: 'small', spikes: true, names: ['Thimble', 'Bramble'] },
  raccoon: { fur: '#a4a2a6', muzzle: '#efebe5', ear: 'round', mask: true, names: ['Bandit', 'Smudge'] },
  frog: { fur: '#93c47c', muzzle: '#e1f1cb', ear: 'none', frog: true, names: ['Lily', 'Puddle'] },
  mouse: { fur: '#cdbcab', muzzle: '#f7ede3', ear: 'mouse', inner: '#f3b9b9', names: ['Crumb', 'Button'] },
};
const SWEATERS = ['#e9a7a2', '#a9c49a', '#86bfae', '#f6dd8f', '#a98bb5', '#f5c9a0', '#9fc0dc', '#d8705c'];
function makeCritter() {
  const sp = pick(Object.keys(SPECIES));
  const d = SPECIES[sp];
  return {
    sp,
    d,
    name: pick(d.names),
    sweater: pick(SWEATERS),
    stripe: Math.random() < 0.45 ? pick(['#fbf3e2', '#88a57a', '#d8705c']) : null,
    acc:
      WEATHER === 'winter'
        ? pick(['scarf', 'beanie', 'scarf', 'beanie', 'glasses'])
        : pick(['none', 'scarf', 'beanie', 'flowers', 'glasses', 'bow', 'none']),
    accCol: pick(['#d8705c', '#86bfae', '#f6dd8f', '#a98bb5', '#e9a7a2']),
    seed: Math.floor(rand(1, 99999)),
  };
}
function drawCritter(c, cr, x, base, s, pose, seated) {
  S(cr.seed);
  const d = cr.d;
  const k = s;
  const bob = pose.bob || 0;
  const hop = pose.hop || 0;
  const by = seated ? base - 36 * k + bob - hop : base - 50 * k + bob - hop;
  if (!seated) {
    const sw = pose.walk || 0;
    E(c, x - 12 * k, base - 7 * k + Math.max(0, sw) * -4, 9 * k, 7 * k, d.fur, { lw: 2 });
    E(c, x + 12 * k, base - 7 * k + Math.max(0, -sw) * -4, 9 * k, 7 * k, d.fur, { lw: 2 });
  }
  // body / sweater
  const bodyRx = 33 * k;
  const bodyRy = 36 * k;
  E(c, x, by, bodyRx, bodyRy, cr.sweater, { lw: 2.4 });
  if (cr.stripe) {
    c.save();
    c.beginPath();
    c.ellipse(x, by, bodyRx - 1, bodyRy - 1, 0, 0, 7);
    c.clip();
    c.fillStyle = cr.stripe;
    for (let i = -1; i < 2; i++) {
      c.fillRect(x - bodyRx, by + i * 14 * k - 3 * k, bodyRx * 2, 6 * k);
    }
    c.restore();
  }
  if (d.owl) {
    E(c, x, by + 4 * k, 20 * k, 24 * k, d.muzzle, { lw: 1.6 });
  }
  const hx = x + (pose.shake || 0) + (pose.tilt || 0) * 6;
  const hy = by - bodyRy - 18 * k + (d.owl ? 10 * k : 0);
  // ears & things behind the head
  if (d.spikes) {
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI * 0.95 + (i / 16) * Math.PI * 1.1;
      const r = (i % 2 ? 34 : 46) * k;
      pts.push([hx + Math.cos(a) * r, hy + Math.sin(a) * r * 0.95]);
    }
    pts.push([hx + 30 * k, hy + 20 * k], [hx - 30 * k, hy + 20 * k]);
    Pg(c, pts, '#6b4c3c', { lw: 2, step: 999 });
  }
  const earDroop = pose.droop || 0;
  if (d.ear === 'round') {
    [-1, 1].forEach((sd) => {
      E(c, hx + sd * 24 * k, hy - 22 * k, 11 * k, 11 * k, d.mask ? '#7f7d82' : d.fur, { lw: 2.2 });
      E(c, hx + sd * 24 * k, hy - 21 * k, 5.5 * k, 5.5 * k, d.muzzle, { lw: 1.4, shade: false });
    });
  }
  if (d.ear === 'pointy') {
    [-1, 1].forEach((sd) => {
      Pg(
        c,
        [
          [hx + sd * 10 * k, hy - 22 * k],
          [hx + sd * 30 * k, hy - 46 * k + earDroop * 16 * k],
          [hx + sd * 30 * k, hy - 14 * k],
        ],
        d.fur,
        { lw: 2.2, step: 12 },
      );
      Pg(
        c,
        [
          [hx + sd * 26 * k, hy - 36 * k + earDroop * 12 * k],
          [hx + sd * 30 * k, hy - 46 * k + earDroop * 16 * k],
          [hx + sd * 31 * k, hy - 34 * k],
        ],
        d.tip,
        { lw: 1.4, step: 12 },
      );
    });
  }
  if (d.ear === 'long') {
    [-1, 1].forEach((sd) => {
      const rot = sd * (0.18 + earDroop * 1.1);
      E(c, hx + sd * 12 * k + Math.sin(rot) * 20 * k, hy - 44 * k + earDroop * 18 * k, 8 * k, 24 * k, d.fur, {
        lw: 2.2,
        rot,
      });
      E(
        c,
        hx + sd * 12 * k + Math.sin(rot) * 20 * k,
        hy - 42 * k + earDroop * 18 * k,
        4 * k,
        16 * k,
        d.inner,
        { lw: 0, rot, shade: false },
      );
    });
  }
  if (d.ear === 'side') {
    [-1, 1].forEach((sd) => {
      E(c, hx + sd * 32 * k, hy - 12 * k + earDroop * 8 * k, 13 * k, 6 * k, d.fur, {
        lw: 2.2,
        rot: sd * (-0.4 + earDroop),
      });
    });
  }
  if (d.ear === 'mouse') {
    [-1, 1].forEach((sd) => {
      E(c, hx + sd * 26 * k, hy - 22 * k, 15 * k, 15 * k, d.fur, { lw: 2.2 });
      E(c, hx + sd * 26 * k, hy - 21 * k, 9 * k, 9 * k, d.inner, { lw: 1.2, shade: false });
    });
  }
  if (d.ear === 'tuft') {
    [-1, 1].forEach((sd) =>
      Pg(
        c,
        [
          [hx + sd * 12 * k, hy - 24 * k],
          [hx + sd * 28 * k, hy - 42 * k],
          [hx + sd * 30 * k, hy - 16 * k],
        ],
        d.fur,
        { lw: 2, step: 12 },
      ),
    );
  }
  if (d.antlers) {
    [-1, 1].forEach((sd) => {
      Ln(
        c,
        [
          [hx + sd * 10 * k, hy - 26 * k],
          [hx + sd * 18 * k, hy - 46 * k],
          [hx + sd * 28 * k, hy - 58 * k],
        ],
        4 * k,
        '#8a6a4f',
      );
      Ln(
        c,
        [
          [hx + sd * 17 * k, hy - 44 * k],
          [hx + sd * 6 * k, hy - 56 * k],
        ],
        3.4 * k,
        '#8a6a4f',
      );
    });
  }
  // head
  const hw = d.frog ? 36 * k : 30 * k;
  const hh = d.frog ? 24 * k : 28 * k;
  E(c, hx, hy, hw, hh, d.fur, { lw: 2.5 });
  if (d.frog) {
    [-1, 1].forEach((sd) => {
      E(c, hx + sd * 16 * k, hy - 20 * k, 11 * k, 10 * k, d.fur, { lw: 2.2 });
    });
  }
  if (d.mask) {
    E(c, hx, hy - 2 * k, 24 * k, 8 * k, '#6a6870', { lw: 1.4, shade: false });
  }
  if (d.owl) {
    [-1, 1].forEach((sd) => E(c, hx + sd * 12 * k, hy - 2 * k, 11 * k, 11 * k, d.muzzle, { lw: 1.8 }));
  }
  if (!d.owl && !d.frog) {
    E(c, hx, hy + 10 * k, 14 * k, 10 * k, d.muzzle, { lw: 1.8 });
  }
  // eyes
  const blink = pose.blink;
  const happyEyes = (pose.happy || 0) > 0.85;
  const eyeY = d.frog ? hy - 20 * k : hy - 3 * k;
  const eyeX = d.frog ? 16 * k : d.owl ? 12 * k : 11 * k;
  [-1, 1].forEach((sd) => {
    const px = hx + sd * eyeX;
    const py = eyeY;
    if (blink || happyEyes) {
      arcLn(c, px, py + 2 * k, 4.5 * k, Math.PI * 1.1, Math.PI * 1.9, 2.2);
    } else {
      dotI(c, px, py, 3.6 * k, 4.4 * k);
      dotI(c, px + 1.3 * k, py - 1.6 * k, 1.2 * k, 1.2 * k, '#fff');
    }
  });
  if (pose.brow > 0.05) {
    [-1, 1].forEach((sd) =>
      Ln(
        c,
        [
          [hx + sd * (eyeX + 6 * k), eyeY - 9 * k - pose.brow * 2],
          [hx + sd * (eyeX - 4 * k), eyeY - 7 * k + pose.brow * 3],
        ],
        2.2,
      ),
    );
  }
  // nose / beak
  if (d.owl) {
    Pg(
      c,
      [
        [hx - 4 * k, hy + 4 * k],
        [hx + 4 * k, hy + 4 * k],
        [hx, hy + 12 * k],
      ],
      '#f0a850',
      { lw: 1.6, step: 8 },
    );
  } else if (!d.frog) {
    E(c, hx, hy + 5 * k, 4 * k, 3 * k, d.ear === 'long' || d.ear === 'mouse' ? '#e88a96' : '#4b3325', {
      lw: 1.2,
      shade: false,
    });
  }
  // blush & mouth
  [-1, 1].forEach((sd) => {
    c.globalAlpha = 0.5;
    dotI(c, hx + sd * 20 * k, hy + 8 * k, 6 * k, 4 * k, '#f09a9a');
    c.globalAlpha = 1;
  });
  const h = pose.happy ?? 0.3;
  const my = hy + (d.frog ? 6 : 15) * k;
  if (pose.o) {
    E(c, hx, my, 3 * k, 4 * k, '#7a3a2a', { lw: 1.4, shade: false });
  } else if (h >= 0) {
    arcLn(
      c,
      hx,
      my - 4 * k * h,
      (d.frog ? 12 : 5) * k + 3 * k * h,
      Math.PI * 0.15,
      Math.PI * 0.85,
      2,
      INK,
      (3 + 4 * h) * k,
    );
  } else {
    arcLn(c, hx, my + 4 * k, 5 * k, Math.PI * 1.15, Math.PI * 1.85, 2, INK, 4 * k);
  }
  if (d.ear === 'long') {
    Rr(c, hx - 3 * k, my + 1 * k, 6 * k, 5 * k, 1, '#fffdf8', { lw: 1.2, shade: false });
  }
  // accessories
  if (cr.acc === 'scarf') {
    Rr(c, x - 26 * k, by - bodyRy + 2 * k, 52 * k, 12 * k, 5, cr.accCol, { lw: 2 });
    Rr(c, x + 8 * k, by - bodyRy + 8 * k, 10 * k, 26 * k, 4, cr.accCol, { lw: 1.8 });
  }
  if (cr.acc === 'beanie') {
    Pg(
      c,
      [
        [hx - 27 * k, hy - 12 * k],
        [hx - 22 * k, hy - 30 * k],
        [hx, hy - 38 * k],
        [hx + 22 * k, hy - 30 * k],
        [hx + 27 * k, hy - 12 * k],
      ],
      cr.accCol,
      { lw: 2.2, step: 12 },
    );
    Rr(c, hx - 28 * k, hy - 16 * k, 56 * k, 9 * k, 4, PAL.cream, { lw: 1.8 });
    E(c, hx, hy - 40 * k, 7 * k, 7 * k, PAL.cream, { lw: 1.8 });
  }
  if (cr.acc === 'flowers') {
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * 1.15 + i * 0.18;
      E(
        c,
        hx + Math.cos(a) * 28 * k,
        hy + Math.sin(a) * 24 * k,
        5 * k,
        5 * k,
        pick(['#f6dd8f', '#e9a7a2', '#fbf3e2']),
        { lw: 1.3 },
      );
    }
  }
  if (cr.acc === 'glasses') {
    [-1, 1].forEach((sd) => {
      c.lineWidth = 2;
      c.strokeStyle = INK;
      c.beginPath();
      c.arc(hx + sd * eyeX, eyeY, 7 * k, 0, 7);
      c.stroke();
    });
    Ln(
      c,
      [
        [hx - eyeX + 7 * k, eyeY],
        [hx + eyeX - 7 * k, eyeY],
      ],
      1.8,
    );
  }
  if (cr.acc === 'bow') {
    Pg(
      c,
      [
        [hx + 18 * k, hy - 22 * k],
        [hx + 32 * k, hy - 32 * k],
        [hx + 32 * k, hy - 14 * k],
      ],
      cr.accCol,
      { lw: 1.8, step: 8 },
    );
    Pg(
      c,
      [
        [hx + 18 * k, hy - 22 * k],
        [hx + 6 * k, hy - 34 * k],
        [hx + 6 * k, hy - 14 * k],
      ],
      cr.accCol,
      { lw: 1.8, step: 8 },
    );
    E(c, hx + 18 * k, hy - 22 * k, 4 * k, 4 * k, cr.accCol, { lw: 1.4 });
  }
  return { hx, hy, by, mx: hx, my };
}
// scratch layer for see-through arms (same size and transform as the main canvas)
let armC = null;
function armLayer() {
  if (!armC || armC.width !== cv.width || armC.height !== cv.height) {
    armC = document.createElement('canvas');
    armC.width = cv.width;
    armC.height = cv.height;
  }
  const a = armC.getContext('2d');
  a.setTransform(1, 0, 0, 1, 0, 0);
  a.clearRect(0, 0, armC.width, armC.height);
  a.setTransform(SC * DPR, 0, 0, SC * DPR, OX * DPR, OY * DPR);
  return a;
}
function drawCritterPaws(c, cr, x, tableY, s, pose, head, holds) {
  S(cr.seed + 7);
  const k = s;
  const d = cr.d;
  const up = pose.armUp || 0;
  const drink = pose.drink || 0;
  const reach = clamp(drink * 3, 0, 1); // paws get to the cup quickly, then ride along with it
  [-1, 1].forEach((sd) => {
    let px = x + sd * 26 * k;
    let py = tableY - 3;
    if (up > 0.01) {
      px = lerp(px, x + sd * 44 * k, up);
      py = lerp(py, head.hy - 4 * k, up);
    }
    const hp = holds && (sd === 1 ? holds.R : holds.L);
    if (hp && drink > 0.01) {
      px = lerp(px, hp.x, reach);
      py = lerp(py, hp.y, reach);
    }
    const sx = x + sd * 24 * k;
    const sy = head.by - 20 * k; // shoulder, up near the top of the sweater
    // elbow bends outward and down, so the arm reads as an arm and not a stick
    const mx = (sx + px) / 2;
    const my = (sy + py) / 2;
    const len = Math.hypot(px - sx, py - sy);
    const bend = Math.max(0, 46 * k - len * 0.35) + 6 * k;
    const ex = mx + sd * bend * 0.8;
    const ey = my + bend * 0.6;
    // while holding a cup the arm turns see-through, so the cup and face show behind it.
    // It is drawn solid on a scratch layer first, then laid down faded, so outline and fill fade together.
    const fade = hp ? lerp(1, 0.45, reach) : 1;
    const g = fade < 0.999 ? armLayer() : c;
    Limb(
      g,
      [
        [sx, sy],
        [ex, ey],
        [px, py],
      ],
      9 * k,
      cr.sweater,
    );
    E(g, px, py, 8 * k, 6 * k, d.fur, { lw: 2 });
    if (hp && reach > 0.5) {
      Ln(
        g,
        [
          [px - 3 * k, py - 3 * k],
          [px - 3 * k, py + 2 * k],
        ],
        1.2,
      );
      Ln(
        g,
        [
          [px + 1.5 * k, py - 3 * k],
          [px + 1.5 * k, py + 2.5 * k],
        ],
        1.2,
      );
    } // little finger lines
    if (g !== c) {
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = fade;
      c.drawImage(armC, 0, 0);
      c.restore();
    }
  });
}
