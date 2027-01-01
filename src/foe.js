// 망자: 해진 옷과 늘어진 머리카락의 적. 맞은 방향으로 휘청이고, 센 공격에는 날아가 눕는다.
import * as THREE from 'three';
import { Pose, BONES, B, MESH, CLIPS, euler, skin } from './rig.js';
import { Cloth } from './cloth.js'; import { KIN, parts } from './kin.js'; import { play } from './sfx.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), Y = V(0, 1, 0), sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const SRC = MESH.p.slice(); for (let i = 0; i < SRC.length; i += 3) { const x = Math.abs(SRC[i]), y = SRC[i + 1]; const f = y > 1.52 ? 0 : x > .2 ? -.008 : y > .9 ? -.016 : -.012; for (let a = 0; a < 3; a++) SRC[i + a] += MESH.n[i + a] * f; if (x > .8) SRC[i] += Math.sign(SRC[i]) * (x - .8) * .7; } // 마른 몸, 긴 손톱
const scratch = new Pose(); const HIT = .86; // 할퀴기가 닿는 순간(초)
const claw = t => t < .4 ? t * 1.05 : t < .7 ? .42 + (t - .4) * .27 : .5 + (t - .7) * 1.1;
// 망자, 달음귀(빠르고 약함), 거구(느리고 단단함). hp 는 1스테이지 기준
export const KIND = { foe: { hp: 48, v: 1.25, k: 1, dmg: 12, look: 0 }, run: { hp: 26, v: 2.7, k: .9, dmg: 8, look: 1 }, big: { hp: 170, v: 1.05, k: 1.42, dmg: 20, look: 2 } };
// 준비 동작: 이 순간까지는 맞아도 끊기지 않는다
const PREP = { claw: HIT, lunge: .74, shoot: .72, smash: .8, leap: 1.35, pounce: .9, warp: 1.4, dig: 1.4 };
// 정예: 한 가지 재주를 더 가진 센 적. from 은 처음 나오는 스테이지, c 는 몸에 도는 빛
// 방패 앞에서 온 공격을 거의 막는다(뒤에서 베거나, 패링·센 공격으로 깨기) / 분열 죽으면 둘로 / 광폭 반피 아래로 빨라짐 / 흡혈 물면 회복 / 지휘 곁의 적이 빨라지고 밀리지 않음
export const ELITE = { 방패: { from: 2, c: [.45, .7, 1] }, 분열: { from: 2, c: [.4, 1, .45] }, 광폭: { from: 4, c: [1, .3, .12] }, 흡혈: { from: 4, c: [.8, .35, 1] }, 지휘: { from: 6, c: [1, .8, .25] } }, GUARD = 6;
export class Foe {
  constructor(R) {
    this.R = R; this.pose = new Pose(); this.op = { value: 0 }; this.flash = { value: 0 }; this.gr = { value: 0 }; this.hard = { value: 0 }; this.wear = { value: V(0, 0, 0) }; this.tint = { value: 0 }; const o = { hard: this.hard, op: this.op, flash: this.flash, grade: this.gr, wear: this.wear, look: this.tint }; this.be('foe'); this.ph = 0; const np = SRC.length / 3; this.caps = {}; this.meshes = [];
    const g = new THREE.BufferGeometry(); this.bp = new THREE.BufferAttribute(new Float32Array(np * 3), 3); this.bn = new THREE.BufferAttribute(new Float32Array(np * 3), 3); g.setAttribute('position', this.bp); g.setAttribute('normal', this.bn); g.setAttribute('rest', new THREE.BufferAttribute(MESH.p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(np * 2), 2)); g.setIndex(new THREE.BufferAttribute(MESH.ix, 1)); this.meshes.push(R.mesh(g, 'foe', o));
    const rag = new Cloth({ rows: 9, cols: 20, closed: true, drag: .05, grav: 8, colliders: ['thighl', 'thighr', 'calfl', 'calfr', 'pel'], pad: .025, bend: .3, point: (u, t) => { const a = u * 2 * Math.PI, f = 1 + .09 * t * Math.cos(a * 6); return V(Math.sin(a) * mix(.15, .27, t) * f, mix(1.03, .3, t), Math.cos(a) * mix(.12, .25, t) * f - .015); }, bind: () => [[B.pelvis, 1]], stiff: t => t === 0 ? 1 : mix(.06, .004, Math.sqrt(t)) });
    const hair = new Cloth({ rows: 8, cols: 15, closed: false, drag: .05, grav: 8, colliders: ['head', 'spine'], pad: .012, bend: .15, point: (u, t) => { const a = mix(.42, 2 * Math.PI - .42, u), r = t < .3 ? Math.sin(t / .3 * Math.PI / 2) : 1; return V(Math.sin(a) * .118 * r, t < .3 ? 1.86 - .11 * (1 - Math.cos(t / .3 * Math.PI / 2)) : mix(1.75, 1.2, (t - .3) / .7), Math.cos(a) * .138 * r + .012); }, bind: () => [[B.Head, 1]], stiff: t => t < .32 ? 1 : mix(.03, .006, t) });
    this.cloth = [rag, hair]; this.meshes.push(R.mesh(rag.geo, 'rag', o), R.mesh(hair.geo, 'foeHair', o));
    { const q = new THREE.CylinderGeometry(.009, .009, .62, 5, 6); this.arrow = R.mesh(q, 'arrow', o); this.arrow.matrixAutoUpdate = false; this.meshes.push(this.arrow); this.aq = new THREE.Quaternion().setFromUnitVectors(Y, V((Math.random() - .5) * 1.2, .5, -.8).normalize()); this.hasArrow = Math.random() < .6; this.meshes.pop(); }
    this.gear = [0, 1, 2].map(() => { const m = R.mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3)), 'kin', o); m.matrixAutoUpdate = false; m.visible = false; return m; }); this.sp = KIN[0]; this.kit = []; this.h = 0;
    this.pos = V(0, 0, 0); this.vel = V(0, 0, 0); this.lean = V(0, 0, 0); this.leanV = V(0, 0, 0); this.on = false; this.show(false);
  }
  show(v) { for (const m of this.meshes) m.visible = v; this.arrow.visible = v && this.hasArrow && this.sp === KIN[0]; this.meshes[2].visible = v && !!this.sp.hair; this.gear.forEach((m, i) => m.visible = v && !!this.kit[i]); }
  be(kind) { const K = this.K = KIND[kind]; this.kind = kind; this.gr.value = K.look; }
  raise(k) { this.elite = k; this.hp = this.max = Math.round(this.max * 2); this.guard = k === '방패' ? GUARD : 0; }
  get armor() { return this.led || this.t < (PREP[this.s] ?? -1); }
  get mad() { return this.elite === '광폭' && this.hp < this.max / 2; }
  spawn(x, z, yaw, kind = 'foe', sp = 0, w = 0) { this.elite = null; this.guard = 0; this.led = this.split = false; this.bleed = null; this.be(kind); this.sp = KIN[sp]; this.wear.value.set(sp, w, 0); this.tint.value = this.sp.body; this.kit = parts(sp); this.kit.forEach(([, g], i) => this.gear[i].geometry = g); this.again = false; this.h = 0; this.pos.set(x, 0, z); this.vel.set(0, 0, 0); this.lean.set(0, 0, 0); this.leanV.set(0, 0, 0); this.yaw = yaw; this.hp = this.max = this.K.hp; this.r = (this.K.k - 1) * .7; this.on = true; this.dead = false; this.time = Math.random() * 9; this.cool = 1 + Math.random() * 1.5; this.hitSwing = -1; this.flash.value = 0; this.op.value = 0; this.bar = 0; this.jit = 0; this.prev = null; this.set('rise'); this.prev = null; this.eval(); this.capsules(); for (const c of this.cloth) c.reset(this.pose); this.show(true); this.flush(); }
  set(s) { this.prev = this.last ? new Pose().copy(this.last) : null; this.s = s; this.t = 0; this.done = false; this.h = 0; this.from = null; this.trick = false; if (this.on && this.s !== 'rise' && !this.dead) this.op.value = Math.max(this.op.value, .99); }
  get busy() { return ['claw', 'lunge', 'shoot', 'smash', 'leap', 'pounce', 'warp', 'dig'].includes(this.s) && this.t < 1; }
  get down() { return this.s === 'fly' || this.s === 'rise' || this.dead || ((this.s === 'warp' || this.s === 'dig') && this.t > .2 && this.t < .7); }
  get mid() { return this.pose.p[B.spine_02]; }
  // force: 패링처럼 준비 동작도 끊는 것. 돌려주는 값은 실제로 준 피해
  hurt(dmg, dir, power, G, force) { let wall = false; if (this.guard > 0) { if (force || power > 3) this.guard -= 3; else if (Math.sin(this.yaw) * dir.x + Math.cos(this.yaw) * dir.z < -.25) { this.guard--; wall = true; dmg = Math.max(1, Math.round(dmg * .2)); } if (this.guard <= 0) { this.guard = 0; wall = false; force = true; play('heavy'); G?.word('방패가 깨졌다', this.top); } }
    if (!force && this.hp - dmg > 0 && (wall || this.armor)) { this.hp -= dmg; this.bar = 2.5; this.flash.value = 1; this.flashT = .05; if (wall) play('rim'); return dmg; } this.strike(dmg, dir, power, G?.shoving ?? 1); return dmg; }
  strike(dmg, dir, power, kb = 1) { this.hp -= dmg; this.bar = 2.5; this.flash.value = 1; this.flashT = .07; this.vel.addScaledVector(dir, power * (power > 3 ? 1.5 : 1.15) * kb); this.leanV.addScaledVector(dir, 5 + power * 2); this.lean.addScaledVector(dir, .12); this.cool = Math.max(this.cool, .7);
    if (this.hp <= 0 && this.sp.trick === 'revive' && !this.again && this.kind !== 'run') { this.again = true; this.hp = Math.round(this.max * .4); this.fall(dir); } else if (this.hp <= 0) { this.dead = true; this.fall(dir); } else if (this.kind === 'big') { this.vel.multiplyScalar(.35); if (power > 3 && this.s !== 'claw') this.set('stag'); } else if (power > 3) this.fall(dir); else if (this.s !== 'fly') { this.set('stag'); } }
  fall(dir) { this.yaw = Math.atan2(-dir.x, -dir.z); this.set('fly'); }
  eval() { const P = this.pose, t = this.t, k = this.prev ? sm(0, this.s === 'fly' ? .06 : .16, t) : 1;
    if (this.s === 'walk') { P.sample('Zombie_Walk_Fwd_Loop', this.ph, true); if (this.slow > 0) P.blend(scratch.sample('Zombie_Idle_Loop', this.time, true), this.slow); }
    else if (this.s === 'claw') P.sample('Zombie_Scratch', claw(t));
    else if (this.s === 'lunge') P.sample('Sword_Dash_RM', t < .55 ? .1 + t * .3 : Math.min(1.2, .27 + (t - .55) * 1.3)), P.hip.x = 0, P.hip.z = 0;
    else if (this.s === 'shoot') P.sample('Zombie_Scratch', t < .7 ? Math.min(.42, t * .9) : .5 + (t - .7) * 1.1);
    else if (this.s === 'smash') P.sample('Sword_Attack', t < .75 ? .36 * sm(0, .5, t) : t < .9 ? .5 + (t - .75) * 2 : .8 + (t - .9) * .5);
    else if (this.s === 'leap' || this.s === 'pounce') { const A = this.s === 'leap' ? .95 : .5; P.sample('NinjaJump_Start', Math.min(.9, t * .8)); if (t > .4) P.blend(scratch.sample('Zombie_Scratch', t < .4 + A * .75 ? .42 : .5 + (t - .4 - A * .75) * 1.1), sm(.4, .7, t)); }
    else if (this.s === 'warp' || this.s === 'dig') P.sample('Zombie_Scratch', t < .7 ? .1 : claw(t - .55));
    else if (this.s === 'fly') { const d = CLIPS.Hit_Knockback.dur; P.sample('Hit_Knockback', .04 + t * 1.05); if (t > d) this.floor = true; }
    else if (this.s === 'rise') P.sample('LayToIdle', t).blend(scratch.sample('Zombie_Idle_Loop', this.time, true), sm(.9, 1.5, t));
    else P.sample('Zombie_Idle_Loop', this.time, true);
    if (this.prev && k < 1) { scratch.copy(P); P.copy(this.prev).blend(scratch, k); }
    (this.last = this.last || new Pose()).copy(P);
    const q = euler(Y, this.yaw); P.fk().place(q, this.h ? this.pos.clone().setY(this.h) : this.pos);
    const L = this.lean.length(); if (L > .003 && this.s !== 'fly') { const ax = V(this.lean.z, 0, -this.lean.x).normalize(), a = Math.min(L, .9); P.rotate(B.spine_01, euler(ax, a * .6)); P.rotate(B.spine_03, euler(ax, a * .4)); P.rotate(B.neck_01, euler(ax, a * .5)); P.fk(); } }
  capsules() { const p = this.pose.p, c = this.caps; for (const s of ['l', 'r']) { c['thigh' + s] = [p[B['thigh_' + s]], p[B['calf_' + s]], .075, .055]; c['calf' + s] = [p[B['calf_' + s]], p[B['foot_' + s]], .05, .045]; } c.pel = [p[B.thigh_l], p[B.thigh_r], .09, .09]; c.spine = [p[B.spine_01], p[B.spine_03], .11, .13]; c.head = [p[B.Head], this.pose.bonePoint(B.Head, V(0, 1.7, .02), this.hp3 = this.hp3 || V()), .075, .1]; }
  // 돌아오는 값: 'warn' 예고, 'hit' 할퀴는 순간
  step(dt, target, G) { if (!this.on) return; if (!this.dead && (this.led || this.mad)) dt *= this.mad ? 1.4 : 1.2; this.t += dt; this.time += dt; this.ph += dt * Math.min(2.6, this.K.v / this.K.k * 1.25); this.cool -= dt; this.bar -= dt; let ev = null;
    if (this.flashT > 0 && (this.flashT -= dt) <= 0) this.flash.value = 0;
    this.leanV.addScaledVector(this.lean, -170 * dt).multiplyScalar(1 - 9 * dt); this.lean.addScaledVector(this.leanV, dt); this.vel.multiplyScalar(1 - (this.s === 'fly' ? 3.2 : 9) * dt); this.pos.addScaledVector(this.vel, dt);
    const d = target.clone().sub(this.pos).setY(0), D = d.length(), turn = r => { let a = Math.atan2(d.x, d.z) - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); this.yaw += Math.max(-r * dt, Math.min(r * dt, a)); };
    if (this.s === 'rise') { this.op.value = Math.max(this.op.value, sm(0, .7, this.t)); if (this.t > 1.5) this.set('walk'); }
    else if (this.s === 'fly') { if (this.dead) { this.op.value = 1 - sm(1.0, 1.9, this.t); if (this.t > 1.9) { this.on = false; this.show(false); } } else if (this.t > 1.15) this.set('rise'); }
    else if (this.s === 'stag') { if (this.t > .42) this.set('walk'); }
    else if (this.s === 'claw') { if (this.t < .7) turn(3.5); const a = this.t - dt; if (a < .4 && this.t >= .4) ev = 'warn'; if (a < HIT && this.t >= HIT) ev = 'hit'; if (this.t > .62 && this.t < .84) this.pos.addScaledVector(V(Math.sin(this.yaw), 0, Math.cos(this.yaw)), 2.6 * dt); if (this.sp.trick === 'twice' && this.t > 1.12 && !this.done) { this.done = true; this.t = .34; } if (this.t > 1.75) { this.cool = 1.2 + Math.random() * 1.8; this.set('walk'); } }
    else if (this.busy || this.trick) ev = this.play(dt, G, turn, ev);
    else { turn(4); const near = G.crowd(this) ? 2.3 : 1.15 * this.K.k, go = D > near ? 1 : 0; this.slow = Math.min(1, Math.max(0, (this.slow ?? 1) + (go ? -4 : 4) * dt)); this.pos.addScaledVector(V(Math.sin(this.yaw), 0, Math.cos(this.yaw)), this.K.v * (1 - this.slow) * dt); const S = this.sp; if (S.far && this.kind !== 'run' && this.cool < 0 && target.distanceToSquared(G.P) < .3 && D > S.near && D < S.far && G.mayAttack(this, S.far)) { if (Math.random() < (S.near > 2.5 ? .55 : .8)) { this.set(S.trick); this.trick = true; } else this.cool = .8 + Math.random(); } else if (D < 1.6 * this.K.k && this.cool < 0 && G.mayAttack(this)) this.set('claw'); }
    if (this.s === 'walk' && !this.op.fixed) this.op.value = Math.min(1, this.op.value + dt);
    this.eval(); this.capsules(); const w = V(Math.sin(this.time) * .3 + .2, 0, .2); if (D < 11) for (const c of this.cloth) c.step(dt, this.pose, this.caps, w, this.time); return ev; }
  // 땅마다 다른 수. 모두 눈을 번쩍인 뒤에 나온다
  play(dt, G, turn, ev) { const t = this.t, a = t - dt, at = x => a < x && t >= x, F = () => V(Math.sin(this.yaw), 0, Math.cos(this.yaw)), end = c => { this.trick = false; this.cool = c + Math.random() * 1.6; this.set('walk'); }, k = this.K.k;
    if (at(.12)) ev = 'warn';
    switch (this.s) {
      case 'lunge': if (t < .5) turn(4); if (t > .55 && t < .85) this.pos.addScaledVector(F(), 6.5 * dt); if (at(.74)) ev = 'hit'; if (t > 1.5) end(1.4); break;
      case 'shoot': if (t < .65) turn(5); if (at(.72)) { play('heavySwing'); G.throw(this, this.pose.p[B.hand_r].clone().setY(1.05), Math.atan2(G.P.x - this.pos.x, G.P.z - this.pos.z)); } if (t > 1.5) end(2.2); break;
      case 'smash': if (t < .3) turn(5); if (at(.18)) { const q = this.pos.clone().addScaledVector(F(), 1.15 * k); G.hazard(q, 1.05 * k, .62, this.K.dmg * 1.2); } if (t > 1.7) end(1.5); break;
      case 'leap': case 'pounce': { const A = this.s === 'leap' ? .95 : .5, u = (t - .4) / A; if (t < .4) turn(6); else if (!this.from) { this.from = this.pos.clone(); const d = G.P.clone().sub(this.pos).setY(0), l = d.length(); this.to = this.pos.clone().addScaledVector(d, Math.max(0, l - .9) / Math.max(.01, l)); if (this.s === 'leap') G.hazard(this.to, 1 * k, A, this.K.dmg); play('leap'); } if (this.from && u <= 1) { this.pos.lerpVectors(this.from, this.to, sm(0, 1, u)); this.h = Math.sin(Math.PI * u) * (this.s === 'leap' ? 2.2 : .75); } else if (this.from) { this.h = 0; if (at(.4 + A)) { if (this.s === 'pounce') ev = 'hit'; else G.fx.rocks(this.pos, 8, .5); } if (t > 1.15 + A) { this.from = null; end(1.4); } } break; }
      case 'warp': case 'dig': { const dig = this.s === 'dig'; if (at(.13) || at(.66)) { if (dig) { G.fx.rocks(this.pos, 16, .5); play('rumble'); } else { play('roll'); for (let i = 0; i < 12; i++) G.fx.ember(this.pos.clone().setY(Math.random() * 1.6), .5); } } if (t < .3) { this.op.value = 1 - sm(.1, .3, t); if (dig) this.h = -1.5 * sm(.05, .3, t); } else if (t < .68) { if (!this.from) { const y = (dig ? Math.atan2(this.pos.x - G.P.x, this.pos.z - G.P.z) : G.N.yaw + Math.PI) + (Math.random() - .5), q = G.P.clone().setY(0).add(V(Math.sin(y) * 1.35 * k, 0, Math.cos(y) * 1.35 * k)); if (G.room.on) q.add(G.room.push(q, .4)); this.from = q; this.pos.copy(q); } this.op.value = 0; } else { this.op.value = Math.min(1, this.op.value + dt * 7); this.h = dig ? -1.5 * (1 - sm(.66, .85, t)) : 0; if (t < 1.1) turn(6); if (at(.92)) ev = 'warn'; if (at(1.4)) ev = 'hit'; if (t > 2.3) { this.from = null; this.op.value = 1; end(1.8); } } break; }
      default: this.trick = false; }
    return ev; }
  flush() { if (!this.on) return; this.hard.value = !this.dead && this.armor ? 1 : 0; /* 슈퍼아머: 몸이 희게 빛난다 */ const P = this.pose; skin(P, SRC, MESH.n, this.bp.array, this.bn.array); this.bp.needsUpdate = this.bn.needsUpdate = true; for (const c of this.cloth) c.flush(); const q = P.D[B.spine_03].clone().multiply(this.aq); this.arrow.matrix.compose(P.bonePoint(B.spine_03, V(.05, 1.36, -.12), V()).add(V(0, .22, 0).applyQuaternion(q)), q, V(1, 1, 1)); if (this.jit) this.arrow.matrix.elements[12] += this.jit; const k = this.K.k; this.kit.forEach(([b], i) => { const m = this.gear[i]; m.matrix.compose(P.bonePoint(b, V(0, 0, 0), V()), P.D[b], V(1, 1, 1)); if (k !== 1 || this.jit) m.matrix.premultiply(new THREE.Matrix4().makeScale(k, k, k).setPosition(this.pos.x * (1 - k) + this.jit, 0, this.pos.z * (1 - k))); }); for (const m of this.meshes) { m.scale.setScalar(k); m.position.set(this.pos.x * (1 - k) + this.jit, 0, this.pos.z * (1 - k)); } }
  // 몸집을 반영한 머리 위 자리
  get top() { const h = this.pose.p[B.Head], k = this.K.k; return V(this.pos.x + (h.x - this.pos.x) * k, h.y * k + .42, this.pos.z + (h.z - this.pos.z) * k); }
}
