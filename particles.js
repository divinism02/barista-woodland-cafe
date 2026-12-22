/**
 * Steam puffs, sparkles, hearts.
 */

const parts = [];
function emit(o) {
  const p = Object.assign(
    {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 1,
      r: 6,
      grow: 1,
      col: '#ffffff',
      a: 0.7,
      g: 0,
      kind: 'puff',
      rot: 0,
      vr: 0,
    },
    o,
  );
  p.max = p.life;
  parts.push(p);
}
function puff(x, y, str = 1) {
  emit({
    x: x + rand(-4, 4),
    y,
    vx: rand(-8, 8),
    vy: -rand(30, 50) * str,
    life: rand(1, 1.6),
    r: rand(4, 7) * str,
    grow: 2.2,
    a: 0.55,
  });
}
function sparkle(x, y, n = 16, col = '#f6dd8f') {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = rand(40, 150);
    emit({
      kind: 'star',
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s - 60,
      g: 160,
      life: rand(0.6, 1.1),
      r: rand(4, 7),
      col,
      a: 1,
      vr: rand(-6, 6),
    });
  }
}
function hearts(x, y, n = 4) {
  for (let i = 0; i < n; i++) {
    emit({
      kind: 'heart',
      x: x + rand(-20, 20),
      y,
      vx: rand(-15, 15),
      vy: -rand(40, 70),
      life: rand(1.1, 1.6),
      r: rand(0.8, 1.2),
      col: pick(['#e9a7a2', '#f08a8a', '#f5b8c0']),
      a: 1,
    });
  }
}
function updateParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life -= dt;
    if (p.life <= 0) {
      parts.splice(i, 1);
      continue;
    }
    p.vy += p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= Math.exp(-dt * 1.2);
    p.rot += p.vr * dt;
  }
}
function drawParts(c) {
  for (const p of parts) {
    const t = 1 - p.life / p.max;
    const a = p.a * (t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85);
    c.globalAlpha = Math.max(0, a);
    if (p.kind === 'puff') {
      const r = p.r * (1 + p.grow * t);
      c.fillStyle = p.col;
      c.beginPath();
      c.arc(p.x, p.y, r, 0, 7);
      c.fill();
      c.lineWidth = 1.2;
      c.strokeStyle = 'rgba(75,51,37,.35)';
      c.stroke();
    } else if (p.kind === 'star') {
      star(c, p.x, p.y, p.r, p.col, p.rot);
    } else if (p.kind === 'heart') {
      heart(c, p.x, p.y, p.r, p.col);
    } else if (p.kind === 'dot') {
      c.fillStyle = p.col;
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, 7);
      c.fill();
    }
  }
  c.globalAlpha = 1;
}
function wisps(c, x, y, t, s = 1, a = 0.55) {
  c.globalAlpha = a;
  for (let k = 0; k < 2; k++) {
    const ox = x + (k - 0.5) * 10 * s;
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const yy = y - i * 7 * s;
      pts.push([ox + Math.sin(t * 3 + i * 0.9 + k * 2) * 4 * s, yy]);
    }
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts) {
      c.lineTo(p[0], p[1]);
    }
    c.lineCap = 'round';
    c.lineWidth = 2.4 * s;
    c.strokeStyle = 'rgba(255,255,255,.95)';
    c.stroke();
    c.lineWidth = 0.9;
    c.strokeStyle = 'rgba(75,51,37,.4)';
    c.stroke();
  }
  c.globalAlpha = 1;
}
