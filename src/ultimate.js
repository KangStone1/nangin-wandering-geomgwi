// 궁극기: 연타를 채우면 한 번 쓸 수 있다. 몸짓은 moves.js 와 strikes.js 의 CHAIN.ult, 여기서는 터지는 것을 그리고 맞힌다
import { Vector3 } from 'three'; import { play } from './sfx.js';
export const NEED = 20, DUEL = 8; // 채워야 하는 연타. 온라인 대결은 연타가 짧게 끊겨 더 적다
const V = (x, y, z) => new Vector3(x, y, z), rnd = Math.random;
// 갈래마다: [꼴, 반지름, 몇 번 때리나, 첫 때, 마지막 때, 마무리 때, 빛깔]. 꼴은 아래 DRAW 의 이름
export const ULT = [['slash', 6, 9, .5, 1.7, 2.05, 5], ['still', 8, 1, 1.15, 1.15, 1.6, 5], ['slash', 6, 9, .5, 1.7, 2.05, 9], ['swords', 6.5, 12, .5, 1.75, 2.05, 77],
  ['whirl', 4.6, 9, .3, 1.75, 2.1, 5], ['sky', 7, 6, .5, 1.1, 1.6, 5], ['thunder', 7.5, 8, .55, 1.75, 2.1, 77],
  ['stars', 7, 12, .55, 1.75, 2.1, 77], ['shells', 7.5, 8, .45, 1.75, 2.1, 9], ['knives', 6.5, 9, .35, 1.7, 2.05, 5],
  ['fists', 5, 12, .35, 1.6, 2.0, 9], ['dragon', 5.2, 9, .35, 1.6, 2.0, 77], ['palms', 7, 8, .5, 1.7, 2.05, 77]];
const streak = (G, p, d, w, len, tone, life = .16) => G.fx.add({ p, dir: d, life, w, len, tone, flash: 1 }), around = (c, r) => { const a = rnd() * 6.283, q = Math.sqrt(rnd()) * r; return c.clone().add(V(Math.sin(a) * q, 0, Math.cos(a) * q)); };
const ring = (G, c, r, t = .35, o) => G.marks.add(2, c.x, c.z, r, r, t, o), fall = (G, c, tone, w = .16) => { streak(G, c.clone().setY(2), V(0, 1, 0), w, 2.6, tone, .2); streak(G, c.clone().setY(2), V(0, 1, 0), w * .4, 2.8, 5, .28); ring(G, c, .9, .25); G.fx.rocks(c.clone(), 4, .4); };
const DRAW = {
  slash: (G, c, r, tone) => { for (let i = 0; i < 3; i++) { const p = around(c, r * .8).setY(.5 + rnd() * 1.1), a = rnd() * 6.283; streak(G, p, V(Math.cos(a), (rnd() - .5) * 1.2, Math.sin(a)).normalize(), .09, 1.9, i ? 5 : tone, .15); } play('swing'); },
  still: (G, c, r) => { play('draw'); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI; streak(G, c.clone().setY(1 + (i % 3 - 1) * .25), V(Math.cos(a), 0, Math.sin(a)), .03, r * .8, 5, .5); } },
  swords: (G, c, r, tone) => { for (let i = 0; i < 2; i++) fall(G, around(c, r * .8), i ? 5 : tone, .07); play('hit'); },
  whirl: (G, c, r, tone, k) => { ring(G, c, r * (.5 + .5 * k), .22); G.fx.rocks(c.clone(), 7, r * .5); for (let i = 0; i < 3; i++) { const a = rnd() * 6.283; streak(G, c.clone().add(V(Math.sin(a) * r * .6, .9, Math.cos(a) * r * .6)), V(Math.cos(a), 0, -Math.sin(a)), .1, 1.6, tone, .14); } play('heavySwing'); },
  sky: (G, c, r, tone, k) => { ring(G, c, 1.5 + k * 3, .3); G.fx.rocks(c.clone(), 8, 1.4); play('rumble'); },
  thunder: (G, c, r, tone) => { fall(G, around(c, r * .75), tone, .3); play('heavy'); },
  stars: (G, c, r, tone) => { for (let i = 0; i < 3; i++) { const q = around(c, r * .85); streak(G, q.clone().add(V(-.5, 1.8, 0)), V(.26, -.96, 0), .05, 1.7, i ? 5 : tone, .2); ring(G, q, .6, .2); } play('hit'); },
  shells: (G, c, r, tone) => { const q = around(c, r * .75).setY(.4); ring(G, q, 1.7, .26, { red: 1 }); for (let i = 0; i < 12; i++) { const a = rnd() * 6.283, v = 2 + rnd() * 3.5; G.fx.add({ p: q.clone(), v: V(Math.sin(a) * v, rnd() * 3.5, Math.cos(a) * v), life: .3 + rnd() * .3, w: .09, len: .07, tone: i % 3 ? tone : 5, grav: 6, drag: 1.5 }); } play('slam'); },
  knives: (G, c, r, tone, k) => { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + k * 3, d = V(Math.sin(a), 0, Math.cos(a)); G.fx.add({ p: c.clone().setY(1.1).addScaledVector(d, .6), v: d.multiplyScalar(r * 2.6), life: .36, w: .03, len: .2, stretch: .05, tone: i % 3 ? tone : 9 }); } play('swing'); },
  fists: (G, c, r, tone, k, F) => { const X = V(F.z, 0, -F.x); for (let i = 0; i < 3; i++) streak(G, c.clone().addScaledVector(F, .8 + rnd() * r * .5).addScaledVector(X, (rnd() - .5) * 2.4).setY(.7 + rnd() * .9), F.clone(), .13, 1.1, i ? 5 : tone, .12); play('thud'); },
  dragon: (G, c, r, tone, k) => { for (let i = 0; i < 10; i++) { const a = k * 9 + i * .5, q = .6 + (i / 10) * r * .6; G.fx.add({ p: c.clone().add(V(Math.sin(a) * q, .2 + i * .22, Math.cos(a) * q)), v: V(Math.cos(a) * 4, 2.2, -Math.sin(a) * 4), life: .4, w: .1, len: .1, tone: i % 3 ? tone : 9, drag: 1 }); } ring(G, c, r * .7, .22); play('heavySwing'); },
  palms: (G, c, r, tone) => { const q = around(c, r * .7); ring(G, q, 1.5, .3); streak(G, q.clone().setY(1.6), V(0, 1, 0), .5, 1.7, tone, .18); G.fx.rocks(q.clone(), 7, .8); play('slam'); } };
