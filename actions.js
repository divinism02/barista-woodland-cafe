/**
 * Barista actions (grind, pull shot, steam, serve...) and the action bar.
 */

const ACTIONS = [
  {
    id: 'hot',
    icon: ICON.hot,
    label: 'Hot Cup',
    key: '1',
    vis: () => true,
    why: () => (st.cup ? 'You already have a cup out' : null),
    run: () => actCup('hot'),
  },
  {
    id: 'iced',
    icon: ICON.iced,
    label: 'Iced Glass',
    key: '2',
    vis: () => true,
    why: () => (st.cup ? 'You already have a cup out' : null),
    run: () => actCup('iced'),
  },
  {
    id: 'ice',
    icon: ICON.ice,
    label: 'Add Ice',
    key: '3',
    vis: () => true,
    why: () => (st.cup !== 'iced' ? 'Ice goes in an iced glass' : st.ice ? 'Already iced' : null),
    run: actIce,
  },
  {
    id: 'grind',
    icon: ICON.grind,
    label: 'Grind',
    key: '4',
    vis: () => true,
    why: () => (st.ground ? 'Beans are already ground' : st.shot ? 'Shot already pulled' : null),
    run: actGrind,
  },
  {
    id: 'shot',
    icon: ICON.shot,
    label: 'Pull Shot',
    key: '5',
    vis: () => true,
    why: () =>
      !st.cup
        ? 'Grab a cup first'
        : !st.ground
          ? 'Grind the beans first'
          : st.shot
            ? 'Shot already pulled'
            : null,
    run: actShot,
  },
  {
    id: 'steam',
    icon: ICON.steam,
    label: 'Steam Milk',
    key: '6',
    vis: () => true,
    why: () => (st.pitcher ? 'Pitcher is already full. Pour it or trash it' : null),
    run: () => actSteam('steamed'),
  },
  {
    id: 'foam',
    icon: ICON.foam,
    label: 'Froth Foam',
    key: '7',
    vis: () => DRINKS.cappuccino.day <= G.day,
    why: () => (st.pitcher ? 'Pitcher is already full. Pour it or trash it' : null),
    run: () => actSteam('foam'),
  },
  {
    id: 'pour',
    icon: ICON.pour,
    label: 'Pour Milk',
    key: '8',
    vis: () => true,
    why: () =>
      !st.pitcher
        ? 'Steam some milk first'
        : !st.cup
          ? 'Grab a cup first'
          : !st.shot
            ? 'Pull the espresso shot first'
            : st.milk
              ? 'Already has milk'
              : null,
    run: actPour,
  },
  {
    id: 'water',
    icon: ICON.water,
    label: 'Hot Water',
    key: '9',
    vis: () => DRINKS.americano.day <= G.day,
    why: () => (!st.cup ? 'Grab a cup first' : st.water ? 'Already topped up' : null),
    run: actWater,
  },
  {
    id: 'trash',
    icon: ICON.trash,
    label: 'Trash',
    key: 'X',
    vis: () => true,
    why: () => (!st.cup && !st.pitcher ? 'Nothing to trash' : null),
    run: actTrash,
  },
  {
    id: 'serve',
    icon: ICON.serve,
    label: 'Serve',
    key: '⏎',
    vis: () => true,
    why: () =>
      !st.cup
        ? 'Make a drink first'
        : !st.shot
          ? 'The cup is empty. Pull a shot!'
          : !G.selected || G.selected.state !== 'waiting'
            ? "Click a customer's order bubble first"
            : null,
    run: actServe,
  },
];
const KEYMAP = {
  1: 'hot',
  2: 'iced',
  3: 'ice',
  4: 'grind',
  5: 'shot',
  6: 'steam',
  7: 'foam',
  8: 'pour',
  9: 'water',
  x: 'trash',
  backspace: 'trash',
  delete: 'trash',
  enter: 'serve',
  s: 'serve',
};

