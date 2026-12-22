/**
 * Order bubbles, floating text and flying coins.
 */

function drinkSVG(type, s = 40) {
  const cup = (fill, extra = '') =>
    `<svg viewBox="0 0 48 48" width="${s}" height="${s}"><ellipse cx="24" cy="41" rx="17" ry="3.5" fill="#e4dccd"/><path d="M10 18h26l-2.5 17c-.4 2.6-2.4 4-5 4h-11c-2.6 0-4.6-1.4-5-4z" fill="#fff" stroke="#cdbfa8" stroke-width="1.2"/><path d="M36 22c6 0 6 9 0 9" fill="none" stroke="#cdbfa8" stroke-width="3"/><ellipse cx="23" cy="18" rx="13" ry="3" fill="${fill}"/>${extra}</svg>`;
  switch (type) {
    case 'espresso':
      return `<svg viewBox="0 0 48 48" width="${s}" height="${s}"><ellipse cx="24" cy="41" rx="14" ry="3" fill="#e4dccd"/><path d="M14 25h20l-2 10c-.4 2.2-2 3.5-4 3.5h-8c-2 0-3.6-1.3-4-3.5z" fill="#fff" stroke="#cdbfa8" stroke-width="1.2"/><path d="M34 27c4.5 0 4.5 7 0 7" fill="none" stroke="#cdbfa8" stroke-width="2.5"/><ellipse cx="24" cy="25" rx="10" ry="2.4" fill="#3b1d0e"/><path d="M20 20c-2-3 2-4 0-8M27 20c-2-3 2-4 0-8" stroke="#c8b8a4" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`;
    case 'latte':
      return cup(
        '#c49a6c',
        `<path d="M23 20.5c-3-1.5-3.5-3.5-1.5-3.8 1-.1 1.4.6 1.5 1 .1-.4.5-1.1 1.5-1 2 .3 1.5 2.3-1.5 3.8z" fill="#fbf3e4"/>`,
      );
    case 'cappuccino':
      return cup(
        '#b98957',
        `<path d="M10 18c0-6 26-6 26 0z" fill="#fbf5ea" stroke="#e2d6c4"/><circle cx="20" cy="14.5" r="1" fill="#b98957"/><circle cx="26" cy="15" r=".8" fill="#b98957"/>`,
      );
    case 'americano':
      return cup(
        '#3d2010',
        `<path d="M18 12c-2-3 2-4 0-8M24 12c-2-3 2-4 0-8M30 12c-2-3 2-4 0-8" stroke="#c8b8a4" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
      );
    case 'iced':
      return `<svg viewBox="0 0 48 48" width="${s}" height="${s}"><path d="M29 2l-4 18" stroke="#3f8f3a" stroke-width="2.5" stroke-linecap="round"/><path d="M13 10h22l-3 30c-.2 1.6-1.6 2.6-3 2.6H19c-1.4 0-2.8-1-3-2.6z" fill="#e9f3fb" stroke="#b8cfdf" stroke-width="1.2"/><path d="M14.6 20h18.8l-2 19.5c-.2 1.2-1 1.8-2 1.8H18.6c-1 0-1.8-.6-2-1.8z" fill="#4a2512"/><rect x="17" y="19" width="6" height="6" rx="1.5" fill="#dff0ff" opacity=".85" transform="rotate(-12 20 22)"/><rect x="24.5" y="22" width="6" height="6" rx="1.5" fill="#dff0ff" opacity=".85" transform="rotate(14 27 25)"/></svg>`;
  }
  return '';
}

function makeBubble(c) {
  const el = document.createElement('div');
  el.className = 'bubble';
  el.style.display = 'none';
  el.innerHTML = `<div class="b-tag">YOUR TICKET</div><div class="b-main">${drinkSVG(c.order, 40)}<div class="b-name">${DRINKS[c.order].name}</div></div><div class="b-pat"><i></i></div>`;
  $('bubbles').appendChild(el);
  const pat = el.querySelector('.b-pat i');
  const main = el.querySelector('.b-main');
  const patBox = el.querySelector('.b-pat');
  el.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    selectCustomer(c);
  });
  return {
    el,
    pat,
    emote: null,
    setEmote(em) {
      this.emote = em;
      main.innerHTML = `<div class="b-emote">${em}</div>`;
      patBox.style.display = 'none';
      el.classList.remove('impatient', 'mid', 'sel');
    },
  };
}
function updateBubbles() {
  for (const c of G.customers) {
    const b = c.bubble;
    const show =
      c.state === 'waiting' || c.state === 'served' || (b.emote && ['happy', 'angry'].includes(c.state));
    if (!show) {
      b.el.style.display = 'none';
      continue;
    }
    const hp = c.headPos();
    const s = toScreen(hp.x, hp.y - 6);
    b.el.style.display = 'block';
    b.el.style.transform = `translate(${s.x}px,${s.y}px) translate(-50%,-100%) scale(${clamp(SC * 1.05, 0.62, 1.15)}) rotate(${Math.sin(c.ph) * 2}deg)`;
    if (!b.emote) {
      const r = clamp(c.pat / c.patMax, 0, 1);
      b.pat.style.width = r * 100 + '%';
      b.el.classList.toggle('impatient', r < 0.25 && c.state === 'waiting');
      b.el.classList.toggle('mid', r >= 0.25 && r < 0.5);
      b.el.classList.toggle('sel', G.selected === c);
      b.el.classList.toggle('served', c.state === 'served');
      b.el.style.zIndex = G.selected === c ? 5 : 1;
    }
  }
}
function floatText(w, html, cls = '') {
  const s = toScreen(w.x, w.y);
  const d = document.createElement('div');
  d.className = 'floater ' + cls;
  d.innerHTML = html;
  d.style.left = s.x + 'px';
  d.style.top = s.y + 'px';
  $('floaters').appendChild(d);
  setTimeout(() => d.remove(), 2100);
}
function flyCoins(from, amount) {
  const n = clamp(Math.round(amount / 1.5), 2, 5);
  for (let i = 0; i < n; i++) {
    const f = { kind: 'coin', x: from.x, y: from.y, seed: i };
    flyers.push(f);
    const fx = from.x;
    const fy = from.y;
    const tx = JAR.x + rand(-8, 8);
    const ty = TOP - 74;
    const delay = i * 0.12;
    animate(
      1.0 + delay,
      (e, p) => {
        const t = clamp(p * (1 + delay) - delay, 0, 1);
        const kk = Ease.inOut(t);
        f.x = lerp(fx, tx, kk);
        f.y = lerp(fy, ty, kk) - Math.sin(Math.PI * kk) * 180;
        f.spin = t * 14;
      },
      Ease.linear,
    ).then(() => {
      flyers.splice(flyers.indexOf(f), 1);
      jarCoins += amount / n;
      Sfx.coin();
      if (i === n - 1) {
        bumpCoinsHud();
      }
    });
  }
  regDisplay = amount;
  animate(0.25, (e) => (drawerO.o = e), Ease.out)
    .then(() => wait(0.5))
    .then(() => animate(0.3, (e) => (drawerO.o = 1 - e)));
}
function drawFlyers(c) {
  for (const f of flyers) {
    S(f.seed || 1);
    if (f.kind === 'coin') {
      const w = Math.abs(Math.cos(f.spin || 0)) * 9 + 2;
      E(c, f.x, f.y, w, 9, '#f2c75a', { lw: 1.8 });
    } else if (f.kind === 'ice') {
      c.save();
      c.translate(f.x, f.y);
      c.rotate(f.rot || 0);
      Rr(c, -7, -7, 14, 14, 3, '#e8f6ff', { lw: 1.6, shade: false });
      c.restore();
    } else if (f.kind === 'cup') {
      drawCup(c, f.cup);
    }
  }
}
