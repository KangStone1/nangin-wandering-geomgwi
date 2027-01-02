// 검은 낭인: 같은 몸, 같은 검술로 맞서는 상대. 사람처럼 간격을 재고, 막고, 구르고, 되받아친다.
import { Vector3 } from 'three';
import { Ronin, BLADE, LONG } from './ronin.js'; import { pace, MOVES } from './moves.js'; import { B } from './rig.js'; import { play } from './sfx.js';
const V = (x, y, z) => new Vector3(x, y, z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ATK = ['iai', 'combo', 'cleave', 'dash'];
export const SCALE = .42; const DMG = { iai: 29, combo: 7, combo3: 13, cleave: 18, dash: 13 };
export class Rival {
  constructor(R, N) { this.N = N || new Ronin(R, { alt: true }); this.op = this.N.op; this.flash = this.N.flash; this.duel = true; this.r = 0; this.pos = V(0, 0, 0); this.max = 100; this.hp = 100; this.on = false; this.show(false); }
  show(v) { this.N.show(v); }
  get pose() { return this.N.pose; } get s() { return this.N.name; } get mid() { return this.pose.p[B.spine_02]; } get down() { return this.N.name === 'down'; } get yaw() { return this.N.yaw; }
  spawn(x, z, yaw) { const N = this.N; this.on = true; this.dead = false; this.hp = 100; this.op.value = 1; this.flash.value = 0; this.flashT = 0; this.inv = 0; this.cool = .5; this.tell = null; this.seen = null; this.react = null; this.stun = 0; this.poise = 100; this.hits = 0; this.stage = 1; this.hitSwing = -1; this.hitP = -1; this.push = V(0, 0, 0); N.yaw = yaw; N.play('idle'); N.base.set(x, 0, z); N.evalPose(0); N.reset(); this.sync(); this.show(true); }
  sync() { const p = this.pose.p[B.pelvis]; this.pos.set(p.x, 0, p.z); }
  can() { const N = this.N, m = N.mv; return this.stun <= 0 && !!(m.speed || N.name === 'idle' || N.done || N.t >= (m.free ?? m.dur)); }
  // 구르기·돌진 중이거나 막 일어나는 참이면 칼이 지나간다
  evade() { const N = this.N; return this.inv > 0 || (N.name === 'roll' && N.t < .5) || (N.name === 'dash' && N.t > .15 && N.t < .6) || N.name === 'down'; }
  guard(G, at) { const N = this.N, d = this.pos.clone().sub(G.P).setY(0).normalize(); if (!(N.name === 'block' && N.t > .05 && N.t < .75 && Math.abs(wrap(Math.atan2(-d.x, -d.z) - N.yaw)) < 1.7)) return false;
    const p = N.sword.o.clone().addScaledVector(N.sword.d, .35); G.fx.spark(p, d.clone().negate()); G.word('막힘', p); G.stop = .07; G.shake(3, .2); G.press = 0; G.pushV.addScaledVector(d, -2.4); this.push.addScaledVector(d, 1.2); play('parry'); N.t = Math.max(N.t, .5); this.cool = .02; this.quick = 1; return true; }
  hurt(dmg, dir, power, G) { dmg = Math.round(dmg * SCALE * (this.stun > 0 ? 1.4 : 1)); this.hp = Math.max(0, this.hp - dmg); this.flash.value = 1; this.flashT = .05; this.tell = null; this.react = null; this.push.addScaledVector(dir, (power > 3 ? 3.4 : 1.7) * (G?.shoving ?? 1)); const N = this.N; N.yaw = Math.atan2(-dir.x, -dir.z);
    if (this.hp <= 0) { this.dead = true; N.play('death', { blend: .1 }); } else if (power > 5) { this.inv = 0; this.stun = 0; N.play('down', { blend: .06 }); this.hits = 0; } else { N.play('hurt', { blend: .05 }); if (++this.hits > 2) { this.inv = .7; this.hits = 0; this.react = { k: 'roll', t: .12 }; this.quick = 1; } } this.cool = .35; return dmg; }
  break(n, G) { this.poise -= n * 2; this.stage = 0; this.cool = .8; this.push.addScaledVector(this.pos.clone().sub(G.P).setY(0).normalize(), 2); if (this.poise <= 0) { this.poise = 100; this.stun = 1.5; this.N.play('hurt', { blend: .08 }); G.word('빈틈', this.pose.p[B.Head]); } }
  go(k) { const N = this.N; if (k === 'roll') { if (this.rollT > 0) k = 'block'; else this.rollT = 2; } if (!(N.state.draw >= .9) && k !== 'roll' && k !== 'block') play('draw'); if (k === 'roll') play('roll'); N.play(k, { blend: k === 'roll' ? .07 : .1 }); this.aimT = k === 'iai' ? .8 : .32; this.stage = k === 'combo' ? 1 + (Math.random() < .7 ? 1 : 0) + (Math.random() < .5 ? 1 : 0) : 1; }
  step(dt, G) { const N = this.N, d = G.P.clone().sub(this.pos).setY(0), D = d.length(), to = Math.atan2(d.x, d.z), turn = r => { N.yaw += Math.max(-r * dt, Math.min(r * dt, wrap(to - N.yaw))); }, free = (G.st === 'boss' || G.mode === 'maze' && G.st === 'hunt') && G.hp > 0;
    if (this.flashT > 0 && (this.flashT -= dt) <= 0) this.flash.value = 0; this.inv -= dt; this.cool -= dt; if (this.stun > 0) this.stun -= dt;
    if (!this.dead) {
      // 연속 베기는 마음먹은 만큼만 잇는다
      if (N.name === 'combo') { if (this.stage < 2 && N.t > .59) N.play('outA', { blend: .06 }); else if (this.stage < 3 && N.t > 1.1) N.play('outB', { blend: .06 }); }
      if (!N.mv.loop && this.aimT > 0) { this.aimT -= dt; turn(6); }
      // 상대가 칼을 뽑으면 한 번씩만 판단한다
      const p = G.N; if (free && p.mv.atk && this.seen !== p.swing0 * 4 + G.stage && D < 3.6 && !(ATK.includes(N.name) && !this.can())) { this.seen = p.swing0 * 4 + G.stage; const x = Math.random(); if (x < .46) this.react = { k: 'block', t: p.name === 'iai' ? .5 : .06 + Math.random() * .1 }; else if (x < .66) this.react = { k: 'roll', t: .08 + Math.random() * .14 }; }
      if (this.react && (this.react.t -= dt) <= 0) { const k = this.react.k; if (this.can() || k === 'roll' && this.inv > 0) { this.react = null; this.tell = null; if (k === 'roll') N.yaw = to + (Math.random() < .5 ? 1 : -1) * (1.7 + Math.random() * .9); else N.yaw = to; this.go(k); } else if (this.react.t < -.3) this.react = null; }
      else if (this.tell) { turn(9); if ((this.tell.t -= dt) <= 0) { const k = this.tell.k; this.tell = null; this.go(k); } }
      else if (this.can()) { this.hits = 0; if (!free) { if (N.name !== 'idle' && (N.mv.speed || N.done)) N.play('idle', { blend: .2 }); if (G.st === 'ready') turn(6); }
        else if (this.cool <= 0 && D < 4.4 && !this.react) { const k = D < 1.9 ? (Math.random() < .68 ? 'combo' : 'cleave') : D < 3 ? (Math.random() < .5 ? 'iai' : 'dash') : 'dash'; this.tell = { k, t: this.quick ? .1 : .24 }; this.quick = 0; if (N.mv.speed) N.play('idle', { blend: .12 }); G.fx.glint(this.pose.bonePoint(B.Head, V(0, 1.68, .12), V())); play('warn'); this.cool = .8 + Math.random() * .7; }
        else { turn(8); const w = D > 3.4 ? 'run' : D > 1.7 ? 'walk' : 'idle'; if (N.name !== w && (N.mv.loop || N.done || N.t >= (N.mv.free ?? 9))) N.play(w, { blend: .2 }); } }
    }
    if (this.push.lengthSq() > 1e-4) { N.base.addScaledVector(this.push, dt); this.push.multiplyScalar(1 - 6 * dt); }
    if (!this.dead && D < .85 && D > .01 && !['roll', 'dash'].includes(N.name) && !['roll', 'dash'].includes(G.N.name)) N.base.addScaledVector(d, -(.85 - D) / D * .3);
    this.rollT = (this.rollT || 0) - dt; N.step(dt * pace(N)); this.sync(); if (G.mode === 'maze') { N.base.add(G.room.push(this.pos, .34)); this.sync(); } else this.ring();
    // 칼이 닿았는지
    if (!this.dead && N.live && !N.raising && !N.mv.loop && !N.mv.hidden) { if (this.swung !== N.swing) { this.swung = N.swing; play('swing'); } if (this.hitP !== N.swing && free) { const o = N.sword.o, q = o.clone().addScaledVector(N.sword.d, BLADE * 1.2), off = Math.abs(wrap(to - N.yaw)); if (G.near(o, q) < .36 || (D < 1.8 + LONG && off < (N.name === 'dash' ? 1.8 : .9))) { this.hitP = N.swing; const k = N.name === 'combo' && N.t > 1.1 ? 'combo3' : N.name; G.struck(this, DMG[k] || 7, d.normalize(), k === 'iai', true); } } }
  }
  ring() { const l = Math.hypot(this.pos.x, this.pos.z); if (l > this.lim) { this.N.base.addScaledVector(this.pos, this.lim / l - 1); this.sync(); } }
  flush() { if (this.on) { this.N.show(true); this.N.flush(); } }
}
