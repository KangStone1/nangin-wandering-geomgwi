// 떠다니는 검. 검제의 어검(등 뒤의 세 자루), 만검(하늘에서 쏟아짐), 검의 감옥(둘러싸고 찌름)이 한 묶음을 나눠 쓴다
import * as THREE from 'three'; import { Build } from './room.js'; import { play } from './sfx.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), Z = V(0, 0, 1), Q = new THREE.Quaternion(), D = V(0, 0, 0);
// 칼끝이 +z, 가운데가 손잡이 쪽
function geo() { const b = new Build(), at = (z, ry = 0, rx = 0) => new THREE.Matrix4().compose(V(0, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, ry)), V(1, 1, 1)); b.add(new THREE.BoxGeometry(.018, .075, .74), 2, at(.4), false); b.add(new THREE.ConeGeometry(.038, .14, 4), 2, at(.84, 0, Math.PI / 2), false); b.add(new THREE.BoxGeometry(.05, .19, .035), 4, at(.02), false); b.add(new THREE.BoxGeometry(.032, .045, .24), 3, at(-.11), false); return b.geo(); }
export class Swords {
  constructor(R) { const g = geo(), o = { look: { value: 3 }, rank: { value: 3 } }; this.p = Array.from({ length: 30 }, () => { const m = R.mesh(g, 'kin', o); m.visible = false; return { m, s: '', t: 0, v: V(0, 0, 0) }; }); this.on = false; this.t = 0; }
  aim(q, d, k = 1) { if (d.lengthSq() < 1e-6) return; Q.setFromUnitVectors(Z, D.copy(d).normalize()); q.m.quaternion.slerp(Q, k); }
  free() { return this.p.slice(3).find(q => !q.s) || null; }
  clear() { for (const q of this.p) { q.s = ''; q.m.visible = false; } }
  // 하늘에서 at 으로 떨어진다. 닿는 때 hit()
  drop(at, wait, hit) { const q = this.free(); if (!q) return; q.s = 'drop'; q.t = -wait; q.at = at.clone(); q.hit = hit; q.from = at.clone().add(V((Math.random() - .5) * 1.6, 4.6, (Math.random() - .5) * 1.6)); }
  // f 를 둘러싸고 겨누다가 한꺼번에 찌른다
  cage(at, n, fuse, hit) { for (let i = 0; i < n; i++) { const q = this.free(); if (!q) return; Object.assign(q, { s: 'cage', t: 0, at, a: i / n * 6.283, fuse, hit: i ? null : hit }); } }
  // 등 뒤의 검 하나가 f 에게 날아간다
  send(f, hit) { const q = this.p.find((q, i) => i < 3 && q.s === 'orbit' && q.t > .9); if (q) Object.assign(q, { s: 'fly', t: 0, f, hit, from: q.m.position.clone() }); return !!q; }
  step(dt, G, home) { this.t += dt; const N = G.N;
    for (let i = 0; i < this.p.length; i++) { const q = this.p[i], m = q.m; q.t += dt;
      if (i < 3 && !home) { q.s = ''; m.visible = false; continue; }
      if (i < 3 && !q.s) { q.s = 'orbit'; q.t = 0; m.position.copy(G.P).setY(1.6); }
      if (!q.s) continue; m.visible = q.t >= 0;
      if (q.s === 'orbit') { const c = Math.cos(N.yaw), s = Math.sin(N.yaw), x = (i - 1) * .52, z = -.5 - (i === 1 ? .1 : 0), y = 1.5 + (i === 1 ? .28 : 0) + .05 * Math.sin(this.t * 2.2 + i * 2); D.set(G.P.x + c * x + s * z, y, G.P.z - s * x + c * z); m.position.lerp(D, 1 - Math.exp(-9 * dt)); this.aim(q, V(s * .22 + c * (i - 1) * .22, -1, c * .22 - s * (i - 1) * .22), 1 - Math.exp(-8 * dt)); }
      else if (q.s === 'fly') { const k = Math.min(1, q.t / .16), to = q.f.mid; this.aim(q, D.copy(to).sub(q.from)); m.position.lerpVectors(q.from, to, k).addScaledVector(Z.clone().applyQuaternion(m.quaternion), -.5 * k); if (k >= 1) { if (q.f.on && !q.f.dead) q.hit(); q.s = 'orbit'; q.t = 0; } }
      else if (q.s === 'drop') { if (q.t < 0) continue; const k = Math.min(1, q.t / .2); if (!q.down) { this.aim(q, D.copy(q.at).sub(q.from)); m.position.lerpVectors(q.from, q.at, k * k).y += .62; if (k >= 1) { q.down = 1; q.hit?.(); } } else if (q.t > .75) { q.s = ''; q.down = 0; m.visible = false; } }
      else if (q.s === 'cage') { const k = Math.min(1, q.t / .16), u = q.t < q.fuse ? 0 : Math.min(1, (q.t - q.fuse) / .07), a = q.a + (q.t < q.fuse ? q.t * 1.6 : q.fuse * 1.6), r = 1.75 - 1.05 * u + .5 * (1 - k), h = 1.25 - .3 * u + (Math.round(q.a * 9) % 2) * .35 * (1 - u); m.position.set(q.at.x + Math.sin(a) * r, h, q.at.z + Math.cos(a) * r); this.aim(q, D.set(-Math.sin(a), (.95 - h) * .7, -Math.cos(a))); if (u >= 1 && q.hit) { const h = q.hit; q.hit = null; h(); } if (q.t > q.fuse + .4) { q.s = ''; m.visible = false; } } } }
}
// 붉은 달: 금이 간 돌덩이
export function moonGeo() { const b = new Build(), add = (g, k, x, y, z) => b.add(g, k, new THREE.Matrix4().makeTranslation(x, y, z), false); add(new THREE.SphereGeometry(1, 18, 12), 3, 0, 0, 0); for (const [x, y, z, r] of [[.5, .45, .62, .26], [-.45, .1, .8, .2], [.1, -.4, .84, .3], [-.7, .55, -.2, .28], [.8, -.2, -.45, .3], [-.1, .2, -.95, .25], [-.75, -.4, .3, .2]]) add(new THREE.SphereGeometry(r, 8, 6), 0, x * .84, y * .84, z * .84); return b.geo(); }