function buildActionBar() {
  const bar = $('actions');
  bar.innerHTML = '';
  ACTIONS.forEach((a) => {
    const b = document.createElement('button');
    b.className = 'act' + (a.id === 'serve' ? ' serve' : '');
    b.dataset.id = a.id;
    b.innerHTML = `<kbd>${a.key}</kbd><span class="ic">${a.icon}</span><span class="lb">${a.label}</span>`;
    b.addEventListener('click', () => runAction(a.id));
    a.btn = b;
    bar.appendChild(b);
  });
}
async function runAction(id) {
  if (G.mode !== 'playing' || meter.active) {
    return;
  }
  const a = ACTIONS.find((x) => x.id === id);
  if (!a || !a.vis()) {
    return;
  }
  if (G.busy) {
    return;
  }
  const why = a.why();
  if (why) {
    flashPrompt(why);
    Sfx.err();
    a.btn.classList.remove('wobble');
    void a.btn.offsetWidth;
    a.btn.classList.add('wobble');
    return;
  }
  if (G.newActions.has(id)) {
    G.newActions.delete(id);
  }
  Sfx.ui();
  G.busy = true;
  const myId = (G.actId = (G.actId || 0) + 1);
  refreshUI();
  const token = G.runToken;
  try {
    await a.run();
  } catch (e) {
    console.error(e);
  }
  if (token !== G.runToken) {
    return;
  }
  if (G.actId === myId) {
    G.busy = false;
    refreshUI();
  }
}

