/**
 * Game loop and startup. Must load last.
 */

let last = performance.now();
let hudT = 0;
let boilT = 0;
let ambT = 0;
G.dtMax = 0.05;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(G.dtMax || 0.05, (now - last) / 1000);
  last = now;
  G.clock += dt;
  const t = G.clock;
  boilT += dt;
  if (boilT > 0.17) {
    boilT = 0;
    BOIL = (BOIL + 1) % 3;
  }
  updateAnims(dt);
  updateMeter(dt);
  if (G.mode === 'playing') {
    if (!G.lastCall) {
      G.shiftTime = Math.max(0, G.shiftTime - dt);
      G.spawnTimer -= dt;
      if (G.spawnTimer <= 0) {
        G.spawnTimer = spawnCustomer() ? spawnInterval() : 1.0;
      }
      if (G.shiftTime <= 0) {
        G.lastCall = true;
        showBanner('Last Call!', 'Serve everyone still waiting', 2.2);
        refreshUI();
      }
    } else if (G.customers.length === 0 && !G.busy && !meter.active) {
      G.endTimer += dt;
      if (G.endTimer > 1.0) {
        endShift();
      }
    }
    autoSelect();
  } else if (G.mode === 'ending') {
    G.overTimer -= dt;
    if (G.overTimer <= 0) {
      gameOver();
    }
  }
  for (const c of [...G.customers]) {
    c.update(dt, t);
  }
  doorOpen = Math.max(0, doorOpen - dt);
  doorAng += ((doorOpen > 0 ? 1 : 0) - doorAng) * (1 - Math.exp(-dt * 6));
  updateBarista(dt, t);
  ambT += dt;
  if (ambT > 0.35) {
    ambT = 0;
    if (Math.random() < 0.5) {
      puff(245 + rand(-40, 40), 282, 0.5);
    }
  }
  updateParts(dt);
  updateWeather(dt);
  hudT += dt;
  if (hudT > 0.1 && (G.mode === 'playing' || G.mode === 'ending')) {
    hudT = 0;
    refreshHud();
  }
  drawScene(dt, t);
  updateBubbles();
}
async function boot() {
  try {
    if (document.fonts && document.fonts.load) {
      await Promise.race([
        document.fonts.load(`20px "Patrick Hand"`),
        new Promise((r) => setTimeout(r, 1500)),
      ]);
    }
  } catch (e) {}
  buildOutside();
  buildBg();
  buildCounter();
  buildPaper();
  setActiveTables(2, false);
  requestAnimationFrame(frame);
}
boot();
