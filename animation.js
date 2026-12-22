/**
 * Tween engine used for every movement.
 */

let anims = [];
function animate(dur, fn, ease = Ease.inOut) {
  return new Promise((res) => anims.push({ t: 0, dur: Math.max(dur, 1e-4), fn, ease, res }));
}
const wait = (s) => animate(s, () => {}, Ease.linear);
const EaseHand = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // slow-in, slow-out
let leadHand = null; // the hand doing the current job; the body follows it
function moveTo(o, tx, ty, dur, ease = Ease.inOut, isRest = false) {
  const fx = o.x;
  const fy = o.y;
  if (o.tok !== undefined) {
    // a hand: reach in a small arc, with time based on distance
    o.active = true;
    o.tok++;
    if (!isRest) {
      leadHand = o;
    }
    const d = Math.hypot(tx - fx, ty - fy);
    dur = Math.max(dur * 1.15, 0.12 + d / 900);
    const lift = Math.min(34, d * 0.16);
    return animate(
      dur,
      (e) => {
        o.x = lerp(fx, tx, e);
        o.y = lerp(fy, ty, e) - Math.sin(Math.PI * e) * lift;
      },
      EaseHand,
    );
  }
  return animate(
    dur,
    (e) => {
      o.x = lerp(fx, tx, e);
      o.y = lerp(fy, ty, e);
    },
    ease,
  );
}
function updateAnims(dt) {
  for (let i = anims.length - 1; i >= 0; i--) {
    const a = anims[i];
    a.t += dt;
    const p = Math.min(1, a.t / a.dur);
    a.fn(a.ease(p), p);
    if (p >= 1) {
      anims.splice(i, 1);
      a.res();
    }
  }
}
