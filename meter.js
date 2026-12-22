/**
 * The timing-bar mini game.
 */

const meter = { active: false, v: 0, speed: 40, zone: null, onTick: null, resolve: null };
function runMeter(label, base, onTick) {
  const widen = 1;
  const c = (base[0] + base[1]) / 2;
  const hw = ((base[1] - base[0]) / 2) * widen;
  const phw = hw * 0.36;
  meter.zone = { a: clamp(c - hw, 3, 97), b: clamp(c + hw, 3, 97), pa: c - phw, pb: c + phw };
  meter.v = 0;
  meter.speed = 40 * (1 + 0.12 * G.upg.brew);
  meter.onTick = onTick;
  meter.active = true;
  $('meterLabel').textContent = label;
  $('meterFb').textContent = '';
  const z = $('meterZone').style;
  const p = $('meterPerfect').style;
  z.left = meter.zone.a + '%';
  z.width = meter.zone.b - meter.zone.a + '%';
  p.left = meter.zone.pa + '%';
  p.width = meter.zone.pb - meter.zone.pa + '%';
  $('meter').classList.remove('hidden');
  onTick(0);
  return new Promise((res) => (meter.resolve = res));
}
function stopMeter() {
  if (!meter.active) {
    return;
  }
  meter.active = false;
  const v = meter.v;
  const z = meter.zone;
  let q;
  let txt;
  let col;
  if (v >= z.pa && v <= z.pb) {
    q = 2;
    txt = 'PERFECT!';
    col = '#8fe08a';
    Sfx.perfect();
    baristaMood('cheer', 1.1);
    if (Math.random() < 0.5) {
      baristaSay(pick(['Nailed it!', 'Beautiful!', 'Perfect!', 'Oh yeah!']));
    }
  } else if (v >= z.a && v <= z.b) {
    q = 1;
    txt = 'Good';
    col = '#f3d08a';
  } else {
    q = 0;
    txt = v < z.a ? 'Too short…' : 'Too long…';
    col = '#ffb4a4';
    Sfx.err();
    baristaMood('oops', 0.9);
    if (Math.random() < 0.5) {
      baristaSay(pick(['Oops…', 'Whoops!', 'Hmm, not quite.']));
    }
  }
  const fb = $('meterFb');
  fb.textContent = txt;
  fb.style.color = col;
  setTimeout(() => {
    if (!meter.active) {
      $('meter').classList.add('hidden');
    }
  }, 450);
  const r = meter.resolve;
  meter.resolve = null;
  r && r(q);
}
function updateMeter(dt) {
  if (!meter.active) {
    return;
  }
  meter.v = Math.min(100, meter.v + meter.speed * dt);
  meter.onTick && meter.onTick(meter.v / 100);
  $('meterNeedle').style.left = meter.v + '%';
  $('meterFill').style.width = meter.v + '%';
  if (meter.v >= 100) {
    stopMeter();
  }
}
$('meterStop').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  stopMeter();
});