const ACTION_SPEED = () => speedMul();
async function actCup(type) {
  const S_ = speedMul();
  const src = type === 'hot' ? CUPS : GLASSES;
  await moveTo(handR, src.x + 22, src.y - 60, 0.25 * S_);
  const cup = makeCup(type);
  cup.x = src.x;
  cup.y = src.y - 34;
  st.cupObj = cup;
  st.cup = null;
  Sfx.clink();
  await Promise.all([
    moveTo(cup, WORK.x, WORK.y, 0.45 * S_),
    moveTo(handR, WORK.x + 26, WORK.y - 24, 0.45 * S_),
  ]);
  Sfx.clink();
  st.cup = type;
  handsRest();
}
async function actIce() {
  const S_ = speedMul();
  const cup = st.cupObj;
  for (let i = 0; i < 3; i++) {
    await moveTo(handR, ICE.x, ICE.y - 52, 0.16 * S_);
    const f = { kind: 'ice', x: ICE.x, y: ICE.y - 52, rot: 0, seed: 30 + i };
    flyers.push(f);
    moveTo(handR, WORK.x + 30, WORK.y - 80, 0.3 * S_);
    const fx = f.x;
    const fy = f.y;
    const tx = WORK.x + rand(-4, 4);
    const ty = WORK.y - 20 - i * 14;
    await animate(0.34 * S_, (e) => {
      f.x = lerp(fx, tx, e);
      f.y = lerp(fy, ty, e) - Math.sin(Math.PI * e) * 70;
      f.rot = e * 5;
    });
    flyers.splice(flyers.indexOf(f), 1);
    Sfx.ice();
    cup.ice = i + 1;
  }
  st.ice = true;
  cup.straw = true;
  handsRest();
}
async function actGrind() {
  const S_ = speedMul();
  await moveTo(handR, pf.x + 44, pf.y + 22, 0.25 * S_);
  Sfx.clunk();
  await Promise.all([
    moveTo(pf, PF_GR.x, PF_GR.y, 0.45 * S_),
    moveTo(handR, PF_GR.x + 44, PF_GR.y + 22, 0.45 * S_),
  ]);
  const stop = Sfx.grind();
  await animate(
    1.1 * S_,
    (e) => {
      grinder.shake = Math.sin(G.clock * 90) * 2;
      pf.grounds = e;
      if (Math.random() < 0.8) {
        emit({
          kind: 'dot',
          x: GR_SPOUT.x + rand(-3, 3),
          y: GR_SPOUT.y + 4,
          vx: rand(-6, 6),
          vy: rand(40, 80),
          g: 300,
          life: 0.22,
          r: rand(1.4, 2.4),
          col: '#5a3a26',
          a: 1,
        });
      }
    },
    Ease.linear,
  );
  grinder.shake = 0;
  stop();
  await moveTo(handL, PF_GR.x, PF_GR.y - 40, 0.18);
  await moveTo(handL, PF_GR.x, PF_GR.y - 14, 0.1);
  Sfx.clunk();
  moveTo(handL, REST_L.x, REST_L.y, 0.25);
  await Promise.all([
    moveTo(pf, PF_HOME.x, PF_HOME.y, 0.45 * S_),
    moveTo(handR, PF_HOME.x + 44, PF_HOME.y + 22, 0.45 * S_),
  ]);
  Sfx.clunk();
  st.ground = true;
  handsRest();
}
async function actShot() {
  const S_ = speedMul();
  const cup = st.cupObj;
  await moveTo(handL, SHOT_BTN.x + 6, SHOT_BTN.y + 8, 0.25 * S_);
  machine.led = 1;
  handsRest(0.3);
  const stop = Sfx.brew();
  // an iced glass fills most of the way (coffee over ice); a good stop lands around 85–90% full
  const base = cup.fill;
  const amt = cup.type === 'hot' ? 0.65 : 1.35;
  const cap = cup.type === 'hot' ? 1 : 0.92;
  cup.col = cup.type === 'hot' ? DCOL.espresso : DCOL.iced;
  const s1 = { x: WORK.x - 5, y0: 400, y1: WORK.y - 30, col: '#6b3a20', w: 2.4, seed: 1 };
  const s2 = { x: WORK.x + 5, y0: 400, y1: WORK.y - 30, col: '#6b3a20', w: 2.4, seed: 2 };
  streams.push(s1, s2);
  const q = await runMeter('Pull the shot! Stop in the green', ZONES.shot, (f) => {
    cup.fill = Math.min(cap, base + f * amt);
    const top = cup.type === 'hot' ? WORK.y - 37 : WORK.y - 2 - 60 * cup.fill;
    s1.y1 = s2.y1 = top;
    machine.gauge = 0.15 + f * 0.7;
    machine.shake = Math.sin(G.clock * 70) * 0.8;
    if (Math.random() < 0.25) {
      puff(WORK.x, 398, 0.6);
    }
  });
  streams.length = 0;
  stop();
  machine.shake = 0;
  machine.gauge = 0.15;
  machine.led = 0;
  pf.grounds = 0;
  st.shot = true;
  st.ground = false;
  st.q.push(q);
  Sfx.clink();
}
async function actSteam(kind) {
  const S_ = speedMul();
  await moveTo(handR, pitcher.x + 30, pitcher.y - 30, 0.22 * S_);
  await Promise.all([
    moveTo(pitcher, PITCHER_WAND.x, PITCHER_WAND.y, 0.4 * S_),
    moveTo(handR, PITCHER_WAND.x + 30, PITCHER_WAND.y - 30, 0.4 * S_),
  ]);
  const stop = Sfx.hiss(kind === 'foam' ? 4200 : 3000);
  const q = await runMeter(
    kind === 'foam' ? 'Froth the foam! Stop in the green' : 'Steam the milk! Stop in the green',
    kind === 'foam' ? ZONES.foam : ZONES.steam,
    (f) => {
      pitcher.foam = f * (kind === 'foam' ? 1 : 0.45);
      for (let i = 0; i < 2; i++) {
        puff(341, 392, 1.2);
      }
      pitcher.x = PITCHER_WAND.x + Math.sin(G.clock * 60) * 1.2;
      handR.x = pitcher.x + 30;
    },
  );
  stop();
  st.pitcher = kind;
  st.q.push(q);
  await Promise.all([
    moveTo(pitcher, PITCHER_REST.x, PITCHER_REST.y, 0.4 * S_),
    moveTo(handR, PITCHER_REST.x + 30, PITCHER_REST.y - 30, 0.4 * S_),
  ]);
  handsRest();
}
async function actPour() {
  const S_ = speedMul();
  const cup = st.cupObj;
  await moveTo(handR, pitcher.x + 30, pitcher.y - 30, 0.22 * S_);
  const ax = WORK.x + 34;
  const ay = WORK.y - 52;
  await Promise.all([moveTo(pitcher, ax, ay, 0.45 * S_), moveTo(handR, ax + 30, ay - 30, 0.45 * S_)]);
  await animate(0.25 * S_, (e) => (pitcher.rot = -e * 0.9));
  const stop = Sfx.pour();
  const kind = st.pitcher;
  const base = cup.fill;
  const from = cup.col;
  const to = kind === 'foam' ? DCOL.cappuccino : DCOL.latte;
  const sm = { x: WORK.x + 6, y0: ay - 46, y1: WORK.y - 36, col: '#fffaf0', w: 4, seed: 3 };
  streams.push(sm);
  const f0 = pitcher.foam;
  const q = await runMeter('Pour! Stop when the cup is nearly full', ZONES.pour, (f) => {
    cup.fill = Math.min(1, base + f * (1 - base));
    cup.col = mixHex(from, to, Math.min(1, f * 1.6));
    pitcher.foam = f0 * (1 - f);
  });
  streams.length = 0;
  stop();
  if (cup.type === 'hot') {
    if (kind === 'foam') {
      cup.foam = true;
    } else {
      cup.art = true;
    }
  }
  st.milk = kind;
  st.pitcher = null;
  st.q.push(q);
  pitcher.foam = 0;
  await animate(0.2 * S_, (e) => (pitcher.rot = -0.9 * (1 - e)));
  await Promise.all([
    moveTo(pitcher, PITCHER_REST.x, PITCHER_REST.y, 0.4 * S_),
    moveTo(handR, PITCHER_REST.x + 30, PITCHER_REST.y - 30, 0.4 * S_),
  ]);
  handsRest();
}
async function actWater() {
  const S_ = speedMul();
  const cup = st.cupObj;
  await moveTo(handL, SHOT_BTN.x + 6, SHOT_BTN.y + 8, 0.25 * S_);
  const stop = Sfx.pour();
  const base = cup.fill;
  const from = cup.col;
  const sw = { x: WORK.x, y0: 400, y1: WORK.y - 36, col: '#d8ecf4', w: 3, seed: 4 };
  streams.push(sw);
  await animate(
    1.0 * S_,
    (e) => {
      cup.fill = Math.min(0.98, base + e * 0.4);
      cup.col = mixHex(from, DCOL.americano, e);
      if (Math.random() < 0.3) {
        puff(WORK.x, WORK.y - 44, 0.5);
      }
    },
    Ease.linear,
  );
  streams.length = 0;
  stop();
  st.water = true;
  handsRest();
}
async function actTrash() {
  const S_ = speedMul();
  if (st.cupObj) {
    const cup = st.cupObj;
    resetDrink();
    await moveTo(handR, cup.x + 26, cup.y - 24, 0.2 * S_);
    const fx = cup.x;
    const fy = cup.y;
    flyers.push({ kind: 'cup', cup });
    await animate(
      0.55 * S_,
      (e) => {
        cup.x = fx + e * 90;
        cup.y = fy - Math.sin(Math.PI * e) * 70 + e * e * 260;
        cup.rot = e * 3;
      },
      Ease.linear,
    );
    flyers.splice(
      flyers.findIndex((f) => f.cup === cup),
      1,
    );
    Sfx.clunk();
  } else if (st.pitcher) {
    st.pitcher = null;
    await moveTo(handR, pitcher.x + 30, pitcher.y - 30, 0.2 * S_);
    await animate(0.35 * S_, (e) => {
      pitcher.rot = -Math.sin(Math.PI * e) * 1.1;
      pitcher.foam = 0.4 * (1 - e);
    });
    pitcher.foam = 0;
    Sfx.pour()();
  }
  handsRest();
}
async function actServe() {
  const S_ = speedMul();
  const c = G.selected;
  const cup = st.cupObj;
  const correct = matchesOrder(c.order);
  const quality = [...st.q];
  c.setState('served');
  resetDrink();
  baristaSay(pick(['Order up!', 'Here you go!', 'Enjoy!', 'One ' + DRINKS[c.order].name + '!']), true);
  baristaMood('happy', 1.0);
  flyers.push({ kind: 'cup', cup });
  await moveTo(handR, cup.x - 26, cup.y - 18, 0.2 * S_);
  Sfx.clink();
  const sx = cup.x;
  await Promise.all([
    animate(
      0.3 * S_,
      (e) => {
        cup.x = lerp(sx, sx + 110, e);
        handR.x = cup.x - 26;
      },
      Ease.in,
    ),
  ]);
  handsRest(0.3);
  G.busy = false;
  refreshUI();
  const s2 = cup.x;
  await animate(
    0.85,
    (e) => {
      cup.x = lerp(s2, SLIDE_END.x, e);
    },
    Ease.out,
  );
  if (c.state !== 'served') {
    flyers.splice(
      flyers.findIndex((f) => f.cup === cup),
      1,
    );
    return;
  }
  const fx = cup.x;
  const fy = cup.y;
  const to = c.seat.cupPos;
  await animate(
    0.75,
    (e) => {
      cup.x = lerp(fx, to.x, e);
      cup.y = lerp(fy, to.y, e) - Math.sin(Math.PI * e) * 170;
      cup.rot = Math.sin(e * Math.PI * 2) * 0.3;
    },
    Ease.inOut,
  );
  cup.rot = 0;
  Sfx.clink();
  flyers.splice(
    flyers.findIndex((f) => f.cup === cup),
    1,
  );
  if (c.state !== 'served') {
    return;
  }
  c.receive(cup, correct, quality);
}
function matchesOrder(order) {
  const s = DRINKS[order].sig;
  return (
    st.cup === s.cup &&
    st.shot === s.shot &&
    (st.milk || null) === s.milk &&
    !!st.ice === s.ice &&
    !!st.water === s.water
  );
}
function cupMismatch(order) {
  if (!st.cup) {
    return false;
  }
  const s = DRINKS[order].sig;
  return st.cup !== s.cup || (st.milk && st.milk !== s.milk) || (st.ice && !s.ice) || (st.water && !s.water);
}
