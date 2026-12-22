/**
 * Mouse, keyboard, buttons and start-screen pickers.
 */

cv.addEventListener('pointerdown', (e) => {
  if (meter.active) {
    stopMeter();
    return;
  }
  if (G.mode !== 'playing') {
    return;
  }
  const w = toWorld(e.clientX, e.clientY);
  let best = null;
  let bd = 1e9;
  for (const c of G.customers) {
    const hp = c.headPos();
    const k = c.s;
    const cx = c.x;
    const cy = hp.y + 60 * k;
    const d = Math.hypot((w.x - cx) / (40 * k), (w.y - cy) / (70 * k));
    if (d < 1 && d < bd) {
      bd = d;
      best = c;
    }
  }
  if (best) {
    selectCustomer(best);
  }
});
cv.addEventListener('pointermove', (e) => {
  if (G.mode !== 'playing') {
    cv.style.cursor = '';
    return;
  }
  const w = toWorld(e.clientX, e.clientY);
  const over = G.customers.some((c) => {
    const hp = c.headPos();
    const k = c.s;
    return Math.hypot((w.x - c.x) / (40 * k), (w.y - hp.y - 60 * k) / (70 * k)) < 1 && c.state === 'waiting';
  });
  cv.style.cursor = over ? 'pointer' : '';
});
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (e.target && e.target.tagName === 'INPUT') {
    if (k === 'enter') {
      e.preventDefault();
      e.target.blur();
    }
    return;
  }
  if (k === 'm') {
    toggleMute();
    return;
  }
  if (e.code === 'Space') {
    e.preventDefault();
    if (meter.active) {
      stopMeter();
    }
    return;
  }
  if (G.mode !== 'playing') {
    if (k === 'enter') {
      if (!$('scrStart').classList.contains('hidden')) {
        $('btnStart').click();
      } else if (!$('scrSummary').classList.contains('hidden')) {
        $('btnNext').click();
      } else if (!$('scrOver').classList.contains('hidden')) {
        $('btnRestart2').click();
      }
    }
    return;
  }
  if (k === 'tab' || k === 'q' || k === 'e') {
    e.preventDefault();
    const w = G.customers.filter((c) => c.state === 'waiting');
    if (w.length) {
      const i = w.indexOf(G.selected);
      selectCustomer(w[(i + (k === 'q' ? -1 : 1) + w.length) % w.length]);
    }
    return;
  }
  const id = KEYMAP[k];
  if (id) {
    e.preventDefault();
    runAction(id);
  }
});
function toggleMute() {
  Sfx.init();
  Music.init();
  const m = Sfx.toggle();
  $('btnMute').innerHTML = m ? ICON.mute : ICON.sound;
}
$('btnMute').innerHTML = Sfx.muted ? ICON.mute : ICON.sound;
$('logoStart').innerHTML = ICON.logo;
$('logoOver').innerHTML = ICON.spilled;
$('btnMute').addEventListener('click', toggleMute);
$('btnStart').addEventListener('click', () => {
  Music.init();
  startGame();
});
$('btnNext').addEventListener('click', nextDay);
// going back to Day 1 returns to the start screen, so the player can pick a barista, vibe and weather again
function backToStart() {
  clearWorld();
  G.mode = 'start';
  G.day = 1;
  G.score = 0;
  G.coins = 0;
  G.rep = 5;
  G.paint = 'sage';
  G.paintsOwned = new Set(['sage']);
  buildBg();
  buildCounter();
  setActiveTables(2, false);
  jarCoins = 0;
  $('hud').classList.add('hidden');
  $('scrSummary').classList.add('hidden');
  $('scrOver').classList.add('hidden');
  const hs = Number(store.get('barista2d_high', '0'));
  $('hsStart').textContent = hs > 0 ? `High score: ${hs}` : '';
  document.querySelectorAll('.vibeIn').forEach((i) => (i.value = VIBE));
  drawCharPortraits();
  setBarista(BARISTA);
  $('scrStart').classList.remove('hidden');
  Sfx.ui();
}
$('btnRestart1').addEventListener('click', backToStart);
$('btnRestart2').addEventListener('click', backToStart);
$('hsStart').textContent =
  Number(store.get('barista2d_high', '0')) > 0 ? `High score: ${store.get('barista2d_high', '0')}` : '';