// o 는 쓰는 쪽(나 또는 온라인 상대), land(key, dir, at, f) 는 맞히기
export function unleash(G, N, o, land, c0, F) { const [kind, r, n, t0, t1, end, tone] = ULT[N.chainOf()] || ULT[0], draw = DRAW[kind], mine = o === G, mid = () => N.pose.p[1].clone().setY(0), all = (key, r) => { const c = mid(); for (const f of o.live || []) { const d = f.pos.clone().sub(c).setY(0), l = d.length(); if (l < r + (f.r || 0)) land(key, l > .01 ? d.divideScalar(l) : F.clone(), f.mid.clone(), f); } };
  play('roar'); ring(G, c0, 2.6, .5); if (mine) G.slow = Math.max(G.slow, .35); for (let i = 0; i < 26; i++) G.fx.ember(c0.clone().add(V((rnd() - .5) * 1.4, rnd() * 1.6, (rnd() - .5) * 1.4)), .9);
  for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) : 1; o.drops.push({ t: t0 + (t1 - t0) * k, run: () => { draw(G, mid(), r, tone, k, F); G.shake(2.5, .12); all(n > 1 ? 'ult' : 'ultF', r); } }); }
  o.drops.push({ t: end, run: () => { const c = mid(); play('slam'); play('fall'); G.shake(10, .5); if (mine) G.stop = Math.max(G.stop, .08); for (let i = 1; i < 4; i++) ring(G, c, r * i / 3, .25 + i * .12); G.marks.add(3, c.x, c.z, r * .5, r * .5, 6, { yaw: rnd() * 6 }); G.fx.rocks(c.clone(), 34, r * .6); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI; streak(G, c.clone().setY(.9), V(Math.cos(a), .12 * (i % 3 - 1), Math.sin(a)), .1, r * .75, i % 3 ? 5 : tone, .24); } all('ultF', r + .6); } }); }
