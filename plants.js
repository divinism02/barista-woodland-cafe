/**
 * Leaves, potted plants and trees.
 */

/* ---------- botanical helpers: real leaf shapes, layered foliage ---------- */
function leafShape(c, len, wid, kind) {
  c.beginPath();
  c.moveTo(0, 0);
  if (kind === 'heart') {
    c.bezierCurveTo(-wid * 0.45, -wid * 1.05, len * 0.55, -wid * 1.1, len, 0);
    c.bezierCurveTo(len * 0.55, wid * 1.1, -wid * 0.45, wid * 1.05, 0, 0);
  } else if (kind === 'round') {
    c.bezierCurveTo(len * 0.1, -wid * 1.1, len * 0.95, -wid * 0.95, len, 0);
    c.bezierCurveTo(len * 0.95, wid * 0.95, len * 0.1, wid * 1.1, 0, 0);
  } else {
    c.bezierCurveTo(len * 0.3, -wid, len * 0.72, -wid * 0.8, len, 0);
    c.bezierCurveTo(len * 0.72, wid * 0.8, len * 0.3, wid, 0, 0);
  }
  c.closePath();
}
// one leaf: fill, darker half below the midrib, soft highlight, ink edge, vein (and monstera slits)
function leaf(c, x, y, len, wid, ang, col, o = {}) {
  c.save();
  c.translate(x, y);
  c.rotate(ang);
  leafShape(c, len, wid, o.kind);
  c.fillStyle = col;
  c.fill();
  c.save();
  c.clip();
  c.fillStyle = 'rgba(35,55,25,.24)';
  c.fillRect(-wid, 0, len + wid * 2, wid * 1.3);
  c.fillStyle = 'rgba(255,255,225,.2)';
  c.fillRect(len * 0.12, -wid * 1.1, len * 0.5, wid * 0.55);
  if (o.vari) {
    c.strokeStyle = 'rgba(246,231,150,.7)';
    c.lineWidth = wid * 0.25;
    c.beginPath();
    c.moveTo(len * 0.25, -wid * 0.2);
    c.quadraticCurveTo(len * 0.5, -wid * 0.5, len * 0.75, -wid * 0.15);
    c.stroke();
  }
  if (o.split) {
    c.lineCap = 'round';
    for (let k = 1; k <= 3; k++) {
      const t = 0.22 + k * 0.17;
      [-1, 1].forEach((sd) => {
        c.strokeStyle = o.bg || '#33502e';
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(len * (t + 0.09), sd * wid * 1.2);
        c.quadraticCurveTo(len * (t + 0.03), sd * wid * 0.7, len * t, sd * wid * 0.32);
        c.stroke();
        c.strokeStyle = 'rgba(30,22,14,.55)';
        c.lineWidth = 0.8;
        c.stroke();
      });
    }
  }
  c.restore();
  const lw = o.lw ?? 1.3;
  if (lw > 0) {
    leafShape(c, len, wid, o.kind);
    c.lineWidth = lw;
    c.strokeStyle = INK;
    c.lineJoin = 'round';
    c.stroke();
  }
  if (o.vein !== false) {
    c.strokeStyle = 'rgba(55,42,28,.45)';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(len * 0.04, 0);
    c.quadraticCurveTo(len * 0.5, -wid * 0.07, len * 0.88, 0);
    c.stroke();
    if (o.ribs) {
      for (let k = 1; k <= o.ribs; k++) {
        const t = k / (o.ribs + 1.3);
        c.beginPath();
        c.moveTo(len * t, 0);
        c.quadraticCurveTo(len * (t + 0.07), -wid * 0.3, len * (t + 0.13), -wid * 0.62);
        c.moveTo(len * t, 0);
        c.quadraticCurveTo(len * (t + 0.07), wid * 0.3, len * (t + 0.13), wid * 0.62);
        c.stroke();
      }
    }
  }
  c.restore();
}
function stem(c, pts, col = '#5f7d4a', w = 1.8) {
  Ln(c, pts, w + 1.6, INK, 0.2);
  Ln(c, pts, w, col, 0.2);
}
// terracotta (or any) pot: tapered body, rim, a shine and a little shadow under it
function pot(c, x, y, w, h, col = '#d88a6a') {
  c.fillStyle = 'rgba(75,51,37,.18)';
  c.beginPath();
  c.ellipse(x, y + 1, w * 0.48, 3, 0, 0, 7);
  c.fill();
  Pg(
    c,
    [
      [x - w * 0.44, y - h],
      [x + w * 0.44, y - h],
      [x + w * 0.36, y],
      [x - w * 0.36, y],
    ],
    col,
    { lw: 2, step: 16 },
  );
  Rr(c, x - w / 2, y - h - 7, w, 9, 3, col, { lw: 2 });
  Ln(
    c,
    [
      [x - w * 0.3, y - h + 5],
      [x - w * 0.25, y - 4],
    ],
    2,
    'rgba(255,240,220,.5)',
    0.2,
  );
}
// trailing vine with heart leaves (pothos)
function vine(c, pts, o = {}) {
  stem(c, pts, '#6a8a50', 1.3);
  let acc = 0;
  let side = 1;
  const step = o.step || 9;
  const sz = o.size || 8;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const d = Math.hypot(x1 - x0, y1 - y0);
    const a = Math.atan2(y1 - y0, x1 - x0);
    for (let t = step - acc; t < d; t += step) {
      const px = x0 + ((x1 - x0) * t) / d;
      const py = y0 + ((y1 - y0) * t) / d;
      leaf(
        c,
        px,
        py,
        sz * rand(0.85, 1.15),
        sz * 0.62,
        a + side * rand(0.9, 1.4),
        pick(o.cols || ['#6f9a5a', '#7fa766', '#5f8a4f']),
        { kind: 'heart', lw: 1.1, vari: Math.random() < 0.4 },
      );
      side = -side;
    }
    acc = (acc + d) % step;
  }
  // a small leaf at the tip
  const [ex, ey] = pts[pts.length - 1];
  leaf(c, ex, ey, sz * 0.7, sz * 0.45, Math.PI / 2 + rand(-0.4, 0.4), '#8fb873', { kind: 'heart', lw: 1 });
}
function droop(x, y, len, sway) {
  const p = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    p.push([x + Math.sin(t * 2.2) * sway * t, y + len * t]);
  }
  return p;
}
function snakePlant(c, x, y, h) {
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.13 + rand(-0.05, 0.05);
    const len = h * rand(0.65, 1);
    leaf(c, x + (i - 3) * 2.4, y, len, 4.2 + rand(0, 1.2), a, pick(['#4f7a4a', '#5c8650', '#47703f']), {
      lw: 1.2,
      vein: false,
    });
    c.save();
    c.translate(x + (i - 3) * 2.4, y);
    c.rotate(a);
    c.strokeStyle = 'rgba(225,215,120,.55)';
    c.lineWidth = 1;
    for (let k = 0; k < 4; k++) {
      c.beginPath();
      c.moveTo(len * (0.2 + k * 0.17), -2.5);
      c.lineTo(len * (0.24 + k * 0.17), 2.5);
      c.stroke();
    }
    c.restore();
  }
}
function succulent(c, x, y, r) {
  for (let ring = 0; ring < 3; ring++) {
    const n = 7 - ring;
    const rr = r * (1 - ring * 0.28);
    for (let k = 0; k < n; k++) {
      const a = -Math.PI + ((k + 0.5) / n) * Math.PI + (ring % 2) * 0.2;
      leaf(c, x, y, rr, rr * 0.42, a, ['#8fb8a0', '#a3c8b0', '#bcd9c2'][ring], { lw: 1.1, vein: false });
      if (ring === 0) {
        const tx = x + Math.cos(a) * rr * 0.96;
        const ty = y + Math.sin(a) * rr * 0.96;
        dotI(c, tx, ty, 1.4, 1.4, '#e09a9a');
      }
    }
  }
}
function peperomia(c, x, y, r) {
  for (let k = 0; k < 7; k++) {
    const a = -Math.PI / 2 + (k - 3) * 0.38 + rand(-0.1, 0.1);
    const len = r * rand(0.75, 1.05);
    const sx = x + Math.cos(a) * len * 0.45;
    const sy = y + Math.sin(a) * len * 0.45;
    stem(
      c,
      [
        [x, y],
        [sx, sy],
      ],
      '#6a8a50',
      1,
    );
    leaf(c, sx, sy, len * 0.62, len * 0.38, a, pick(['#5f8a4f', '#6f9a5a', '#4f7a44']), {
      kind: 'round',
      lw: 1.1,
    });
  }
}
function monstera(c, x, y, s, bg) {
  const leaves = [
    [-1.95, 40],
    [-1.35, 46],
    [-0.75, 42],
    [-2.45, 34],
    [-1.1, 30],
  ];
  leaves.forEach(([a, l], k) => {
    const L = l * s;
    const sx = x + Math.cos(a) * L * 0.55;
    const sy = y + Math.sin(a) * L * 0.55;
    stem(
      c,
      [
        [x, y],
        [x + Math.cos(a) * L * 0.3, y + Math.sin(a) * L * 0.35 - 4 * s],
        [sx, sy],
      ],
      '#5f7d4a',
      1.6,
    );
    leaf(c, sx, sy, L * 0.72, L * 0.42, a + (k % 2 ? 0.35 : -0.35), pick(['#4f7f47', '#5c8b50', '#457540']), {
      kind: 'heart',
      lw: 1.4,
      ribs: 3,
      split: true,
    });
  });
}
function fern(c, x, y, s) {
  for (let f = 0; f < 9; f++) {
    const a = -Math.PI / 2 + (f - 4) * 0.24;
    const L = (40 + rand(-6, 8)) * s;
    const bend = (f - 4) * 0.05;
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const aa = a + bend * t * 6;
      pts.push([x + Math.cos(aa) * L * t, y + Math.sin(aa) * L * t + t * t * L * 0.22]);
    }
    stem(c, pts, '#5f7d4a', 1);
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      const aa = Math.atan2(y1 - y0, x1 - x0);
      const sz = (1 - i / 9) * 9 * s + 3;
      [-1, 1].forEach((sd) =>
        leaf(c, x1, y1, sz, sz * 0.32, aa + sd * 1.05, pick(['#6f9a5a', '#7fa766', '#5f8a4f']), {
          lw: 0.9,
          vein: false,
        }),
      );
    }
  }
}