window.addEventListener('resize', resize);
resize();
const MODE_LABEL = { sunny: 'Sunny', rainy: 'Rainy', winter: 'Winter', night: 'Night' };
function setWeather(m) {
  WEATHER = m;
  store.set('barista2d_weather', m);
  wx.length = 0;
  if (outC) {
    buildOutside();
  }
  document.querySelectorAll('.modes .mode').forEach((b) => b.classList.toggle('on', b.dataset.m === m));
  Music.setWeather(m);
  if (typeof drawCharPortraits === 'function') {
    drawCharPortraits();
  }
}
document.querySelectorAll('.modes .mode').forEach((b) => {
  const m = b.dataset.m;
  b.innerHTML = `${ICON['w_' + m]}<span>${MODE_LABEL[m]}</span>`;
  b.classList.toggle('on', m === WEATHER);
  b.addEventListener('click', () => {
    Sfx.init();
    Sfx.ui();
    setWeather(m);
  });
});
// barista picker: a little live portrait of each
function setBarista(who) {
  BARISTA = who;
  store.set('barista2d_char', who);
  document.querySelectorAll('.char').forEach((b) => b.classList.toggle('on', b.dataset.c === who));
}
function drawCharPortrait(b) {
  const who = b.dataset.c;
  const cvs = b.querySelector('canvas');
  const g = cvs.getContext('2d');
  const O = OUTFIT(who);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, cvs.width, cvs.height);
  g.scale(1.15, 1.15);
  S(1001, true);
  g.save();
  g.beginPath();
  g.rect(0, 0, 101, 101);
  g.clip();
  E(g, 50, 118, 40, 26, O.shirt, { lw: 2.2 });
  if (O.scarf) {
    Rr(g, 26, 88, 48, 13, 6, O.scarf, { lw: 2 });
  }
  drawBaristaHead(g, 50, 58, who, { lookX: 0, blink: false, mood: 'idle', mouthV: 0.7, outfit: O });
  g.restore();
}
function drawCharPortraits() {
  document.querySelectorAll('.char').forEach(drawCharPortrait);
}
document.querySelectorAll('.char').forEach((b) => {
  const who = b.dataset.c;
  const cvs = document.createElement('canvas');
  cvs.width = 116;
  cvs.height = 116;
  b.appendChild(cvs);
  drawCharPortrait(b);
  const l = document.createElement('span');
  l.textContent = BARISTAS[who].name;
  b.appendChild(l);
  b.classList.toggle('on', who === BARISTA);
  b.addEventListener('click', () => {
    Sfx.init();
    Sfx.ui();
    setBarista(who);
  });
});
// today's vibe: typed by the player, shown on the counter's chalk sign
function setVibe(v) {
  VIBE = (v || '').replace(/\s+/g, ' ').trim().slice(0, 16) || 'cozy vibes';
  store.set('barista2d_vibe', VIBE);
  document.querySelectorAll('.vibeIn').forEach((i) => {
    if (i !== document.activeElement) {
      i.value = VIBE;
    }
  });
  if (counterC) {
    buildCounter();
  }
}
document.querySelectorAll('.vibeIn').forEach((i) => {
  i.value = VIBE;
  i.addEventListener('input', () => setVibe(i.value));
  i.addEventListener('blur', () => {
    i.value = VIBE;
  });
  i.addEventListener('focus', () => i.select());
});
$('ticket').addEventListener('click', (e) => {
  if (e.target.closest('.t-head')) {
    $('ticket').classList.toggle('min');
    Sfx.ui();
  }
});
document.addEventListener('visibilitychange', () => {
  last = performance.now();
});
