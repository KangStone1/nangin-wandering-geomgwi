// 보스가 날리는 것: 곧게 가는 것, 쫓아오는 것, 되돌아오는 것, 포물선으로 던지는 것, 물줄기, 바닥에 남는 웅덩이
import * as THREE from 'three'; import { Build } from './room.js'; import { play } from './sfx.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), M4 = THREE.Matrix4, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const put = (b, g, k, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = [1, 1, 1]) => b.add(g, k, new M4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(...s)), false);
// 재질 30 보스의 몸 색, 31 보스의 빛깔, 32 가장 밝은 빛깔 (kin.js 의 번호에 이어짐). 앞이 +z
const SHAPE = {
  orb: () => { const b = new Build(); put(b, new THREE.IcosahedronGeometry(.17, 1), 32); put(b, new THREE.IcosahedronGeometry(.11, 0), 2, .05, .07, .05); for (let i = 0; i < 4; i++) put(b, new THREE.ConeGeometry(.07, .3, 4), 31, Math.sin(i * 1.57) * .08, Math.cos(i * 1.57) * .08, -.18, -Math.PI / 2); return b; },
  arrow: () => { const b = new Build(); put(b, new THREE.CylinderGeometry(.016, .016, .95, 5), 1, 0, 0, 0, Math.PI / 2); put(b, new THREE.ConeGeometry(.05, .2, 4), 32, 0, 0, .55, Math.PI / 2); for (let i = 0; i < 3; i++) put(b, new THREE.BoxGeometry(.012, .15, .22), 2, 0, 0, -.42, 0, 0, i * 1.05); return b; },
  wave: () => { const b = new Build(); for (let i = 0; i < 9; i++) { const a = (i - 4) * .27, w = .13 * Math.cos(a * 1.25); put(b, new THREE.BoxGeometry(.3, .05, .05 + w), i % 2 ? 32 : 31, Math.sin(a) * .95, Math.sin(a) * .22, Math.cos(a) * .95 - .8, 0, a, a * .2); } return b; },
  rock: () => { const b = new Build(); put(b, new THREE.DodecahedronGeometry(.42, 0), 1); put(b, new THREE.DodecahedronGeometry(.3, 0), 0, .16, -.12, .1); return b; },
  shard: () => { const b = new Build(); put(b, new THREE.ConeGeometry(.1, .6, 4), 32, 0, 0, .1, Math.PI / 2); put(b, new THREE.ConeGeometry(.1, .2, 4), 31, 0, 0, -.28, -Math.PI / 2); return b; },
  wheel: () => { const b = new Build(); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; put(b, new THREE.BoxGeometry(.07, .05, .95), i % 2 ? 32 : 2, Math.sin(a) * .26, 0, Math.cos(a) * .26, 0, a + .35); } put(b, new THREE.CylinderGeometry(.16, .16, .08, 8), 31); return b; },
  gust: () => { const b = new Build(); for (let i = 0; i < 6; i++) put(b, new THREE.TorusGeometry(.24 + i * .13, .045, 4, 12, 4.4), i % 2 ? 31 : 32, Math.sin(i * 1.3) * .07, -.75 + i * .4, Math.cos(i * 1.3) * .07, Math.PI / 2, 0, i * 1.1); return b; },
  soul: () => { const b = new Build(); put(b, new THREE.IcosahedronGeometry(.19, 1), 2); for (const e of [-1, 1]) put(b, new THREE.BoxGeometry(.05, .07, .05), 0, e * .07, .03, .17); put(b, new THREE.BoxGeometry(.05, .04, .05), 0, 0, -.08, .17); for (let i = 0; i < 3; i++) put(b, new THREE.ConeGeometry(.12 - i * .025, .32, 5), i ? 31 : 32, 0, 0, -.2 - i * .16, -Math.PI / 2); return b; },
  drip: () => { const b = new Build(); put(b, new THREE.IcosahedronGeometry(.22, 1), 31); put(b, new THREE.IcosahedronGeometry(.14, 0), 32, .06, .08, .04); return b; },
  hook: () => { const b = new Build(); put(b, new THREE.TorusGeometry(.2, .04, 4, 9, 3.9), 2, 0, 0, .05, 0, Math.PI / 2, .6); put(b, new THREE.ConeGeometry(.06, .22, 4), 32, 0, -.2, .1, -2.2); return b; },
  link: () => { const b = new Build(); put(b, new THREE.BoxGeometry(.07, .035, .16), 1); put(b, new THREE.BoxGeometry(.035, .07, .16), 2, 0, 0, .12); return b; },
  jet: () => { const b = new Build(); put(b, new THREE.CylinderGeometry(.2, .1, 1, 8, 1, true), 31, 0, 0, .5, Math.PI / 2); put(b, new THREE.CylinderGeometry(.11, .05, 1, 6), 32, 0, 0, .5, Math.PI / 2); return b; } };
