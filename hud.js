/**
 * Ticket panel, prompts and top bar.
 */

function flashPrompt(text) {
  const p = $('prompt');
  p.innerHTML = ICON.warn + ' ' + text;
  p.classList.add('flash');
  clearTimeout(flashPrompt._t);
  flashPrompt._t = setTimeout(() => {
    p.classList.remove('flash');
    flashPrompt._t = null;
    refreshUI();
  }, 1500);
}
function nextStepFor(order) {
  if (!order) {
    return null;
  }
  if (cupMismatch(order)) {
    return 'trash';
  }
  const steps = DRINKS[order].steps;
  for (const s of steps) {
    if (!stepDone(s)) {
      return s;
    }
  }
  return null;
}
function stepDone(s) {
  switch (s) {
    case 'hot':
      return st.cup === 'hot';
    case 'iced':
      return st.cup === 'iced';
    case 'grind':
      return st.ground || st.shot;
    case 'shot':
      return st.shot;
    case 'steam':
      return st.pitcher === 'steamed' || st.milk === 'steamed';
    case 'foam':
      return st.pitcher === 'foam' || st.milk === 'foam';
    case 'pour':
      return !!st.milk;
    case 'ice':
      return st.ice;
    case 'water':
      return st.water;
    case 'serve':
      return false;
  }
  return false;
}
function refreshUI() {
  if (!$('actions').children.length) {
    return;
  }
  const sel = G.selected && G.selected.state === 'waiting' ? G.selected : null;
  const next = nextStepFor(sel?.order);
  ACTIONS.forEach((a) => {
    const b = a.btn;
    if (!b) {
      return;
    }
    b.classList.toggle('hidden', !a.vis());
    b.classList.toggle('off', !!a.why());
    b.classList.toggle('next', a.id === next && !G.busy);
    b.classList.toggle('new', G.newActions.has(a.id));
  });
  $('actions').classList.toggle('busy', G.busy);
  // ticket panel
  const tb = $('tBody');
  if (!sel) {
    tb.innerHTML = `<div class="t-empty">${G.customers.length ? 'Waiting on drinks… click an order bubble to take a ticket.' : G.lastCall ? 'Last call! Finishing up…' : 'No tickets yet. Customers will arrive soon. You can grind beans or steam milk while you wait.'}</div>`;
  } else {
    const d = DRINKS[sel.order];
    const mism = cupMismatch(sel.order);
    tb.innerHTML = `<div class="t-drink">${drinkSVG(sel.order, 44)}<div><div class="nm">${d.name}</div><div class="pr">${money(d.price)} + tip</div></div></div>
      <ul class="t-steps">${d.steps
        .map((s) => {
          const done = stepDone(s);
          const isNext = s === next;
          const a = ACTIONS.find((x) => x.id === s);
          return `<li class="${done ? 'done' : ''} ${isNext ? 'next' : ''}"><span class="ck">${done ? ICON.check : isNext ? ICON.arrow : ICON.dot}</span>${a.icon} ${a.label}<kbd>${a.key}</kbd></li>`;
        })
        .join('')}</ul>
      ${mism ? `<div class="t-warn">This cup doesn't match the ticket. Trash it (X).</div>` : ''}`;
  }
  const parts = [];
  if (st.cup) {
    parts.push(st.cup === 'hot' ? 'Hot cup' : 'Iced glass');
  }
  if (st.ice) {
    parts.push('ice');
  }
  if (st.ground && !st.shot) {
    parts.push('(grounds ready)');
  }
  if (st.shot) {
    parts.push('espresso');
  }
  if (st.water) {
    parts.push('hot water');
  }
  if (st.milk) {
    parts.push(st.milk === 'foam' ? 'milk foam' : 'steamed milk');
  }
  $('tCup').innerHTML =
    `<b>Your cup:</b> ${parts.length ? parts.join(' · ') : '(none)'} · <b>Pitcher:</b> ${st.pitcher ? (st.pitcher === 'foam' ? 'frothed foam' : 'steamed milk') : 'cold milk'}`;
  // prompt
  if (!flashPrompt._t) {
    let txt;
    if (meter.active) {
      txt = 'Press STOP or Space when the needle is in the green!';
    } else if (G.busy) {
      txt = 'Working…';
    } else if (!sel) {
      txt = G.customers.some((c) => c.state === 'served')
        ? 'Drink on its way! Get ready for the next order.'
        : G.customers.length
          ? 'Customers are settling in…'
          : 'Waiting for customers…';
    } else if (next) {
      const a = ACTIONS.find((x) => x.id === next);
      txt = `Next: ${STEP_TEXT[next]}. Click “${a.label}” (${a.key})`;
    } else {
      txt = 'Serve it!';
    }
    $('prompt').textContent = txt;
  }
}
function refreshHud() {
  $('hDay').textContent = G.day;
  $('hScore').textContent = G.score;
  $('hCoins').textContent = money(G.coins);
  $('hCombo').textContent = 'x' + Math.max(1, G.combo);
  $('hRep').innerHTML = Array.from({ length: 5 }, (_, i) => (i < G.rep ? ICON.heart : ICON.heartOff)).join(
    '',
  );
  $('hTime').style.width = (100 * G.shiftTime) / G.shiftLen + '%';
  $('hTimeLbl').textContent = G.lastCall ? 'Last call' : `Shift · ${Math.ceil(G.shiftTime)}s`;
}
function pulseCombo() {
  const b = $('hComboBox');
  b.classList.remove('pop');
  void b.offsetWidth;
  b.classList.add('pop');
}
function bumpCoinsHud() {
  refreshHud();
}
