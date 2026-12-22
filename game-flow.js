/**
 * Orders, shifts, summary, shop, next day and game over.
 */

function selectCustomer(c) {
  if (G.mode !== 'playing') {
    return;
  }
  if (c.state !== 'waiting') {
    return;
  }
  if (G.selected !== c) {
    G.selected = c;
    Sfx.ui();
    refreshUI();
    baristaSay(pick(['Coming right up!', 'On it!', 'One ' + DRINKS[c.order].name + ', got it!']));
  }
}
function autoSelect() {
  if (G.selected && G.selected.state === 'waiting') {
    return;
  }
  const w = G.customers.filter((c) => c.state === 'waiting').sort((a, b) => a.waitStart - b.waitStart);
  const prev = G.selected;
  G.selected = w[0] || null;
  if (prev !== G.selected) {
    refreshUI();
    if (G.selected) {
      baristaSay(
        pick(['Coming right up!', 'Next up: ' + DRINKS[G.selected.order].name + '!', 'Hi there! One sec…']),
      );
    }
  }
}
function spawnCustomer() {
  const free = seats.filter((s) => s.table.active && !s.customer);
  if (!free.length) {
    return false;
  }
  const pool = unlockedDrinks();
  const weights = pool.map(
    (k) => ({ espresso: 1, latte: 1.3, iced: 1.1, cappuccino: 1.3, americano: 1.1 })[k],
  );
  let r = Math.random() * weights.reduce((a, b) => a + b, 0);
  let order = pool[0];
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) {
      order = pool[i];
      break;
    }
  }
  G.customers.push(new Customer(pick(free), order));
  setTimeout(() => Sfx.bell(), 300);
  return true;
}
function loseRep() {
  G.rep = Math.max(0, G.rep - 1);
  refreshHud();
  if (G.rep <= 0 && G.mode === 'playing') {
    G.mode = 'ending';
    G.overTimer = 1.6;
  }
}

