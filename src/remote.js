// 온라인 상대: 저쪽이 보낸 동작을 그대로 따라 하는 몸.
// 맞았는지는 언제나 맞는 사람의 화면에서 정한다. 내가 보고 막았으면 막은 것이다.
import { sound } from './steel.js'; import { tidyInk } from './smith.js'; import { Vector3 } from 'three';
import { bare, BARE } from './items.js'; import { armsOf, MADE } from './jobs.js'; import { Rival, SCALE } from './rival.js'; import { LONG, BLADE } from './ronin.js'; import { pace, MOVES } from './moves.js'; import { CMD } from './commands.js'; import { B } from './rig.js'; import { play } from './sfx.js';
const V = (x, y, z) => new Vector3(x, y, z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), r2 = v => Math.round(v * 100) / 100, num = v => typeof v === 'number' && isFinite(v);
export class Remote extends Rival {
  spawn(x, z, yaw) { super.spawn(x, z, yaw); this.goal = V(x, 0, z); this.fix = V(0, 0, 0); this.goalYaw = yaw; this.mute = false; this.shots = []; this.flies = []; this.drops = []; this.fst = -1; this.did = {}; this.bst = this.sst = -1; this.swung = -1; this.N.swing0 = this.N.swing; this.twice = false; }
  // 내 칼이 상대 몸에 닿아 보일 때: 느낌만 먼저 주고, 피해는 저쪽 답을 기다린다
  touch(G, dir, at, heavy) { if (this.dead || this.evade() || this.N.name === 'block') return; G.fx.slash(at.clone().setY(Math.max(.7, Math.min(1.3, at.y))), dir, heavy ? 3 : 1.5, false); G.stop = Math.max(G.stop, heavy ? .05 : .025); G.shake(heavy ? 3 : 1.5, .14); play(heavy ? 'heavy' : 'hit'); }
  break() {}
  // 저쪽 무기의 무게에서 나온 힘. 빠르기는 저쪽 화면과 같은 셈으로 맞춘다
  get gear() { const N = this.N; return this.match?.fair ? bare(armsOf(N.job || 0), N.form || 0, N.wt) : BARE; }
  get tempo() { const N = this.N, g = this.gear; return (N.mv.speed || N.name === 'roll' ? g.mv : N.name !== 'ult' && (N.mv.atk || N.name.startsWith('out')) ? g.as : 200) / 200; }
  // 저쪽 소식
  hear(m, G) { const N = this.N;
    if (m[0] === 's') { if (num(m[1]) && num(m[2]) && num(m[3])) { this.goal.set(m[1], 0, m[2]); this.goalYaw = m[3]; } }
    else if (m[0] === 'g') this.shield = m[1] === 1;
    else if (m[0] === 'a') { if (!Object.hasOwn(MOVES, m[1]) || ![m[2], m[3], m[4]].every(num)) return; if (this.dead && m[1] !== 'death') return; this.mute = false; { const c = CMD[m[1]]; if (c?.hp) this.hp = Math.max(1, this.hp - c.hp); } this.goal.set(m[2], 0, m[3]); this.goalYaw = N.yaw = m[4]; this.twice = m[5] === 1; this.soft = m[5] === 2; this.shield = false; const k = m[1], mv = MOVES[k]; if (mv.atk && !(N.state.draw >= .9)) play('draw'); if (k === 'roll') play('roll'); this.fix.set(0, 0, 0); N.play(k, { blend: mv.loop ? .18 : k === 'roll' ? .07 : .08 }); N.swing0 = N.swing; }
  }
  step(dt, G) { const N = this.N, live = G.st === 'boss' && G.hp > 0;
    if (this.flashT > 0 && (this.flashT -= dt) <= 0) this.flash.value = 0;
    const x = this.pos.x + this.fix.x, z = this.pos.z + this.fix.z; if (this.shield && N.name === 'block' && N.t > .5) N.t = .5; N.step(dt * pace(N) * this.tempo); this.sync();
    // 저쪽 자리도 같은 걸음만큼 나아갔다고 보고, 남은 어긋남만 부드럽게 좁힌다(fix 는 다음 자세부터 드러난다)
    this.goal.x += this.pos.x - x; this.goal.z += this.pos.z - z; const g = Math.hypot(this.goal.x, this.goal.z); if (g > this.lim) this.goal.multiplyScalar(this.lim / g); this.fix.copy(this.goal).sub(this.pos); if (this.fix.length() < 2.5) this.fix.multiplyScalar(1 - Math.exp(-11 * dt)); N.base.add(this.fix); { const m = N.mv, go = N.hunt && m.fire && Math.abs(m.travel.z) < .6 && !m.hard && N.t < m.end, e = 1 - Math.exp(-10 * dt); this.vx = (this.vx || 0) + (this.fix.x / dt - (this.vx || 0)) * e; this.vz = (this.vz || 0) + (this.fix.z / dt - (this.vz || 0)) * e; const v = Math.hypot(this.vx, this.vz); N.pace(Math.atan2(this.vx, this.vz), go && v > .4 ? v : 0, dt); } N.yaw += wrap(this.goalYaw - N.yaw) * (1 - Math.exp(-18 * dt));
    const p = V(G.P.x, 0, G.P.z), d = p.clone().sub(this.pos), D = d.length(), thru = n => ['roll', 'dash', 'fall'].includes(n.name) || n.mv.pass;
    if (!this.dead && G.hp > 0 && D < .85 && D > .01 && !thru(N) && !thru(G.N)) G.N.base.addScaledVector(d, (.85 - D) / D * .2);
    if (!this.dead) this.cut(G, live, d, D);
    G.arts(dt, N, this, live && !this.mute ? [G.me()] : [], (key, dir, at, f, q) => G.hitBy(this, key, dir, at, q)); }
  cut(G, live, d, D) { const N = this.N, m = N.mv; if (!N.live || N.raising || m.loop || m.hidden || m.nocut || (m.art && N.t < .06) || N.t < N.wind || N.t > (m.free ?? 9) + .12) return; if (this.swung !== N.swing) { this.swung = N.swing; play('swing'); } if (this.mute || !live || this.hitP === N.swing) return;
    const far = (m.far || 0) + (N.hero ? .45 : 0), o = N.sword.o, q = o.clone().addScaledVector(N.sword.d, BLADE * 1.3), off = Math.abs(wrap(Math.atan2(d.x, d.z) - N.yaw)); if (D > 2.5 + LONG + far || !(G.near(o, q) <= .42 || (D < 1.9 + LONG + far && off < (m.wide || 1.15)))) return; this.hitP = N.swing;
    G.hitBy(this, N.name === 'combo' && N.t > (m.beats?.[1] ?? 1.1) ? 'combo3' : N.name === 'dance' && N.t > 1.6 ? 'danceF' : N.name === 'petal' && N.t > 1.05 ? 'petalF' : N.name, D > .02 ? d.clone().normalize() : V(0, 0, 1), G.pose.p[B.spine_02].clone()); }
}
export { SCALE, r2 };
// 한 판 전체의 규칙. 방을 연 쪽(host)이 승패를 정하고, 둘 다 같은 말을 듣는다
export class Match {
  constructor(G, link, { host, name }) { Object.assign(this, { G, link, host, name }); this.sT = 0; this.quiet = 0; this.over = null; this.again = [false, false]; link.onmsg = m => this.hear(m); link.onend = () => this.end('상대와 연결이 끊겼다'); }
  send(m) { this.link.send(m); }
  // 둘 다 준비됐다고 알리면 방을 연 쪽이 시작한다
  begin() { this.set = true; this.G.far.N.look(0); this.G.far.N.wield(0); this.G.far.N.ink.value.set(0, 0, 0, 0); { const N = this.G.N, [x, y] = N.ink.value.toArray(), old = v => v % 32 <= 10 ? v % 32 : 0; this.send(['i', this.G.job, N.form, [old(x), old(y)], 1, N.wt ? N.m : 0, [x, y]]); } /* 끝의 둘: 깎은 모양, 부위마다의 색. 옛 버전은 앞의 것만 읽는다 */ this.open(); }
  open() { if (this.host && this.set && this.met && !this.going) { this.going = true; this.bout(1, [0, 0], true); } }
  bout(round, score, fresh) { this.again = [false, false]; this.send(['b', round, score[1], score[0], fresh ? 1 : 0]); this.G.netBout(round, score, fresh); }
  hear(m) { const G = this.G; this.quiet = 0; if (!Array.isArray(m) || this.over) return; const k = m[0];
    if (k === 's' || k === 'a' || k === 'g') { if (G.net === this && G.far.on) G.far.hear(m, G); }
    else if (k === 'i') { this.met = true; this.fair = m[4] === 1; /* 옛 버전과 만나면 둘 다 맨몸의 힘 */ G.far.match = this; G.far.N.look(Number.isInteger(m[1]) && m[1] > 0 && m[1] <= MADE ? m[1] : 0); G.far.N.wield([1, 2].includes(m[2]) ? m[2] : 0, sound(m[5]) ? m[5] : null); { const c = i => Number.isInteger(m[3]?.[i]) && m[3][i] > 0 && m[3][i] <= 10 ? m[3][i] : 0; const p = Array.isArray(m[6]) ? tidyInk(m[6][0], m[6][1]) : [c(0), c(1)]; G.far.N.ink.value.set(p[0], p[1], 0, 0); } /* 대장간에서 고른 색 */ this.open(); }
    else if (k === 'h') G.answer(m);
    else if (k === 'b' && !this.host) { this.again = [false, false]; G.netBout(m[1], [m[2], m[3]], !!m[4]); }
    else if (k === 'k' && !this.host) G.netKo(+m[1] || 0, [m[2], m[3]]);
    else if (k === 'r') { this.again[1] = true; this.onagain?.(); this.rematch(); }
    else if (k === 'q') this.end('상대가 떠났다'); }
  want() { this.again[0] = true; this.send(['r']); this.rematch(); }
  rematch() { if (this.host && this.again[0] && this.again[1]) this.bout(1, [0, 0], true); }
  // 실제 시간마다: 자리 알림과 끊김 확인
  tick(dt) { if (this.over) return; const G = this.G; if ((this.quiet += dt) > 7) return this.end('상대의 소식이 끊겼다'); if ((this.sT -= dt) > 0) return; this.sT = this.link.fast ? .045 : .1; this.link.send(['s', r2(G.P.x), r2(G.P.z), r2(wrap(G.N.yaw))], true); }
  ko(w) { const G = this.G, s = [...G.score]; if (w >= 0) s[w ? 0 : 1]++; this.send(['k', w < 0 ? -1 : 1 - w, s[1], s[0]]); G.netKo(w, s); } // 1 이김, 0 짐, -1 함께 쓰러짐
  end(why) { if (this.over) return; this.over = why; this.link.close(); this.onover?.(why); }
  leave() { if (this.over) return; this.over = '나감'; this.link.send(['q']); this.link.close(true); }
}
