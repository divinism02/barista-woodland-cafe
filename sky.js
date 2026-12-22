/**
 * Sky, falling weather, window glass and room lighting.
 */

const SKY = [
  ['#cfe6f2', '#fbe6c8'],
  ['#a9d3ec', '#e8f4f0'],
  ['#9fb6dc', '#f8c79a'],
  ['#7f78b0', '#f4a07e'],
];
const clouds = Array.from({ length: 6 }, (_, i) => ({
  x: rand(0, W),
  y: rand(70, 200),
  s: rand(0.6, 1.1),
  v: rand(4, 9),
  seed: 100 + i,
}));
function mixHex(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const r = lerp(pa >> 16, pb >> 16, t) | 0;
  const g = lerp((pa >> 8) & 255, (pb >> 8) & 255, t) | 0;
  const bl = lerp(pa & 255, pb & 255, t) | 0;
  return `rgb(${r},${g},${bl})`;
}
const STARS = Array.from({ length: 70 }, () => ({
  x: rand(0, W),
  y: rand(20, 260),
  r: rand(0.8, 2),
  ph: rand(0, 6),
}));
function drawSky(c, f, dt) {
  let top;
  let bot;
  if (WEATHER === 'sunny') {
    const k = clamp(f, 0, 0.999) * (SKY.length - 1);
    const i = Math.floor(k);
    const t = k - i;
    top = mixHex(SKY[i][0], SKY[i + 1][0], t);
    bot = mixHex(SKY[i][1], SKY[i + 1][1], t);
  } else if (WEATHER === 'rainy') {
    top = mixHex('#8f9ba8', '#7d8796', f);
    bot = mixHex('#c6ccd0', '#b4b8c4', f);
  } else if (WEATHER === 'winter') {
    top = mixHex('#c9d9e6', '#b9c6dc', f);
    bot = mixHex('#eef3f6', '#f2e2d8', f);
  } else {
    top = mixHex('#1d2445', '#141a36', f);
    bot = mixHex('#3c4274', '#2f3664', f);
  }
  const g = c.createLinearGradient(0, 40, 0, FLOOR_Y);
  g.addColorStop(0, top);
  g.addColorStop(1, bot);
  c.fillStyle = g;
  c.fillRect(0, 0, W, FLOOR_Y + 4);
  if (WEATHER === 'night') {
    STARS.forEach((s) => {
      c.globalAlpha = 0.5 + 0.5 * Math.sin(G.clock * 2 + s.ph);
      dotI(c, s.x, s.y, s.r, s.r, '#fff8e0');
    });
    c.globalAlpha = 1;
    const mx = lerp(320, 1180, f);
    const my = lerp(120, 90, Math.sin(f * Math.PI));
    c.globalAlpha = 0.25;
    dotI(c, mx, my, 44, 44, '#fff3c8');
    c.globalAlpha = 1;
    E(c, mx, my, 22, 22, '#fff3c8', { lw: 1.8, shade: false });
    dotI(c, mx - 6, my - 4, 4, 3.5, 'rgba(200,190,150,.6)');
    dotI(c, mx + 7, my + 6, 3, 2.6, 'rgba(200,190,150,.6)');
  } else if (WEATHER !== 'rainy') {
    E(
      c,
      lerp(300, 1200, f),
      lerp(110, 230, f),
      24,
      24,
      WEATHER === 'winter' ? '#fff6dc' : f > 0.6 ? '#f7b27a' : '#fbe39a',
      { lw: 1.8, shade: false },
    );
  }
  const cc =
    WEATHER === 'rainy'
      ? '#aeb6bf'
      : WEATHER === 'night'
        ? '#454c78'
        : WEATHER === 'winter'
          ? '#f7fafc'
          : '#fffaf0';
  const n = WEATHER === 'rainy' ? clouds.length : 4;
  for (let i = 0; i < n; i++) {
    const cl = clouds[i];
    cl.x += cl.v * dt * (WEATHER === 'rainy' ? 1.6 : 1);
    if (cl.x > W + 140) {
      cl.x = -140;
    }
    S(cl.seed);
    const s2 = cl.s * (WEATHER === 'rainy' ? 1.5 : 1);
    E(c, cl.x, cl.y, 34 * s2, 14 * s2, cc, { lw: 1.6 });
    E(c, cl.x + 22 * s2, cl.y - 8 * s2, 22 * s2, 14 * s2, cc, { lw: 1.6 });
    E(c, cl.x - 20 * s2, cl.y - 4 * s2, 18 * s2, 11 * s2, cc, { lw: 1.6 });
  }
}
// falling weather (drawn behind the wall, so it only shows through the windows and door)
const wx = [];
function updateWeather(dt) {
  if (WEATHER === 'rainy') {
    for (let i = 0; i < Math.round(260 * dt); i++) {
      wx.push({ x: rand(-80, W + 40), y: rand(-20, 40), vx: -70, vy: rand(650, 850), l: rand(10, 18) });
    }
  } else if (WEATHER === 'winter') {
    {
      const n = Math.floor(70 * dt) + (Math.random() < (70 * dt) % 1 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        wx.push({
          x: rand(-40, W + 40),
          y: -10,
          vx: rand(-12, 12),
          vy: rand(28, 60),
          r: rand(2.2, 4.4),
          ph: rand(0, 6),
        });
      }
    }
  } else if (WEATHER === 'night') {
    if (wx.length < 16 && Math.random() < dt * 2) {
      wx.push({
        x: rand(0, W),
        y: rand(300, 460),
        vx: rand(-10, 10),
        vy: rand(-6, 6),
        ph: rand(0, 6),
        fly: true,
        life: rand(5, 9),
      });
    }
  }
  for (let i = wx.length - 1; i >= 0; i--) {
    const p = wx[i];
    if (p.fly) {
      p.life -= dt;
      p.ph += dt;
      p.x += (p.vx + Math.sin(p.ph * 1.3) * 12) * dt;
      p.y += (p.vy + Math.cos(p.ph) * 8) * dt;
      if (p.life <= 0) {
        wx.splice(i, 1);
      }
      continue;
    }
    if (p.r) {
      p.ph += dt;
      p.x += (p.vx + Math.sin(p.ph * 1.5) * 14) * dt;
    } else {
      p.x += p.vx * dt;
    }
    p.y += p.vy * dt;
    if (p.y > FLOOR_Y + 10) {
      wx.splice(i, 1);
    }
  }
}
function drawWeather(c) {
  if (WEATHER === 'rainy') {
    c.strokeStyle = 'rgba(240,248,255,.6)';
    c.lineWidth = 1.6;
    c.lineCap = 'round';
    c.beginPath();
    for (const p of wx) {
      c.moveTo(p.x, p.y);
      c.lineTo(p.x - p.l * 0.09, p.y - p.l);
    }
    c.stroke();
  } else if (WEATHER === 'winter') {
    for (const p of wx) {
      dotI(c, p.x, p.y, p.r, p.r, '#ffffff');
      c.lineWidth = 0.8;
      c.strokeStyle = 'rgba(120,140,160,.5)';
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, 7);
      c.stroke();
    }
  } else if (WEATHER === 'night') {
    for (const p of wx) {
      const a = 0.5 + 0.5 * Math.sin(p.ph * 4);
      c.globalAlpha = a * 0.35;
      dotI(c, p.x, p.y, 7, 7, '#e8ff9a');
      c.globalAlpha = a;
      dotI(c, p.x, p.y, 2, 2, '#f4ffc0');
    }
    c.globalAlpha = 1;
  }
}
// rain drops sliding on the glass, frost in the corners
const drops = Array.from({ length: 18 }, () => ({
  w: Math.floor(rand(0, 3)),
  u: Math.random(),
  v: Math.random(),
  sp: rand(10, 40),
  r: rand(1.6, 3),
}));
function drawGlass(c, dt) {
  if (WEATHER !== 'rainy' && WEATHER !== 'winter') {
    return;
  }
  c.save();
  c.beginPath();
  WINDOWS.forEach((w) => {
    const p = archPts(w.x, w.y, w.w, w.h);
    c.moveTo(p[0][0], p[0][1]);
    p.forEach((q) => c.lineTo(q[0], q[1]));
    c.closePath();
  });
  c.clip();
  if (WEATHER === 'rainy') {
    drops.forEach((d) => {
      d.v += (d.sp * dt) / 200;
      if (d.v > 1) {
        d.v = 0;
        d.u = Math.random();
        d.w = Math.floor(rand(0, 3));
      }
      const w = WINDOWS[d.w];
      const x = w.x + d.u * w.w;
      const y = w.y + d.v * w.h;
      c.strokeStyle = 'rgba(255,255,255,.35)';
      c.lineWidth = d.r * 0.8;
      c.beginPath();
      c.moveTo(x, y - (18 * d.r) / 2);
      c.lineTo(x, y);
      c.stroke();
      dotI(c, x, y, d.r, d.r * 1.2, 'rgba(240,250,255,.75)');
      c.lineWidth = 0.8;
      c.strokeStyle = 'rgba(75,51,37,.35)';
      c.beginPath();
      c.ellipse(x, y, d.r, d.r * 1.2, 0, 0, 7);
      c.stroke();
    });
  } else {
    WINDOWS.forEach((w) => {
      [
        [w.x, w.y + w.h],
        [w.x + w.w, w.y + w.h],
      ].forEach(([x, y]) => {
        const g = c.createRadialGradient(x, y, 2, x, y, w.w * 0.45);
        g.addColorStop(0, 'rgba(255,255,255,.85)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g;
        c.fillRect(w.x, w.y, w.w, w.h);
      });
    });
  }
  c.restore();
}
// whole-room lighting for the chosen weather
function drawMood(c, t) {
  if (WEATHER === 'sunny') {
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.07;
    c.fillStyle = '#fff2c0';
    WINDOWS.forEach((w) => {
      c.beginPath();
      c.moveTo(w.x + 10, w.y + 40);
      c.lineTo(w.x + w.w - 10, w.y + 40);
      c.lineTo(w.x + w.w + 120, FLOOR_Y + 220);
      c.lineTo(w.x + 60, FLOOR_Y + 220);
      c.closePath();
      c.fill();
    });
  } else if (WEATHER === 'rainy') {
    c.globalCompositeOperation = 'multiply';
    c.globalAlpha = 0.32;
    c.fillStyle = '#a9b6cc';
    c.fillRect(0, 0, W, H);
  } else if (WEATHER === 'winter') {
    c.globalCompositeOperation = 'multiply';
    c.globalAlpha = 0.22;
    c.fillStyle = '#d4e0f0';
    c.fillRect(0, 0, W, H);
  } else {
    c.globalCompositeOperation = 'multiply';
    c.globalAlpha = 0.9;
    c.fillStyle = '#43437e';
    c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 1;
    const glow = (x, y, r, col) => {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    };
    glow(430, 200, 430, 'rgba(255,165,80,.26)');
    glow(1030, 330, 330, 'rgba(255,165,80,.16)');
    glow(700, 420, 180, 'rgba(255,190,120,.12)');
    LIGHTS.forEach((l, i) => glow(l.x, l.y, 52, `rgba(255,215,140,${0.24 + 0.08 * Math.sin(t * 2 + i)})`));
  }
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
}