function showBanner(big, sub = '', dur = 2.2) {
  $('bannerBig').textContent = big;
  $('bannerSub').textContent = sub;
  const b = $('banner');
  b.classList.add('show');
  clearTimeout(showBanner._t);
  showBanner._t = setTimeout(() => b.classList.remove('show'), dur * 1000);
}
function startGame() {
  Sfx.init();
  clearWorld();
  Object.assign(G, { day: 1, score: 0, coins: 0, totalEarned: 0, rep: 5, combo: 0, bestCombo: 0 });
  G.upg = { brew: 0, tables: 0, music: 0, jar: 0 };
  G.paint = 'sage';
  G.paintsOwned = new Set(['sage']);
  buildBg();
  buildCounter();
  jarCoins = 0;
  setCoinPile(0);
  setActiveTables(2, false);
  $('scrStart').classList.add('hidden');
  $('scrOver').classList.add('hidden');
  $('scrSummary').classList.add('hidden');
  G.camT = G.mode === 'start' ? 0 : 1;
  startDay();
}
function startDay() {
  G.shiftLen = Math.min(150, 90 + G.day * 10);
  G.shiftTime = G.shiftLen;
  G.lastCall = false;
  G.spawnTimer = 1.2;
  G.endTimer = 0;
  G.combo = 0;
  G.stats = { served: 0, missed: 0, perfect: 0, bestCombo: 0, earned: 0, score: 0 };
  const newDrinks = Object.entries(DRINKS).filter(([k, d]) => d.day === G.day && G.day > 1);
  newDrinks.forEach(([k]) => {
    if (k === 'cappuccino') {
      G.newActions.add('foam');
    }
    if (k === 'americano') {
      G.newActions.add('water');
    }
  });
  drawMenu();
  G.mode = 'playing';
  $('hud').classList.remove('hidden');
  buildActionBar();
  refreshUI();
  refreshHud();
  showBanner(
    `Day ${G.day}`,
    newDrinks.length
      ? `New on the menu: ${newDrinks.map(([k, d]) => d.name).join(', ')}!`
      : WEATHER_LINE[WEATHER],
    2.6,
  );
}
function endShift() {
  G.mode = 'summary';
  G.coins += 0; // coins are added as earned
  const s = G.stats;
  const best = Number(store.get('barista2d_high', '0'));
  if (G.score > best) {
    store.set('barista2d_high', String(G.score));
  }
  $('sumTitle').textContent = `Day ${G.day} Complete!`;
  $('sumStats').innerHTML = [
    ['Served', s.served],
    ['Missed', s.missed],
    ['Perfect drinks', s.perfect],
    ['Best combo', 'x' + s.bestCombo],
    ['Tips earned', money(s.earned)],
    ['Score', G.score],
  ]
    .map(([l, v]) => `<div><b>${v}</b><span>${l}</span></div>`)
    .join('');
  $('btnNext').textContent = `Open Day ${G.day + 1}`;
  renderUpgrades();
  $('scrSummary').classList.remove('hidden');
  $('hud').classList.add('hidden');
  Sfx.chime();
}
function renderPaints() {
  const box = $('paintPick');
  box.innerHTML = '';
  PAINTS.forEach((pt) => {
    const owned = G.paintsOwned.has(pt.id);
    const on = G.paint === pt.id;
    const b = document.createElement('button');
    b.className = 'paint' + (on ? ' on' : '') + (owned ? '' : ' locked');
    b.title = owned ? `Paint the café ${pt.name}` : `Buy ${pt.name} paint for ${money(pt.cost)}`;
    b.innerHTML = `<span class="sw" style="background:linear-gradient(${pt.wall} 0 50%,${pt.wain} 50% 100%)"></span><span class="pn">${pt.name}</span><span class="pp">${on ? 'Using' : owned ? 'Owned' : money(pt.cost)}</span>`;
    if (!owned && G.coins < pt.cost) {
      b.disabled = true;
    }
    b.addEventListener('click', () => {
      if (!G.paintsOwned.has(pt.id)) {
        if (G.coins < pt.cost) {
          return;
        }
        G.coins -= pt.cost;
        jarCoins = Math.max(0, jarCoins - pt.cost);
        G.paintsOwned.add(pt.id);
        Sfx.chime();
      } else {
        Sfx.ui();
      }
      G.paint = pt.id;
      buildBg();
      buildCounter();
      renderUpgrades();
    });
    box.appendChild(b);
  });
}
function renderUpgrades() {
  $('sumWallet').textContent = `Wallet: ${money(G.coins)}`;
  renderPaints();
  $('sumUpg').innerHTML = '';
  UPGRADES.forEach((u) => {
    const lvl = G.upg[u.id];
    const max = u.costs.length;
    const cost = u.costs[lvl];
    const d = document.createElement('div');
    d.className = 'upg';
    d.innerHTML = `<div class="ui">${u.icon}</div><div class="un">${u.name}</div><div class="ud">${u.desc}</div><div class="pips">${u.costs.map((_, i) => `<i class="${i < lvl ? 'on' : ''}"></i>`).join('')}</div>`;
    const b = document.createElement('button');
    if (lvl >= max) {
      b.textContent = 'MAXED';
      b.disabled = true;
    } else {
      b.textContent = `Buy · ${money(cost)}`;
      b.disabled = G.coins < cost;
    }
    b.addEventListener('click', () => {
      if (G.coins < cost || lvl >= max) {
        return;
      }
      G.coins -= cost;
      G.upg[u.id]++;
      jarCoins = Math.max(0, jarCoins - cost);
      setCoinPile(jarCoins);
      if (u.id === 'tables') {
        setActiveTables(2 + G.upg.tables, true);
      }
      Sfx.chime();
      renderUpgrades();
      const cards = $('sumUpg').children;
      const idx = UPGRADES.indexOf(u);
      cards[idx]?.classList.add('bought');
    });
    d.appendChild(b);
    $('sumUpg').appendChild(d);
  });
}
function nextDay() {
  $('scrSummary').classList.add('hidden');
  G.day++;
  G.rep = Math.min(5, G.rep + 1);
  startDay();
}
function gameOver() {
  G.mode = 'over';
  meter.active = false;
  $('meter').classList.add('hidden');
  const best = Math.max(Number(store.get('barista2d_high', '0')), G.score);
  store.set('barista2d_high', String(best));
  $('overStats').innerHTML = [
    ['Final score', G.score],
    ['Reached day', G.day],
    ['Best combo', 'x' + G.bestCombo],
    ['Total earned', money(G.totalEarned || 0)],
  ]
    .map(([l, v]) => `<div><b>${v}</b><span>${l}</span></div>`)
    .join('');
  $('hsOver').textContent = `High score: ${best}`;
  $('hud').classList.add('hidden');
  $('scrOver').classList.remove('hidden');
}
function clearWorld() {
  G.runToken = (G.runToken || 0) + 1;
  anims.length = 0;
  meter.active = false;
  $('meter').classList.add('hidden');
  [...G.customers].forEach((c) => c.remove());
  G.customers = [];
  seats.forEach((s) => (s.customer = null));
  resetDrink();
  st.pitcher = null;
  streams.length = 0;
  flyers.length = 0;
  parts.length = 0;
  Object.assign(pf, { x: PF_HOME.x, y: PF_HOME.y, grounds: 0 });
  Object.assign(pitcher, { x: PITCHER_REST.x, y: PITCHER_REST.y, rot: 0, foam: 0 });
  bar.x = 425;
  leadHand = null;
  Object.assign(handL, REST_L, { active: false });
  Object.assign(handR, REST_R, { active: false });
  Object.assign(vis.L, REST_L, { vx: 0, vy: 0 });
  Object.assign(vis.R, REST_R, { vx: 0, vy: 0 });
  drawerO.o = 0;
  machine.led = 0;
  machine.shake = 0;
  grinder.shake = 0;
  G.busy = false;
  G.selected = null;
  G.newActions = new Set();
  $('floaters').innerHTML = '';
}