const GEO = {};
export class Bolts {
  constructor(R) { this.R = R; this.m = []; this.balls = []; this.lobs = []; this.pools = []; this.jet = null; }
  // 모양이 같은 것 가운데 노는 것을 꺼내 쓴다
  take(k) { let m = this.m.find(m => !m.visible && m.userData.kind === k); if (!m) { m = this.R.mesh(GEO[k] ??= SHAPE[k]().geo(), 'kin', { look: { value: 2 } }); m.userData.kind = k; m.visible = false; this.m.push(m); } m.visible = true; m.rotation.set(0, 0, 0); m.scale.setScalar(1); return m; }
  clear() { for (const m of this.m) m.visible = false; this.balls = []; this.lobs = []; this.pools = []; this.jet = null; }
  // p 에서 a 쪽으로. v 빠르기, turn 쫓는 정도(1초에 도는 각), ret 되돌아오는 때, soft 막을 수 없음, wait 떠 있다가 나가는 때
  fire(o) { const q = { v: 7, r: .5, dmg: 10, life: 2.4, turn: 0, k: 'orb', s: 1, spin: 0, t: 0, wait: 0, ...o, p: o.p.clone() }; q.d = V(Math.sin(q.a), 0, Math.cos(q.a)); q.m = this.take(q.k); q.m.scale.setScalar(q.s); this.balls.push(q); return q; }
  // 던져서 떨어지는 것. 떨어지면 done(자리)
  lob(k, from, to, time, high, done, s = 1) { const m = this.take(k); m.scale.setScalar(s); this.lobs.push({ m, from: from.clone(), to: to.clone().setY(0), t: 0, time, high, done }); }
  // 바닥에 남는 것: 밟고 있으면 조금씩 다친다. pull 은 끌어당기는 힘
  pool(G, at, r, life, dmg, pull = 0) { at = at.clone().setY(0); this.pools.push({ at, r, t: life, tick: .35, dmg, pull }); G.marks.add(4, at.x, at.z, r, r, life, { yaw: Math.random() * 6 }); }
  step(dt, G) {
    for (const q of this.balls) { q.t += dt; const m = q.m; if (q.t < q.wait) { if (q.hold) q.p.copy(q.hold(q)); m.position.copy(q.p); m.rotation.y = Math.atan2(G.P.x - q.p.x, G.P.z - q.p.z); continue; }
      if (!q.gone) { q.gone = 1; if (q.wait) { q.a = Math.atan2(G.P.x - q.p.x, G.P.z - q.p.z) + (q.off || 0); play('heavySwing'); } }
      const u = q.t - q.wait; if (q.turn && u < q.life * .75) { const a = wrap(Math.atan2(G.P.x - q.p.x, G.P.z - q.p.z) - q.a); q.a += Math.max(-q.turn * dt, Math.min(q.turn * dt, a)); }
      let v = q.v; if (q.ret && u > q.ret * .6) { v *= Math.max(-1, 1 - (u - q.ret * .6) / (q.ret * .4)); if (v < 0 && q.by) { const b = q.by.pos; q.a = Math.atan2(q.p.x - b.x, q.p.z - b.z); if (Math.hypot(b.x - q.p.x, b.z - q.p.z) < .7) q.done = 1; if (!q.back) { q.back = 1; q.hit = 0; } } }
      q.d.set(Math.sin(q.a), 0, Math.cos(q.a)); q.p.addScaledVector(q.d, v * dt); m.position.copy(q.p); if (q.spin) m.rotation.y = q.t * q.spin; else m.rotation.y = q.a;
      if (q.chain) { q.links ??= Array.from({ length: 9 }, () => this.take('link')); const o = q.chain(); q.links.forEach((l, i) => { l.position.lerpVectors(o, q.p, (i + .5) / 9); l.rotation.y = q.a; }); }
      if (!q.spin && Math.random() < dt * 22) G.fx.add({ p: q.p.clone(), v: q.d.clone().multiplyScalar(-1), life: .28, w: .06, len: .06, tone: q.tone ?? 134, drag: 1 });
      const e = V(G.P.x - q.p.x, 0, G.P.z - q.p.z), by = { pos: q.by?.pos, break: () => q.by?.break(7, G) };
      if (!q.hit && e.length() < q.r + .12 && G.hp > 0 && !q.done) { q.hit = 1; if (!q.keep) q.done = 1; const hp = G.hp; G.struck(by, q.dmg, q.d.clone(), !!q.heavy, !q.soft); if (G.hp < hp) q.then?.(); }
      else if (u > q.life || !q.keep && G.room.on && u > .1 && G.room.push(q.p, .05).lengthSq() > 1e-4) q.done = 1;
      if (q.done) { G.fx.rocks(q.p.clone().setY(Math.max(.3, q.p.y - .3)), 4, .2); m.visible = false; q.links?.forEach(l => l.visible = false); } }
    if (this.balls.some(q => q.done)) this.balls = this.balls.filter(q => !q.done);
    for (const q of this.lobs) { q.t += dt; const k = Math.min(1, q.t / q.time); q.m.position.lerpVectors(q.from, q.to, k); q.m.position.y = q.from.y * (1 - k) + Math.sin(k * Math.PI) * q.high; q.m.rotation.set(q.t * 5, q.t * 3, 0); if (k >= 1) { q.m.visible = false; q.end = 1; q.done(q.to); } } this.lobs = this.lobs.filter(q => !q.end);
    for (const q of this.pools) { q.t -= dt; const e = V(q.at.x - G.P.x, 0, q.at.z - G.P.z), D = e.length(); if (q.pull && D < q.r * 1.9 && D > .25 && G.hp > 0) G.N.base.addScaledVector(e.normalize(), q.pull * dt); if (Math.random() < dt * 7 * q.r) { const a = Math.random() * 6.28, l = Math.sqrt(Math.random()) * q.r; G.fx.add({ p: V(q.at.x + Math.sin(a) * l, .05, q.at.z + Math.cos(a) * l), v: V(0, .5 + Math.random(), 0), life: .4, w: .05, len: .05, tone: Math.random() < .5 ? 134 : 135, drag: .5 }); } if ((q.tick -= dt) < 0) { q.tick = .45; if (D < q.r) G.scorch(q.dmg); } } this.pools = this.pools.filter(q => q.t > 0);
    if (!this.jet || this.jet.t <= 0) { if (this.jet) this.jet.m.visible = false; this.jet = null; } else this.jet.t -= dt; }
  // 물줄기: 부르는 동안만 보인다. 맞았으면 true
  beam(G, o, a, len, w) { this.jet ??= { m: this.take('jet'), t: 0 }; const j = this.jet; j.t = .06; j.m.visible = true; j.m.position.copy(o); j.m.rotation.y = a; const f = 1 + .15 * Math.sin(G.time * 40); j.m.scale.set(w * 4 * f, w * 4 * f, len); const F = V(Math.sin(a), 0, Math.cos(a)), e = V(G.P.x - o.x, 0, G.P.z - o.z), al = e.dot(F); if (Math.random() < .5) G.fx.add({ p: o.clone().addScaledVector(F, Math.random() * len).add(V(0, (Math.random() - .5) * .3, 0)), v: V((Math.random() - .5) * 3, 1 + Math.random() * 2, (Math.random() - .5) * 3), life: .35, w: .05, len: .05, tone: 135, grav: 8 }); return al > 0 && al < len && Math.abs(e.x * F.z - e.z * F.x) < w + .25; }
}