/* ---------- outdoor trees ---------- */
// foliage clump: scalloped outline, shaded underside, sunlit top, leaf texture
function clump(c, x, y, r, P, o = {}) {
  const n = 16;
  const ph = RNG() * 6;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = ph + (i / n) * Math.PI * 2;
    const rr = r * (1 + 0.12 * Math.sin(a * 5 + ph) + jit(0.07));
    pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.9]);
  }
  smooth(c, pts, true);
  c.fillStyle = o.col || P.leaf[0];
  c.fill();
  c.save();
  c.clip();
  c.fillStyle = P.shadow;
  c.globalAlpha = 0.55;
  c.beginPath();
  c.ellipse(x + r * 0.3, y + r * 0.45, r * 0.95, r * 0.7, 0, 0, 7);
  c.fill();
  c.fillStyle = P.light;
  c.globalAlpha = o.lightA ?? 0.55;
  c.beginPath();
  c.ellipse(x - r * 0.32, y - r * 0.42, r * 0.55, r * 0.38, -0.4, 0, 7);
  c.fill();
  c.globalAlpha = 0.5;
  c.strokeStyle = P.shadow;
  c.lineWidth = 1.1;
  c.lineCap = 'round';
  for (let k = 0; k < Math.round(r / 2.5); k++) {
    const ax = x + jit(r * 0.8);
    const ay = y + jit(r * 0.7);
    c.beginPath();
    c.arc(ax, ay, 2.6, 0.2, 2.6);
    c.stroke();
  }
  c.globalAlpha = 0.6;
  c.strokeStyle = P.light;
  for (let k = 0; k < Math.round(r / 4); k++) {
    const ax = x - r * 0.2 + jit(r * 0.5);
    const ay = y - r * 0.3 + jit(r * 0.4);
    c.beginPath();
    c.arc(ax, ay, 2.2, 3.4, 5.8);
    c.stroke();
  }
  c.restore();
  c.globalAlpha = 1;
  if (o.snow) {
    c.save();
    smooth(c, pts, true);
    c.clip();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.ellipse(x - r * 0.1, y - r * 0.82, r * 0.95, r * 0.42, 0, 0, 7);
    c.fill();
    c.restore();
  }
  smooth(c, pts, true);
  c.lineWidth = o.lw ?? 1.6;
  c.strokeStyle = INK;
  c.lineJoin = 'round';
  c.stroke();
}
function branch(c, x, y, ang, len, w, depth, P, snow) {
  if (depth <= 0 || len < 4) {
    return;
  }
  const x2 = x + Math.cos(ang) * len;
  const y2 = y + Math.sin(ang) * len;
  Ln(
    c,
    [
      [x, y],
      [x2, y2],
    ],
    w + 1.6,
    INK,
    0.3,
  );
  Ln(
    c,
    [
      [x, y],
      [x2, y2],
    ],
    w,
    P.trunk,
    0.3,
  );
  if (snow && w > 2.6 && Math.abs(Math.cos(ang)) > 0.35) {
    Ln(
      c,
      [
        [x + (x2 - x) * 0.15, y - w * 0.5 + (y2 - y) * 0.15],
        [x + (x2 - x) * 0.8, y2 - w * 0.5 - (y2 - y) * 0.2],
      ],
      w * 0.4,
      '#ffffff',
      0.2,
    );
  }
  const n = depth > 2 ? 2 : 2 + Math.round(RNG());
  for (let i = 0; i < n; i++) {
    branch(
      c,
      x2,
      y2,
      ang + (i - (n - 1) / 2) * 0.62 + jit(0.18),
      len * (0.68 + jit(0.06)),
      w * 0.68,
      depth - 1,
      P,
      snow,
    );
  }
}
function leafyTree(c, x, base, h, P) {
  const cy = base - h * 0.64;
  const R = h * 0.3;
  const tw = Math.max(5, h * 0.06);
  Pg(
    c,
    [
      [x - tw, base],
      [x - tw * 0.55, cy + R * 0.2],
      [x + tw * 0.55, cy + R * 0.2],
      [x + tw, base],
    ],
    P.trunk,
    { lw: 1.8, step: 20 },
  );
  Ln(
    c,
    [
      [x - tw * 0.2, base - 4],
      [x - tw * 0.1, cy + R * 0.5],
    ],
    1,
    'rgba(30,20,10,.35)',
    0.6,
  );
  branch(c, x, cy + R * 0.5, -Math.PI / 2 - 0.6, R * 0.6, tw * 0.5, 2, P, false);
  branch(c, x, cy + R * 0.5, -Math.PI / 2 + 0.6, R * 0.6, tw * 0.5, 2, P, false);
  const back = [
    [-0.55, 0.15, 0.55],
    [0.55, 0.1, 0.55],
    [0, -0.45, 0.6],
    [-0.3, -0.2, 0.5],
    [0.35, -0.25, 0.5],
  ];
  back.forEach(([dx, dy, r]) =>
    clump(c, x + dx * R, cy + dy * R, R * r, P, { col: P.leaf[2], lightA: 0.25 }),
  );
  const front = [
    [-0.38, 0.25, 0.42],
    [0.4, 0.3, 0.4],
    [0, 0.05, 0.46],
    [-0.1, -0.35, 0.38],
    [0.28, -0.1, 0.34],
  ];
  front.forEach(([dx, dy, r], k) => clump(c, x + dx * R, cy + dy * R, R * r, P, { col: P.leaf[k % 2] }));
}
function bareTree(c, x, base, h, P) {
  const tw = Math.max(4, h * 0.05);
  Pg(
    c,
    [
      [x - tw, base],
      [x - tw * 0.45, base - h * 0.45],
      [x + tw * 0.45, base - h * 0.45],
      [x + tw, base],
    ],
    P.trunk,
    { lw: 1.8, step: 20 },
  );
  for (let i = 0; i < 3; i++) {
    branch(c, x, base - h * 0.42, -Math.PI / 2 + (i - 1) * 0.55 + jit(0.1), h * 0.26, tw * 0.75, 4, P, true);
  }
}
function pineTree(c, x, base, h, P, snow) {
  const tiers = 5;
  const w0 = h * 0.3;
  Rr(c, x - h * 0.025, base - h * 0.14, h * 0.05, h * 0.15, 2, P.trunk, { lw: 1.5 });
  for (let t = 0; t < tiers; t++) {
    const f = t / tiers;
    const ty = base - h * 0.1 - f * h * 0.72;
    const w = w0 * (1 - f * 0.72);
    const th = h * 0.3;
    const pts = [[x, ty - th]];
    const teeth = 5;
    for (let k = 1; k <= teeth; k++) {
      const u = k / teeth;
      pts.push([x + w * u * 0.92 + jit(1), ty - th + th * u - (k < teeth ? th * 0.12 : 0)]);
      if (k < teeth) {
        pts.push([x + w * u * 0.8, ty - th + th * u + th * 0.05]);
      }
    }
    for (let k = teeth; k >= -teeth; k--) {
      const u = k / teeth;
      pts.push([x + w * u, ty + (Math.abs(k) % 2 ? 4 : 0) + jit(1)]);
    }
    for (let k = teeth; k >= 1; k--) {
      const u = k / teeth;
      if (k < teeth) {
        pts.push([x - w * u * 0.8, ty - th + th * u + th * 0.05]);
      }
      pts.push([x - w * u * 0.92 + jit(1), ty - th + th * u - (k < teeth ? th * 0.12 : 0)]);
    }
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.closePath();
    c.fillStyle = P.pine[t % P.pine.length];
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = P.shadow;
    c.globalAlpha = 0.45;
    c.fillRect(x, ty - th, w + 4, th + 6);
    c.fillRect(x - w - 4, ty - th * 0.25, w * 2 + 8, th * 0.3);
    c.fillStyle = P.light;
    c.globalAlpha = 0.4;
    c.beginPath();
    c.moveTo(x - 1, ty - th);
    c.lineTo(x - w * 0.55, ty - th * 0.3);
    c.lineTo(x - w * 0.2, ty - th * 0.3);
    c.closePath();
    c.fill();
    c.globalAlpha = 0.5;
    c.strokeStyle = P.shadow;
    c.lineWidth = 1;
    for (let k = 0; k < 6; k++) {
      const lx = x + jit(w * 0.7);
      const ly = ty - th * 0.4 + jit(th * 0.3);
      c.beginPath();
      c.moveTo(lx, ly);
      c.lineTo(lx + jit(4), ly + 5);
      c.stroke();
    }
    if (snow) {
      c.globalAlpha = 1;
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.moveTo(x, ty - th - 2);
      c.lineTo(x + w * 0.7, ty - th * 0.25);
      c.quadraticCurveTo(x + w * 0.3, ty - th * 0.42, x, ty - th * 0.5);
      c.quadraticCurveTo(x - w * 0.3, ty - th * 0.42, x - w * 0.7, ty - th * 0.25);
      c.closePath();
      c.fill();
    }
    c.restore();
    c.globalAlpha = 1;
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.closePath();
    c.lineWidth = 1.6;
    c.strokeStyle = INK;
    c.lineJoin = 'round';
    c.stroke();
  }
}
function grassTufts(c, y0, y1, n, col) {
  c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = rand(0, 1280);
    const y = rand(y0, y1);
    c.strokeStyle = col;
    c.lineWidth = 1.4;
    for (let k = 0; k < 4; k++) {
      c.beginPath();
      c.moveTo(x + k * 2, y);
      c.quadraticCurveTo(x + k * 2 + rand(-3, 3), y - 5, x + k * 2 + rand(-5, 5), y - rand(6, 11));
      c.stroke();
    }
  }
}
