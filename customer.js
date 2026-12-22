/**
 * Customer behavior: walking in, waiting, drinking, leaving.
 */

class Customer {
  constructor(seat, order) {
    this.seat = seat;
    seat.customer = this;
    this.order = order;
    this.cr = makeCritter();
    this.x = DOOR.x;
    this.y = DOOR.y + 2;
    this.state = 'enter';
    this.t = 0;
    this.ph = rand(0, 6);
    this.patMax = patienceFor();
    this.pat = this.patMax;
    this.path = seat.y > 600 ? [pt(DOOR.x, 600), pt(seat.x, seat.y)] : [pt(seat.x, seat.y)];
    this.pose = {
      bob: 0,
      hop: 0,
      happy: 0.3,
      blink: false,
      brow: 0,
      armUp: 0,
      drink: 0,
      shake: 0,
      tilt: 0,
      droop: 0,
      walk: 0,
      o: false,
      kick: 0.4,
      kickPh: rand(0, 6),
      tap: 0,
    };
    this.blinkT = rand(1, 4);
    this.cup = null;
    this.sit = 0;
    this.bubble = makeBubble(this);
    Sfx.bell();
    doorOpen = 2.2;
  }
  get s() {
    return lerp(0.78, 1.05, clamp((this.y - 470) / 220, 0, 1));
  }
  setState(s) {
    this.state = s;
    this.t = 0;
  }
  walk(dt, speed) {
    const tg = this.path[0];
    if (!tg) {
      return true;
    }
    const dx = tg.x - this.x;
    const dy = tg.y - this.y;
    const d = Math.hypot(dx, dy);
    if (d < speed * dt) {
      this.x = tg.x;
      this.y = tg.y;
      this.path.shift();
      return this.path.length === 0;
    }
    this.x += (dx / d) * speed * dt;
    this.y += (dy / d) * speed * dt;
    return false;
  }
  update(dt, t) {
    this.t += dt;
    const P = this.pose;
    let happy = 0.35;
    let hop = 0;
    let armUp = 0;
    let drink = 0;
    let shake = 0;
    let brow = 0;
    let droop = 0;
    let o = false;
    if (this.state === 'enter' || this.state === 'exit') {
      const done = this.walk(dt, this.angry ? 190 : 140);
      this.ph += dt * 11;
      P.walk = Math.sin(this.ph);
      P.bob = -Math.abs(Math.sin(this.ph)) * 4;
      if (done) {
        if (this.state === 'enter') {
          this.setState('waiting');
          this.waitStart = G.clock;
          Sfx.ui();
        } else {
          this.remove();
          return;
        }
      }
    } else {
      P.walk = 0;
      P.bob = Math.sin(t * 2 + this.ph) * 1.5;
    }
    this.sit +=
      ((this.state === 'enter' || this.state === 'exit' ? 0 : 1) - this.sit) * (1 - Math.exp(-dt * 10));
    switch (this.state) {
      case 'waiting': {
        if (G.mode === 'playing') {
          this.pat -= dt;
        }
        const r = this.pat / this.patMax;
        happy = clamp((r - 0.45) * 1.8, -1, 0.6);
        P.tilt = Math.sin(t * 0.6 + this.ph) * 0.5;
        if (r < 0.35) {
          const k2 = 1 - r / 0.35;
          shake = Math.sin(t * 7) * 3 * k2;
          brow = k2;
          droop = 0.3 * k2;
          hop = Math.abs(Math.sin(t * 9)) * 2 * k2;
        }
        if (this.pat <= 0) {
          this.fail('timeout');
        }
        break;
      }
      case 'served':
        happy = 0.55;
        o = true;
        break;
      case 'happy':
        happy = 1;
        hop = Math.abs(Math.sin(this.t * 10)) * 12;
        armUp = 0.8 + Math.sin(this.t * 14) * 0.2;
        if (this.t > 1.5) {
          this.setState('drinking');
        }
        break;
      case 'drinking': {
        const ph = Math.pow((1 - Math.cos(this.t * 1.8)) / 2, 1.4);
        drink = ph;
        happy = 0.8;
        if (this.t > 5) {
          this.setState('leave');
        }
        break;
      }
      case 'angry':
        happy = -1;
        brow = 1;
        droop = 0.8;
        shake = Math.sin(t * 16) * 4;
        if (this.t > 1.4) {
          this.setState('leave');
        }
        break;
      case 'leave':
        this.seat.customer = null;
        if (this.cup) {
          const cp = this.cup;
          this.cup = null;
          animate(0.35, (e) => (cp.s = 1 - e)).then(() => {});
        }
        this.path = this.y > 600 ? [pt(DOOR.x, 600), pt(DOOR.x, DOOR.y + 2)] : [pt(DOOR.x, DOOR.y + 2)];
        doorOpen = 2.4;
        this.setState('exit');
        break;
    }
    const k = 1 - Math.exp(-dt * 9);
    P.happy += (happy - P.happy) * k;
    P.hop += (hop - P.hop) * k;
    P.armUp += (armUp - P.armUp) * k;
    P.drink += (drink - P.drink) * k;
    P.shake = shake;
    P.brow += (brow - P.brow) * k;
    P.droop += (droop - P.droop) * k;
    P.o = o;
    this.blinkT -= dt;
    P.blink = this.blinkT < 0;
    if (this.blinkT < -0.12) {
      this.blinkT = rand(2, 5);
    }
    // feet: lazy swing while waiting, fast happy kicks when served, a nervous tap when the wait is long
    const r = clamp(this.pat / this.patMax, 0, 1);
    let kick = 0.45;
    let freq = 2.2;
    let tap = 0;
    if (this.state === 'happy') {
      kick = 1;
      freq = 9;
    } else if (this.state === 'drinking') {
      kick = 0.7;
      freq = 3.2;
    } else if (this.state === 'angry') {
      kick = 0;
      tap = Math.abs(Math.sin(t * 14));
    } else if (this.state === 'waiting' && r < 0.35) {
      kick = 0.15;
      tap = Math.abs(Math.sin(t * 12));
    }
    P.kick += (kick - P.kick) * k;
    P.kickPh += dt * freq;
    P.tap = tap;
    if (this.state === 'exit') {
      P.happy = this.angry ? -0.8 : 0.7;
    }
  }
  headPos() {
    const k = this.s;
    return { x: this.x, y: this.y - (this.sit > 0.5 ? 36 : 50) * k - 36 * k - 18 * k - 34 * k };
  }
  fail(reason) {
    if (this.state !== 'waiting' && this.state !== 'served') {
      return;
    }
    this.angry = true;
    this.setState('angry');
    G.combo = 0;
    loseRep();
    G.stats.missed++;
    floatText(
      this.headPos(),
      reason === 'timeout' ? ICON.angry + ' Took too long!' : ICON.sad + ' Wrong drink!',
      'bad',
    );
    Sfx.bad();
    baristaMood('oops', 1.6);
    setTimeout(
      () => baristaSay(reason === 'timeout' ? 'So sorry for the wait!' : 'Oh no, my mistake!', true),
      500,
    );
    this.bubble.setEmote(reason === 'timeout' ? ICON.angry : ICON.sad);
  }
  receive(cup, correct, quality) {
    this.cup = cup;
    if (!correct) {
      this.state = 'waiting';
      this.fail('wrong');
      return;
    }
    const d = DRINKS[this.order];
    const patR = clamp(this.pat / this.patMax, 0, 1);
    const perfect = quality.length > 0 && quality.every((q) => q === 2);
    const avgQ = quality.length ? quality.reduce((a, b) => a + b, 0) / quality.length : 1;
    let tip = (0.4 + avgQ * 0.7 + patR * 1.4) * (1 + 0.25 * G.upg.jar);
    tip = Math.round(tip * 4) / 4;
    G.combo++;
    G.bestCombo = Math.max(G.bestCombo, G.combo);
    G.stats.bestCombo = Math.max(G.stats.bestCombo, G.combo);
    const mult = Math.min(3, 1 + 0.2 * (G.combo - 1));
    const pts = Math.round((d.price + tip) * 10 * mult + (perfect ? 25 : 0));
    G.score += pts;
    G.stats.score += pts;
    G.stats.served++;
    if (perfect) {
      G.stats.perfect++;
    }
    const earn = d.price + tip;
    G.stats.earned += earn;
    G.coins += earn;
    G.totalEarned = (G.totalEarned || 0) + earn;
    const hp = this.headPos();
    floatText(
      hp,
      `+${money(earn)}<small>${perfect ? 'perfect! · ' : ''}+${pts} pts${mult > 1 ? ` · x${mult.toFixed(1)}` : ''}</small>`,
      perfect ? 'perfect' : '',
    );
    if (perfect) {
      Sfx.perfect();
      sparkle(hp.x, hp.y + 30, 22);
    } else {
      Sfx.good();
    }
    hearts(hp.x, hp.y + 30, perfect ? 6 : 3);
    this.setState('happy');
    this.bubble.setEmote(perfect ? ICON.love : ICON.happy);
    baristaMood('cheer', 1.3);
    setTimeout(() => Sfx.chime(), 250);
    flyCoins({ x: this.seat.cupPos.x, y: this.seat.cupPos.y - 10 }, earn);
    pulseCombo();
  }
  remove() {
    this.state = 'gone';
    this.bubble.el.remove();
    if (this.seat.customer === this) {
      this.seat.customer = null;
    }
    G.customers = G.customers.filter((c) => c !== this);
    if (G.selected === this) {
      G.selected = null;
    }
  }
}
let doorOpen = 0;
let doorAng = 0;
