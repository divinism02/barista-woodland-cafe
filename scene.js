/**
 * Draws the whole scene each frame.
 */

function drawTable(c, t) {
  S(2000 + t.i);
  const x = t.x;
  const y = t.y;
  c.save();
  c.translate(x, y);
  c.scale(t.pop, t.pop);
  c.translate(-x, -y);
  c.fillStyle = 'rgba(75,51,37,.16)';
  c.beginPath();
  c.ellipse(x, y + 92, 58, 10, 0, 0, 7);
  c.fill();
  Rr(c, x - 6, y + 8, 12, 82, 4, PAL.woodD, { lw: 2 });
  E(c, x, y + 90, 30, 7, PAL.woodD, { lw: 2 });
  E(c, x, y + 4, 66, 12, PAL.woodD, { lw: 2.4 });
  E(c, x, y, 66, 14, PAL.woodL, { lw: 2.4 });
  // tiny vase
  Pg(
    c,
    [
      [x - 34, y - 4],
      [x - 24, y - 4],
      [x - 22, y - 24],
      [x - 36, y - 24],
    ],
    '#86bfae',
    { lw: 1.8, step: 10 },
  );
  Ln(
    c,
    [
      [x - 29, y - 24],
      [x - 31, y - 40],
    ],
    1.8,
    PAL.moss,
  );
  E(c, x - 31, y - 43, 5, 5, pick(['#e9a7a2', '#f6dd8f', '#fbf3e2']), { lw: 1.4 });
  c.restore();
}
function drawChair(c, t) {
  S(2100 + t.i);
  const x = t.x;
  const y = t.y;
  Limb(
    c,
    [
      [x - 25, y - 8],
      [x - 27, y + 86],
    ],
    5,
    PAL.woodD,
  );
  Limb(
    c,
    [
      [x + 25, y - 8],
      [x + 27, y + 86],
    ],
    5,
    PAL.woodD,
  );
  Ln(
    c,
    [
      [x - 26, y + 54],
      [x + 26, y + 54],
    ],
    2.4,
    PAL.woodD,
    0.6,
  );
  Rr(c, x - 30, y - 104, 60, 74, 16, PAL.wood, { lw: 2.4 });
  Rr(c, x - 20, y - 94, 40, 52, 10, PAL.woodL, { lw: 1.6 });
  heart(c, x, y - 70, 0.8, '#e9a7a2');
}
// little legs dangling from the chair, swinging happily (or tapping when impatient)
function drawCritterLegs(c, cr, x, hipY, k, pose) {
  S(cr.seed + 3);
  const d = cr.d;
  const kick = pose.kick || 0;
  const ph = pose.kickPh || 0;
  [-1, 1].forEach((sd) => {
    const kx = x + sd * 13 * k;
    const ky = hipY - 6 * k;
    const sw = Math.sin(ph + sd * 1.3) * kick;
    const tap = sd === 1 ? pose.tap || 0 : 0;
    const fx = kx + sd * 3 * k + sw * 7 * k;
    const fy = hipY + 40 * k - Math.abs(sw) * 5 * k - tap * 7 * k;
    Limb(
      c,
      [
        [kx, ky],
        [(kx + fx) / 2 + sd * 2 * k, (ky + fy) / 2],
        [fx, fy - 5 * k],
      ],
      10 * k,
      cr.sweater === d.fur ? d.fur : d.fur,
    );
    E(c, fx + sd * 3 * k, fy, 10 * k, 6.5 * k, d.fur, { lw: 2 });
    Ln(
      c,
      [
        [fx + sd * 3 * k - 4 * k, fy + 1 * k],
        [fx + sd * 3 * k - 4 * k, fy + 4 * k],
      ],
      1.3,
    );
    Ln(
      c,
      [
        [fx + sd * 3 * k + 1 * k, fy + 1.5 * k],
        [fx + sd * 3 * k + 1 * k, fy + 5 * k],
      ],
      1.3,
    );
  });
}
const doorC = mk(130, 232);
const DOOR_OX = DOOR.x - 54 - 8;
const DOOR_OY = 262 - 12;
function drawDoor(c) {
  const w = 108;
  const h = FLOOR_Y - 262 + 4;
  const open = doorAng;
  const pw = w * (1 - open * 0.85);
  if (pw < 4) {
    return;
  }
  const d = doorC.getContext('2d');
  d.setTransform(1, 0, 0, 1, 0, 0);
  d.clearRect(0, 0, doorC.width, doorC.height);
  d.translate(8, 12);
  S(2201, true);
  const dpath = () => archPath(d, 0, 0, pw, h, w / 2);
  d.save();
  dpath();
  d.fillStyle = '#88a57a';
  d.fill();
  d.clip();
  {
    const g = d.createLinearGradient(0, 0, pw * 0.4, h);
    g.addColorStop(0, 'rgba(255,250,232,.3)');
    g.addColorStop(0.5, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(110,60,30,.18)');
    d.fillStyle = g;
    d.fillRect(-2, -2, pw + 4, h + 4);
  }
  if (pw > 30) {
    Rr(d, pw * 0.17, h * 0.52, pw * 0.66, h * 0.36, 6, '#7f9d72', { lw: 1.6, step: 20 });
  }
  E(d, pw - 13 * (pw / w) - 2, h * 0.5, 5, 5, '#f2c75a', { lw: 1.6 });
  // round window: a real hole in the door, so the outside scene shows through and lines up
  const cx = pw / 2;
  const cy = 68;
  const rx = 24 * (pw / w);
  const ry = 24;
  if (pw > 18) {
    d.save();
    d.globalCompositeOperation = 'destination-out';
    d.beginPath();
    d.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    d.fill();
    d.restore();
    d.save();
    d.beginPath();
    d.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    d.clip();
    d.fillStyle = 'rgba(215,238,248,.16)';
    d.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    Ln(
      d,
      [
        [cx - rx * 0.55, cy + ry * 0.35],
        [cx - rx * 0.1, cy - ry * 0.6],
      ],
      3,
      'rgba(255,255,255,.45)',
      0.4,
    );
    d.restore();
    Ln(
      d,
      [
        [cx, cy - ry],
        [cx, cy + ry],
      ],
      4,
      '#d9aa78',
      0.2,
    );
    Ln(
      d,
      [
        [cx - rx, cy],
        [cx + rx, cy],
      ],
      4,
      '#d9aa78',
      0.2,
    );
    Ln(
      d,
      [
        [cx, cy - ry],
        [cx, cy + ry],
      ],
      1.2,
      INK,
      0.2,
    );
    Ln(
      d,
      [
        [cx - rx, cy],
        [cx + rx, cy],
      ],
      1.2,
      INK,
      0.2,
    );
    d.lineWidth = 6;
    d.strokeStyle = '#d9aa78';
    d.beginPath();
    d.ellipse(cx, cy, rx + 2, ry + 2, 0, 0, Math.PI * 2);
    d.stroke();
    d.lineWidth = 1.8;
    d.strokeStyle = INK;
    d.beginPath();
    d.ellipse(cx, cy, rx + 5, ry + 5, 0, 0, Math.PI * 2);
    d.stroke();
    d.beginPath();
    d.ellipse(cx, cy, Math.max(1, rx - 1), ry - 1, 0, 0, Math.PI * 2);
    d.stroke();
  }
  d.restore();
  dpath();
  d.lineWidth = 2.4;
  d.strokeStyle = INK;
  d.lineJoin = 'round';
  d.stroke();
  c.drawImage(doorC, DOOR_OX, DOOR_OY);
}
// cup-local point -> world point, using the cup's position, rotation and scale
function localToWorld(cp, [lx, ly]) {
  const cs = Math.cos(cp.rot || 0);
  const sn = Math.sin(cp.rot || 0);
  const s = cp.s || 1;
  return { x: cp.x + (lx * cs - ly * sn) * s, y: cp.y + (lx * sn + ly * cs) * s };
}
// where the cup must sit so the lip touches the mouth
function sipPose(cp, head, k) {
  const mouth = { x: head.mx + 3 * k, y: head.my };
  if (cp.type === 'hot') {
    const rot = -0.55;
    const lip = [-23, -37]; // left edge of the rim, tipped toward the face
    const cs = Math.cos(rot);
    const sn = Math.sin(rot);
    return { rot, x: mouth.x - (lip[0] * cs - lip[1] * sn), y: mouth.y - (lip[0] * sn + lip[1] * cs) };
  }
  const rot = -0.12;
  const tip = [10, -90]; // top of the straw
  const cs = Math.cos(rot);
  const sn = Math.sin(rot);
  return { rot, x: mouth.x - (tip[0] * cs - tip[1] * sn), y: mouth.y - (tip[0] * sn + tip[1] * cs) };
}
const dl = [];
function drawScene(dt, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#3a2a20';
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(SC * DPR, 0, 0, SC * DPR, OX * DPR, OY * DPR);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  const f = G.mode === 'playing' || G.mode === 'ending' ? 1 - G.shiftTime / G.shiftLen : 0.15;
  drawSky(ctx, f, dt);
  ctx.drawImage(outC, 0, 0);
  drawWeather(ctx);
  ctx.drawImage(bgC, 0, 0);
  drawGlass(ctx, dt);
  // string-light glow
  LIGHTS.forEach((l, i) => {
    const a = 0.55 + 0.25 * Math.sin(t * 2 + i);
    ctx.globalAlpha = a * 0.35;
    dotI(ctx, l.x, l.y, 9, 9, '#fff3c0');
    ctx.globalAlpha = 1;
    S(3000 + i);
    E(ctx, l.x, l.y, 4.5, 5.5, l.col, { lw: 1.4 });
  });
  drawDoor(ctx);
  // seating area, sorted by depth
  dl.length = 0;
  tables.forEach((tb) => {
    if (!tb.active) {
      return;
    }
    dl.push({ y: tb.y - 40, f: () => drawChair(ctx, tb) });
    dl.push({ y: tb.y, f: () => drawTable(ctx, tb) });
  });
  for (const c of G.customers) {
    const k = c.s;
    const seated = c.sit > 0.5;
    if (seated) {
      const head = {};
      dl.push({
        y: c.seat.table.y - 1,
        f: () => {
          drawCritterLegs(ctx, c.cr, c.x, c.y, k, c.pose);
          Object.assign(head, drawCritter(ctx, c.cr, c.x, c.y, k, c.pose, true));
        },
      });
      dl.push({
        y: c.seat.table.y + 0.5,
        f: () => {
          let holds = null;
          if (c.cup && c.state !== 'leave') {
            const cp = c.cup;
            const dr = c.pose.drink;
            const rest = c.seat.cupPos;
            if (dr > 0.02) {
              // place the cup so its rim (hot) or straw tip (iced) touches the critter's lips
              const sip = sipPose(cp, head, k);
              cp.x = lerp(rest.x, sip.x, dr);
              cp.y = lerp(rest.y, sip.y, dr);
              cp.rot = sip.rot * dr;
              // hot: the right paw grips the handle; iced: both paws wrap around the glass
              holds =
                cp.type === 'hot'
                  ? { R: localToWorld(cp, [23, -22]) }
                  : { R: localToWorld(cp, [15, -26]), L: localToWorld(cp, [-15, -26]) };
              if (cp.type === 'hot') {
                cp.saucer = false;
                S(cp.seed);
                E(ctx, rest.x, rest.y - 3, 30, 6, '#fbf3e2', { lw: 2 });
              } // the saucer stays on the table
            } else {
              cp.x = rest.x;
              cp.y = rest.y;
              cp.rot = 0;
              cp.saucer = true;
            }
            drawCup(ctx, cp);
            if (cp.type === 'hot' && dr < 0.3) {
              wisps(ctx, cp.x, cp.y - 50, t, 0.8, 0.5 * (1 - dr / 0.3));
            }
          }
          drawCritterPaws(ctx, c.cr, c.x, c.seat.table.y, k, c.pose, head, holds);
        },
      });
    } else {
      dl.push({ y: c.y + 1, f: () => drawCritter(ctx, c.cr, c.x, c.y, k, c.pose, false) });
    }
  }
  dl.sort((a, b) => a.y - b.y).forEach((d) => d.f());
  // the barista and counter
  drawBaristaBody(ctx, t);
  drawBaristaArms(ctx, 'back');
  ctx.drawImage(counterC, 0, 0);
  drawGrinder(ctx);
  drawMachine(ctx);
  drawStacks(ctx);
  drawJar(ctx);
  drawRegister(ctx);
  drawPortafilter(ctx);
  drawStreams(ctx);
  if (st.cupObj && !flyers.some((f) => f.cup === st.cupObj)) {
    drawCup(ctx, st.cupObj);
    if (st.cupObj.type === 'hot' && st.shot) {
      wisps(ctx, st.cupObj.x, st.cupObj.y - 50, t, 0.9, 0.5);
    }
  }
  drawPitcher(ctx);
  drawFlyers(ctx);
  drawBaristaArms(ctx, 'front');
  if (st.pitcher) {
    wisps(ctx, pitcher.x, pitcher.y - 64, t, 0.8, 0.45);
  }
  drawParts(ctx);
  drawMood(ctx, t);
  ctx.globalCompositeOperation = 'multiply';
  ctx.drawImage(paperC, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.restore();
}
