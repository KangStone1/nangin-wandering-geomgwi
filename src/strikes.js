// 무인의 동작: 손과 발이 닿을 자리, 골반과 가슴의 틀어짐만 시간마다 적어 두면 팔다리는 역운동학으로 이어진다.
// 자리는 몸에서 본 것(m): x 왼쪽, y 위, z 앞. 발은 발목 높이를 0 으로 본다
import { Vector3, Quaternion } from 'three'; import { Pose, B, euler } from './rig.js'; import { MOVES, stand } from './moves.js';
const V = (x, y, z) => new Vector3(x, y, z), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, bump = (a, b, c, d, t) => sm(a, b, t) * (1 - sm(c, d, t)), scratch = new Pose();
// 겨눈 자세. h 골반이 옮겨 간 만큼, y 골반의 틀어짐, c 가슴의 더 틀어짐, p 숙임, r 기울임, R L 두 손, F G 오른발과 왼발, e 팔꿈치가 벌어진 정도
const GUARD = { h: [0, -.09, 0], y: -.42, c: .04, p: .1, r: 0, R: [-.1, 1.33, .24], L: [.12, 1.36, .4], F: [-.17, 0, -.27], G: [.14, 0, .2], e: .1 };
const EASY = { ...GUARD, h: [0, -.05, 0], p: .05, R: [-.14, 1.2, .25], L: [.15, 1.24, .36], F: [-.16, 0, -.2], G: [.14, 0, .15] };
const flip = k => { const m = v => [-v[0], v[1], v[2]], o = { ...k }; for (const q of ['y', 'c', 'r']) if (k[q] !== undefined) o[q] = -k[q]; delete o.R; delete o.L; delete o.F; delete o.G; if (k.h) o.h = m(k.h); if (k.L) o.R = m(k.L); if (k.R) o.L = m(k.R); if (k.G) o.F = m(k.G); if (k.F) o.G = m(k.F); return o; };
// 치기 하나: w 감는 자세, m 지나는 자세, i 닿는 자세, by 닿는 곳(rh lh rf lf)
const HITS = {
  jab: { by: 'lh', w: { L: [.16, 1.33, .28], y: -.3 }, i: { L: [.02, 1.42, .8], h: [0, -.08, .1], y: -.62, c: -.25, p: .12 } },
  cross: { by: 'rh', w: { R: [-.2, 1.3, .08], y: -.62, c: -.12 }, i: { R: [.0, 1.4, .84], L: [.14, 1.34, .2], h: [0, -.1, .17], y: .28, c: .35, p: .16, F: [-.15, .02, -.3] } },
  hook: { by: 'lh', e: 1, w: { L: [.42, 1.3, .14], y: .12, c: .25 }, i: { L: [-.1, 1.42, .56], h: [0, -.1, .1], y: -.75, c: -.5, p: .1, e: 1 }, a: { L: [-.28, 1.38, .34], y: -.85, c: -.6, e: 1 } },
  upper: { by: 'rh', w: { R: [-.2, .92, .12], h: [0, -.27, .02], y: -.6, c: -.3, p: .3 }, m: { R: [-.14, 1.02, .5], h: [0, -.16, .12], y: 0, c: .1, p: .15 }, i: { R: [-.03, 1.66, .52], L: [.18, 1.15, .16], h: [0, .0, .18], y: .4, c: .4, p: -.16, F: [-.14, .05, -.22] }, a: { R: [.02, 1.84, .32], h: [0, .02, .18], y: .5, c: .45, p: -.22 } },
  body: { by: 'rh', w: { R: [-.3, 1.1, .05], y: -.55 }, i: { R: [.0, 1.08, .74], h: [0, -.24, .2], y: .3, c: .35, p: .3 } },
  elbow: { by: 'rh', e: 1, w: { R: [-.34, 1.35, .0], y: -.6, c: -.2 }, i: { R: [.14, 1.38, .26], h: [0, -.16, .26], y: .7, c: .5, p: .2, e: 1.3, F: [-.08, 0, .42], G: [.1, 0, -.28] } },
  big: { by: 'rh', w: { R: [-.34, 1.28, -.3], L: [.1, 1.38, .5], h: [0, -.22, -.12], y: -.95, c: -.45, p: .0 }, i: { R: [.0, 1.38, .9], L: [.28, 1.1, -.04], h: [0, -.24, .3], y: .5, c: .45, p: .26, G: [.15, 0, .46], F: [-.18, 0, -.46] } },
  slam: { by: 'rh', w: { R: [-.16, 1.95, .05], L: [.1, 1.8, .16], h: [0, .0, 0], y: -.3, p: -.25 }, i: { R: [-.03, .3, .56], L: [.34, 1.0, .0], h: [0, -.45, .16], y: .35, c: .2, p: .85, G: [.17, 0, .4], F: [-.2, 0, -.36] } },
  // 어깨로 들이받기
  lean: { by: 'rs', w: { R: [-.05, 1.0, .1], L: [.2, 1.2, .25], h: [0, -.2, -.05], y: -.2, c: -.1, p: .1 }, i: { R: [-.06, .86, .16], L: [.3, 1.05, -.2], h: [0, -.26, .3], y: 1.25, c: .25, p: .34, r: .0, F: [-.02, 0, .56], G: [.1, 0, -.36] } },
  front: { by: 'rf', w: { F: [-.1, .62, .16], h: [0, -.05, -.02], y: 0, p: -.02 }, i: { F: [-.02, 1.0, .9], R: [-.3, 1.05, .0], L: [.2, 1.28, .22], h: [0, -.03, .12], y: .3, p: -.32, G: [.08, 0, .04] } },
  round: { by: 'rf', w: { F: [-.42, .5, -.12], h: [0, -.05, 0], y: -.1, p: .05 }, m: { F: [-.62, .98, .32], h: [0, -.02, .05], y: .55, p: -.05, r: -.3 }, i: { F: [-.02, 1.22, .84], R: [-.34, 1.0, -.1], L: [.14, 1.36, .2], h: [0, .0, .1], y: 1.15, c: -.3, p: -.34, r: -.28, G: [.08, 0, .04] }, a: { F: [.42, 1.0, .58], R: [-.3, 1.05, -.1], h: [0, -.02, .08], y: 1.45, c: -.3, p: -.2, r: -.2, G: [.08, 0, .04] } },
  low: { by: 'rf', w: { F: [-.4, .1, -.2], h: [0, -.14, 0], y: -.2 }, i: { F: [.02, .22, .78], R: [-.3, 1.1, -.05], h: [0, -.16, .06], y: 1.0, c: -.3, p: .05, G: [.08, 0, .04] } },
  side: { by: 'rf', w: { F: [-.12, .78, .2], h: [0, -.04, .0], y: .9, p: .0 }, i: { F: [.0, 1.04, .96], R: [-.22, 1.2, .2], L: [.2, 1.25, -.1], h: [0, -.02, .12], y: 1.5, c: -.2, p: -.5, G: [.06, 0, .02] } },
  axe: { by: 'rf', w: { F: [-.1, 1.0, .5], h: [0, .0, 0], y: .1, p: -.1 }, m: { F: [-.04, 1.68, .46], R: [-.35, 1.1, -.05], h: [0, .03, .05], y: .25, p: -.3, G: [.08, .03, .02] }, i: { F: [-.02, .34, .72], R: [-.3, 1.2, -.1], L: [.24, 1.15, .1], h: [0, -.15, .22], y: .2, p: .36, G: [.08, 0, .0] } },
  // 돌려 쓸기: 몸은 yaw 로 돌고 다리는 땅에 붙인다
  sweep: { by: 'rf', w: { F: [-.3, .02, .3], h: [0, -.42, 0], y: .3, p: .45, G: [.1, 0, .05] }, i: { F: [-.12, .03, .92], R: [-.3, .7, -.3], L: [.3, .95, .25], h: [.03, -.5, -.02], y: .5, p: .42, G: [.1, 0, -.02] } },
  spin: { by: 'rf', w: { F: [-.16, .7, -.1], h: [0, -.03, 0], y: .4, p: .2 }, i: { F: [-.05, 1.28, .86], R: [-.35, 1.1, -.2], L: [.35, 1.1, -.1], h: [0, .02, .06], y: 1.3, c: -.2, p: -.42, r: -.15, G: [.06, .02, .0] } },
  fly: { by: 'rf', w: { F: [-.12, .55, .1], G: [.12, .5, -.1], h: [0, .0, 0], y: .5, p: .1 }, i: { F: [-.02, .84, .98], G: [.1, .5, .12], R: [-.3, 1.1, -.1], L: [.22, 1.25, .1], h: [0, .0, .05], y: 1.2, c: -.2, p: -.42 } },
  dive: { by: 'rf', w: { F: [-.1, .7, .1], G: [.12, .55, -.15], h: [0, .05, 0], p: -.1 }, i: { F: [-.05, .1, .5], G: [.12, .62, .1], R: [-.42, 1.5, -.1], L: [.42, 1.45, -.1], h: [0, .0, .05], y: .3, p: .2 } },
  // 기공: 손바닥
  palm: { by: 'rh', w: { R: [-.24, 1.08, -.02], L: [.1, 1.34, .46], y: -.55, c: -.25, h: [0, -.14, -.04] }, i: { R: [-.02, 1.36, .82], L: [.24, 1.05, .1], h: [0, -.15, .16], y: .3, c: .35, p: .12 } },
  both: { by: 'rh', two: 1, w: { R: [-.2, .98, -.02], L: [.2, .98, -.02], y: 0, c: 0, h: [0, -.2, -.1], p: .1 }, i: { R: [-.08, 1.3, .74], L: [.08, 1.3, .74], h: [0, -.2, .2], y: 0, c: 0, p: .2, G: [.17, 0, .38], F: [-.18, 0, -.34] } },
  sky: { by: 'rh', two: 1, w: { R: [-.28, 1.0, .1], L: [.28, 1.0, .1], y: 0, c: 0, h: [0, -.24, 0], p: .2 }, i: { R: [-.2, 2.0, .16], L: [.2, 2.0, .16], h: [0, .0, 0], y: 0, c: 0, p: -.2, F: [-.18, 0, -.06], G: [.18, 0, .06] } },
  down: { by: 'rh', two: 1, w: { R: [-.16, 1.9, .1], L: [.16, 1.9, .1], y: 0, c: 0, p: -.2 }, i: { R: [-.12, .5, .5], L: [.12, .5, .5], h: [0, -.42, .05], y: 0, c: 0, p: .7, F: [-.2, 0, -.2], G: [.2, 0, .16] } },
  wide: { by: 'rh', two: 1, w: { R: [.2, 1.2, .35], L: [-.2, 1.28, .35], y: 0, c: 0, h: [0, -.16, 0], p: .1 }, i: { R: [-.72, 1.36, .1], L: [.72, 1.36, .1], h: [0, -.14, .04], y: 0, c: 0, p: -.14, F: [-.22, 0, -.1], G: [.22, 0, .1] } },
};
const MIRROR = {}; const hit = k => k[0] !== '-' ? HITS[k] : MIRROR[k] ??= (() => { const h = HITS[k.slice(1)], f = q => q && { ...flip(GUARD), ...flip(q) }; return { ...h, w: f(h.w), m: f(h.m), i: f(h.i), a: f(h.a), by: h.by.replace(/^./, c => c === 'r' ? 'l' : 'r') }; })();
// 치는 차례를 열쇠 자세의 줄로 편다. 감았다가(w) 곧게 뻗고(i) 잠깐 머문 뒤 다음으로 넘어간다
function keys(list, end, rest) { const K = [[0, rest, 's']]; let last = 0; list.forEach((q, n) => { const H = hit(q.k), nx = list[n + 1]?.t ?? end, gap = q.t - last, a = q.a ?? Math.min(.13, gap * .5), full = o => ({ ...GUARD, ...o }); K.push([q.t - a, full(H.w), 's']); if (H.m) K.push([q.t - a * .4, full(H.m), 'l']); K.push([q.t, full(H.i), 'a']); const hold = Math.min(q.hold ?? .05, (nx - q.t) * .3); K.push([q.t + hold, full(H.i), 'l']); if (H.a && nx - q.t > .16) K.push([q.t + hold + .06, full({ ...H.i, ...H.a }), 's']); last = q.t + hold; }); K.push([end, GUARD, 's']); return K; }
const EASE = { s: k => k * k * (3 - 2 * k), l: k => k, a: k => k ** 1.35 };
function mixK(a, b, k) { const o = {}; for (const n of ['h', 'R', 'L', 'F', 'G']) o[n] = a[n].map((v, i) => v + (b[n][i] - v) * k); for (const n of ['y', 'c', 'p', 'r', 'e']) o[n] = (a[n] ?? 0) + ((b[n] ?? 0) - (a[n] ?? 0)) * k; return o; }
const at = (K, t) => { for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [a, p] = K[i - 1], [b, q, e] = K[i]; return mixK(p, q, EASE[e](Math.max(0, t - a) / Math.max(1e-4, b - a))); } return K.at(-1)[1]; };
const q1 = new Quaternion(), toe = (P, s, k) => { const b = B['ball_' + s], f = B['foot_' + s], d = P.p[b].clone().sub(P.p[f]).normalize(), leg = P.p[f].clone().sub(P.p[B['calf_' + s]]).normalize(); P.rotate(f, q1.setFromUnitVectors(d, d.clone().lerp(leg, k).normalize())); };
// 열쇠 자세 하나를 몸에 입힌다
const ANKLE = .1; export function wear(P, k, open) {
  const hip = P.hip; P.sample(open ? 'Spell_Simple_Idle_Loop' : 'Punch_Enter', open ? .5 : .85); const Q = scratch2.sample('Idle_Loop', 0); /* 몸통과 다리는 곧게 선 자세에서, 팔과 주먹은 겨눈 자세에서 가져온다 */
  for (const b of [B.pelvis]) { const keep = [B.clavicle_l, B.clavicle_r].map(c => c); Q.hip.set(0, .9, -.03); const arms = scratch3.copy(P); P.copy(Q); for (const c of keep) P.blend(arms, 1, c); }
  hip.x = k.h[0]; hip.y += k.h[1]; hip.z = -.05 + k.h[2]; P.rotate(B.pelvis, euler(Y, k.y)); P.rotate(B.spine_01, euler(Y, k.c * .5)); P.rotate(B.spine_03, euler(Y, k.c * .5)); for (const b of [B.pelvis, B.spine_01, B.spine_02]) { P.rotate(b, euler(X, k.p / 3)); P.rotate(b, euler(Z, k.r / 3)); } P.rotate(B.neck_01, euler(Y, -(k.y + k.c) * .85)); P.rotate(B.neck_01, euler(X, -k.p * .75)); P.rotate(B.neck_01, euler(Z, -k.r * .7)); P.fk();
  const f = V(Math.sin(k.y), 0, Math.cos(k.y)), x = V(Math.cos(k.y), 0, -Math.sin(k.y));
  for (const [s, v, o] of [['r', k.F, -1], ['l', k.G, 1]]) { const T = V(v[0], v[1] + ANKLE, v[2]); P.ik(s, T, 1, null, f.clone().addScaledVector(x, o * .35).addScaledVector(Y, .1).normalize(), true); const up = sm(.25, .7, v[1]); if (up > 0) toe(P, s, up * .75); else { const b = B['ball_' + s], a = B['foot_' + s], d = P.p[b].clone().sub(P.p[a]).normalize(), want = f.clone().addScaledVector(x, o * .3).setY(-.5).normalize(); P.rotate(a, q1.setFromUnitVectors(d, want)); } P.fk(); }
  for (const [s, v, o] of [['r', k.R, -1], ['l', k.L, 1]]) { const T = V(...v); P.ik(s, T, 1, null, V(o * (.35 + .9 * k.e), -.8 + .9 * k.e, -.35).normalize()); const a = P.p[B['lowerarm_' + s]], h = P.p[B['hand_' + s]], d = h.clone().sub(a).normalize(), n = P.p[B['middle_01_' + s]].clone().sub(h).normalize(); P.rotate(B['hand_' + s], q1.setFromUnitVectors(n, d)); if (open) { const u = P.p[B['index_01_' + s]], p = P.p[B['pinky_01_' + s]], c = u.clone().sub(p).addScaledVector(d, -u.clone().sub(p).dot(d)).normalize(); /* 손바닥이 앞을 보게 세운다 */ const ext = sm(.35, .7, v[2]) * .9; if (ext > 0) { P.rotate(B['hand_' + s], q1.setFromUnitVectors(d, d.clone().lerp(Y, ext).normalize())); void c; } } P.fk(); }
  return P; }
const scratch2 = new Pose(), scratch3 = new Pose();
// 치기를 이어 한 동작으로. list: t 닿는 때, k 치기(앞에 - 를 붙이면 왼쪽), key 피해 이름. mute 는 맞히지 않고 몸짓만
const act = (open, ko, { hits = [], fire = [], last, ...o }) => { const L = hits.map(h => Array.isArray(h) ? { t: h[0], k: h[1], key: h[2], ...h[3] } : h), z = L.at(-1)?.t ?? last ?? .3, free = o.free ?? z + .16, end = o.end ?? free + .1, K = keys(L, end + .12, EASY), live = L.filter(q => !q.mute);
  return { atk: true, hot: 0, reach: fire.length ? 6.5 : 3.4, cx: o.cx ?? z + .08, ...o, ko, free, end, fire: fire.length ? fire : undefined, nocut: !live.length || undefined, hits: L, by: L[0] ? hit(L[0].k).by : 'rh', cuts: live.map(q => [q.t - .025, q.t + .07, q.key]), dur: end + .6, travel: V(0, 0, o.go ? o.go(9) : 0), limb(t) { let b = null; for (const q of L) { if (t < q.t - .13 && b) break; b = q; } return b ? hit(b.k).by : 'rh'; },
    pose(P, t, s) { const k = at(K, t); if (o.key) o.key(k, t); wear(P, k, open); const off = sm(end, end + .45, t); if (off > 0) { const A = scratch.copy(P); guard(P, t, open); A.blend(P, off); P.copy(A); } s.hat = .06; if (o.go) s.move.z = o.go(t); o.body?.(P, t, s); } }; };
// 서 있을 때: 가볍게 겨눈 채 몸을 흔든다
export function guard(P, t, open) { const b = Math.sin(t * 4.4), k = { ...EASY, h: [0, EASY.h[1] - .012 - .012 * b, 0], R: [EASY.R[0], EASY.R[1] + .012 * b, EASY.R[2]], L: [EASY.L[0], EASY.L[1] + .014 * Math.sin(t * 4.4 + .6), EASY.L[2]] }; if (open) { k.R = [-.1, 1.08 + .012 * b, .28]; k.L = [.06, 1.3 + .012 * b, .36]; } return wear(P, k, open); }
const jump = (t, a, b, h) => t > a && t < b ? h * Math.sin((t - a) / (b - a) * Math.PI) : 0, run = (a, b, d) => t => d * sm(a, b, t), many = (n, a, d, ks, x = {}) => Array.from({ length: n }, (_, i) => [a + i * d, ks[i % ks.length], undefined, x]), orb = (t, key, x = {}) => ({ t, key, k: 8, v: 13, far: 6, ...x }), turn = (a, b, n) => (P, t, s) => { s.yaw = Math.PI * 2 * n * sm(a, b, t); s.dust = t > a && t < b ? 1 : 0; };
const FIST = {
  combo: ['빠른 베기', { hits: [[.12, 'jab'], [.34, 'cross'], [.6, 'upper']], beats: [.22, .46], free: .76, pow: .62, go: t => .22 * sm(0, .12, t) + .24 * sm(.24, .34, t) + .3 * sm(.46, .6, t) }],
  cleave: ['강한 베기', { hits: [[.34, 'big']], free: .56, pow: .72, go: run(.18, .34, .5), body(P, t, s) { s.dust = t > .3 && t < .42 ? 2 : 0; } }],
  dash: ['돌진 베기', { hits: [[.3, 'elbow']], free: .46, go: run(.02, .3, 2.5), body(P, t, s) { s.dust = t < .3 ? 2 : 0; } }],
  whirl: ['회오리 베기', { hits: [[.2, '-hook'], [.44, '-hook']], free: .6, wide: 9, body: turn(.06, .5, 2) }],
  shadow: ['잔영참', { hits: [[.24, 'body'], [.42, 'elbow']], pow: .55, free: .6, wide: 9, reach: 5, pass: true, ghost: [.04, .3], go: run(.04, .24, 3.4), body(P, t, s) { s.fade = 1 - .7 * bump(.04, .08, .16, .24, t); s.dust = t < .3 ? 2 : 0; } }],
  dance: ['귀검난무', { hits: [...many(12, .12, .09, ['jab', 'cross', 'hook', 'body']), [1.4, 'upper', 'danceF']], pow: .8, free: 1.6, wide: 1.5, go: t => 1.0 * sm(0, 1.1, t) + .3 * sm(1.2, 1.4, t) }],
  twin: ['제비 베기', { hits: [[.14, 'hook'], [.34, '-hook']], free: .5, go: run(0, .3, .5) }],
  wave: ['초승달', { hits: [[.3, 'big', 0, { mute: 1 }]], shot: .3, free: .52, reach: 8, go: run(.16, .3, .3) }],
  iai: ['발도', { hits: [[.92, 'big', 0, { a: .8 }]], hard: .9, free: 1.14, reach: 4, go: run(.82, .93, 1.3), body(P, t, s) { s.hum = t < .9 ? t / .9 : 0; s.dust = t > .88 && t < 1 ? 3 : 0; } }],
  riposte: ['되받아 베기', { hits: [[.18, '-cross']], free: .36, go: run(0, .18, .7) }],
  slip: ['구름 베기', { hits: [[.24, 'upper']], free: .42, ghost: [0, .2], go: run(0, .24, 1.4), body(P, t, s) { s.dust = t < .25 ? 1 : 0; } }],
  fall: ['낙월', { hits: [[.56, 'slam', 0, { mute: 1, a: .36 }]], burst: { t: .56, r: 1.8 }, free: .84, ghost: [.06, .5], reach: 4, go: run(.06, .54, 2.2), body(P, t, s) { s.move.y = jump(t, .06, .56, 1.5); s.dust = t > .54 && t < .68 ? 3 : 0; } }],
  jolt: ['연환권', { hits: [...many(6, .12, .1, ['jab', 'cross', 'body']), [.86, 'big', 'finish']], free: 1.06, wide: 1.4, go: t => .8 * sm(0, .7, t) + .6 * sm(.7, .86, t) }],
  rising: ['올림주먹', { hits: [[.28, 'upper']], free: .6, lift: 5.2, go: run(.08, .28, .9), body(P, t, s) { s.move.y = jump(t, .24, .58, .5); s.dust = t > .2 && t < .32 ? 2 : 0; } }],
  lean: ['철산고', { hits: [[.3, 'lean']], free: .56, hard: .34, reach: 4.4, wide: 1.5, go: run(.06, .3, 2.6), body(P, t, s) { s.dust = t < .36 ? 3 : 0; } }],
  quaver: ['지진권', { hits: [[.44, 'slam', 0, { mute: 1, a: .32 }]], hard: .5, burst: { t: .44, r: 2.7, key: 'quaver', rings: 2 }, free: .8, body(P, t, s) { s.dust = t > .42 && t < .6 ? 3 : 0; } }],
  hundred: ['백열권', { hits: [...many(18, .18, .07, ['jab', 'cross', 'hook', '-hook', 'body']), [1.66, 'big', 'finish2', { a: .2 }]], flurry: [.14, 1.46], hard: 1.7, free: 1.9, wide: 1.5, far: .4, reach: 4, go: t => .9 * sm(0, 1.4, t) + .7 * sm(1.52, 1.66, t) }],
  onefist: ['일격필살', { hits: [[.84, 'big', 0, { mute: 1, a: .7, hold: .16 }]], hard: 1, cleft: { t: .84, len: 6, w: 1.1 }, pull: .5, free: 1.2, reach: 6, go: run(.74, .85, 1.1), body(P, t, s) { s.hum = t < .82 ? t / .82 : 0; s.dust = t > .82 && t < 1 ? 3 : 0; } }],
};
const KICK = {
  combo: ['빠른 베기', { hits: [[.17, 'front'], [.44, 'round'], [.8, 'spin']], beats: [.3, .58], free: .98, pow: .84, go: t => .25 * sm(0, .17, t) + .25 * sm(.32, .44, t) + .35 * sm(.62, .8, t), body(P, t, s) { s.yaw = Math.PI * 2 * sm(.56, .8, t); } }],
  cleave: ['강한 베기', { hits: [[.44, 'axe', 0, { a: .32 }]], free: .68, pow: .9, go: run(.2, .44, .5), body(P, t, s) { s.dust = t > .42 && t < .54 ? 2 : 0; } }],
  dash: ['돌진 베기', { hits: [[.3, 'fly']], free: .5, go: run(.02, .34, 3.0), body(P, t, s) { s.move.y = jump(t, .04, .46, .5); s.dust = t < .1 ? 2 : 0; } }],
  whirl: ['회오리 베기', { hits: [[.22, 'sweep'], [.5, 'sweep']], free: .68, wide: 9, far: .2, body: turn(.06, .6, 2) }],
  shadow: ['잔영참', { hits: [[.26, 'fly']], free: .5, wide: 9, reach: 5.4, pass: true, ghost: [.04, .4], go: run(.04, .32, 4.2), body(P, t, s) { s.move.y = jump(t, .02, .46, .35); s.fade = 1 - .7 * bump(.04, .08, .22, .3, t); } }],
  dance: ['귀검난무', { hits: [...many(8, .16, .14, ['front', 'round', 'low', '-round']), [1.52, 'spin', 'danceF']], pow: 1.2, free: 1.72, wide: 1.5, go: t => 1.1 * sm(0, 1.2, t) + .3 * sm(1.34, 1.52, t), body(P, t, s) { s.yaw = Math.PI * 2 * sm(1.28, 1.52, t); } }],
  twin: ['제비 베기', { hits: [[.2, 'round'], [.46, '-round']], free: .64, go: run(0, .4, .5) }],
  wave: ['초승달', { hits: [[.34, 'round', 0, { mute: 1 }]], shot: .32, free: .56, reach: 8 }],
  iai: ['발도', { hits: [[.94, 'side', 0, { a: .7 }]], hard: .9, free: 1.16, reach: 4, go: run(.84, .95, 1.2), body(P, t, s) { s.hum = t < .9 ? t / .9 : 0; s.yaw = Math.PI * 2 * sm(.72, .92, t); } }],
  riposte: ['되받아 베기', { hits: [[.2, 'side']], free: .4, go: run(0, .2, .6) }],
  slip: ['구름 베기', { hits: [[.24, 'sweep']], free: .46, wide: 2, ghost: [0, .2], go: run(0, .24, 1.3), body: turn(.08, .34, 1) }],
  fall: ['낙월', { hits: [[.56, 'dive', 0, { mute: 1, a: .2 }]], burst: { t: .56, r: 1.8 }, free: .82, ghost: [.06, .5], reach: 4, go: run(.06, .54, 2.4), body(P, t, s) { s.move.y = jump(t, .05, .57, 1.9); s.yaw = Math.PI * 2 * sm(.1, .4, t); s.dust = t > .54 && t < .68 ? 3 : 0; } }],
  trip: ['걸어 차기', { hits: [[.2, 'sweep'], [.48, 'spin']], lift: 3.6, free: .66, wide: 9, far: .2, body: turn(.06, .5, 2) }],
  heel: ['내려찍기', { hits: [[.2, 'front'], [.58, 'axe', 'finish', { a: .3 }]], free: .8, go: t => .4 * sm(0, .2, t) + .4 * sm(.3, .58, t), body(P, t, s) { s.move.y = jump(t, .28, .6, .45); s.dust = t > .56 && t < .7 ? 3 : 0; } }],
  squall: ['질풍 연각', { hits: [...many(7, .14, .09, ['round', 'front', 'low', 'side']), [.96, 'spin', 'finish']], free: 1.14, wide: 1.5, far: .3, flurry: [.1, .74], go: run(0, .95, 1.4), body(P, t, s) { s.yaw = Math.PI * 2 * sm(.76, .96, t); } }],
  flykick: ['날아차기', { hits: [[.22, 'fly'], [.36, '-fly'], [.5, 'fly']], free: .68, reach: 5.4, lift: 2.4, go: run(.04, .5, 3.8), body(P, t, s) { s.move.y = jump(t, .02, .64, .75); s.dust = t < .1 ? 3 : 0; } }],
  ascend: ['승천각', { hits: [[.3, 'round', 0, { a: .2 }], [.46, 'spin'], [.62, 'round'], [.78, 'spin'], [.94, 'round'], [1.3, 'axe', 'finish2', { a: .26 }]], hard: 1.35, lift: 4.6, dragon: [.24, 1.0], free: 1.5, wide: 9, far: .3, reach: 4, go: run(.1, .9, .8), body(P, t, s) { s.yaw = Math.PI * 2 * 4 * sm(.2, 1.05, t); s.move.y = 2.1 * sm(.24, .9, t) * (1 - sm(1.1, 1.3, t) ** 1.5); s.dust = t < .36 || t > 1.28 && t < 1.45 ? 3 : 0; } }],
  comet: ['유성각', { hits: [[.8, 'dive', 0, { mute: 1, a: .26, hold: .14 }]], hard: 1, burst: { t: .8, r: 2.7, key: 'comet', rings: 3 }, meteor: [.5, .8], ghost: [.1, .76], free: 1.12, reach: 6, go: run(.46, .8, 3.2), body(P, t, s) { s.move.y = t < .5 ? 3.6 * sm(.06, .5, t) : 3.6 * (1 - Math.min(1, (t - .5) / .3) ** 2); s.yaw = Math.PI * 4 * sm(.1, .48, t); s.dust = t > .79 && t < .95 ? 3 : 0; } }],
};
const KI = {
  combo: ['빠른 베기', { hits: [[.2, 'palm', 0, { mute: 1 }], [.48, '-palm', 0, { mute: 1 }], [.84, 'both', 0, { mute: 1 }]], fire: [orb(.2, 'xcombo'), orb(.48, 'xcombo'), orb(.84, 'xcombo3', { big: 1 })], beats: [.33, .62], free: 1.02, cx: .9, go: t => .12 * sm(0, .2, t) }],
  cleave: ['강한 베기', { hits: [[.5, 'both', 0, { mute: 1, a: .38 }]], fire: [orb(.5, 'xcleave', { big: 1, v: 16 })], free: .74, body(P, t, s) { s.hum = t < .48 ? t / .48 : 0; } }],
  dash: ['돌진 베기', { hits: [[.3, 'palm']], free: .5, go: run(.02, .3, 2.5), body(P, t, s) { s.dust = t < .3 ? 2 : 0; } }],
  whirl: ['회오리 베기', { hits: [[.36, 'wide', 0, { mute: 1 }]], fire: [orb(.36, 'xwhirl', { n: 9, fan: 5.585, far: 4 })], free: .6, body: turn(.06, .36, 1) }],
  shadow: ['잔영참', { hits: [[.34, 'both', 0, { mute: 1 }]], fire: [orb(.34, 'xshadow', { n: 3, fan: .36 })], free: .56, ghost: [.02, .26], go: run(.02, .26, -1.6), body(P, t, s) { s.fade = 1 - .5 * bump(.04, .1, .18, .28, t); s.dust = t < .3 ? 1.5 : 0; } }],
  dance: ['귀검난무', { hits: [...many(8, .18, .14, ['palm', '-palm'], { mute: 1 }), [1.6, 'both', 0, { mute: 1 }]], fire: [...Array.from({ length: 8 }, (_, i) => orb(.18 + i * .14, 'xdance', { aim: .1 })), orb(1.6, 'xdanceF', { big: 1 })], free: 1.8 }],
  twin: ['제비 베기', { hits: [[.2, 'palm', 0, { mute: 1 }], [.42, '-palm', 0, { mute: 1 }]], fire: [orb(.2, 'xtwin'), orb(.42, 'xtwin')], free: .6 }],
  wave: ['초승달', { hits: [[.4, 'both', 0, { mute: 1 }]], fire: [orb(.4, 'xwave', { pierce: 1, big: 1, far: 8 })], free: .62 }],
  iai: ['발도', { hits: [[.92, 'both', 0, { mute: 1, a: .76 }]], hard: .9, fire: [orb(.92, 'xiai', { pierce: 1, big: 2, v: 20, far: 9 })], free: 1.14, reach: 8, body(P, t, s) { s.hum = t < .9 ? t / .9 : 0; } }],
  riposte: ['되받아 베기', { hits: [[.2, 'palm']], free: .4, go: run(0, .2, .6) }],
  slip: ['구름 베기', { hits: [[.28, 'palm', 0, { mute: 1 }]], fire: [orb(.28, 'xslip')], free: .46, ghost: [0, .24], go: run(0, .26, 1.3), body(P, t, s) { s.dust = t < .26 ? 1 : 0; } }],
  fall: ['낙월', { hits: [[.56, 'down', 0, { mute: 1, a: .3 }]], burst: { t: .56, r: 2.1 }, free: .84, ghost: [.06, .5], reach: 4, go: run(.06, .54, 1.8), body(P, t, s) { s.move.y = jump(t, .06, .56, 1.5); s.dust = t > .54 && t < .68 ? 3 : 0; } }],
  push: ['장풍', { hits: [[.46, 'both', 0, { mute: 1, a: .36 }]], hard: .5, fire: [orb(.46, 'xpush', { pierce: 1, big: 2, v: 12, far: 7.5 })], free: .72, go: run(.46, .6, -.3), body(P, t, s) { s.hum = t < .45 ? t / .45 : 0; s.dust = t > .44 && t < .6 ? 2 : 0; } }],
  deflect: ['흘려 내기', { hits: [[.3, 'palm']], free: .5, wide: 2, reach: 3.4, ghost: [0, .26], go: run(.02, .26, 1.1), body(P, t, s) { s.yaw = Math.PI * 2 * sm(.02, .28, t); s.dust = t < .3 ? 1.2 : 0; } }],
  drunk: ['취권', { hits: [[.18, '-hook'], [.38, 'body'], [.56, '-palm'], [.72, 'elbow'], [1.0, 'both', 'finish', { a: .2 }]], ghost: [.1, .7], free: 1.2, wide: 1.6, reach: 3.6, go: run(0, 1, 1.5), key(k, t) { const e = bump(.05, .2, .75, .95, t), w = Math.sin(t * 9); k.r += .3 * w * e; k.p += .16 * Math.cos(t * 9) * e; k.h = [k.h[0] + .12 * w * e, k.h[1] - .06 * e, k.h[2]]; } }],
  shout: ['사자후', { hits: [[.44, 'wide', 0, { mute: 1, a: .34, hold: .2 }]], hard: .6, shout: { t: .44, r: 3.7 }, free: .84, reach: 4, body(P, t, s) { P.rotate(B.neck_01, euler(X, .25 * bump(.05, .3, .36, .44, t) - .3 * bump(.38, .46, .7, .84, t))); s.dust = t > .42 && t < .7 ? 3 : 0; } }],
  heaven: ['천지장', { hits: [[.3, 'sky', 0, { mute: 1 }], [.86, 'down', 0, { mute: 1, a: .2, hold: .14 }]], hard: 1, heaven: { t: .34, r: 2.7, lag: .54 }, free: 1.16, reach: 8, body(P, t, s) { s.dust = t > .84 && t < 1 ? 3 : 0; } }],
  mandala: ['만다라장', { hits: [[.34, 'wide', 0, { mute: 1, a: .26 }], [.7, 'sky', 0, { mute: 1 }], [1.16, 'both', 0, { mute: 1 }]], hard: 1.2, ring: [.3, 1.16], fire: [...Array.from({ length: 10 }, (_, i) => ({ t: .5 + i * .07, key: 'xmandala', k: 9, home: 1, aim: 1.4, v: 12, far: 11 }))], free: 1.34 }],
};
// 패링: 두 팔을 세워 받고 밀어낸다
const parry = open => { const K = [[0, EASY], [.1, { ...GUARD, h: [0, -.16, -.06], y: -.1, c: 0, p: .12, R: [-.07, 1.5, .34], L: [.09, 1.44, .4], e: .4 }, 's'], [.5, { ...GUARD, h: [0, -.16, -.06], y: -.1, c: 0, p: .12, R: [-.07, 1.5, .34], L: [.09, 1.44, .4], e: .4 }, 'l'], [.62, { ...GUARD, R: [-.3, 1.4, .5], L: [.3, 1.36, .5], y: 0, e: .6 }, 's'], [1, EASY, 's']].map(k => [k[0], k[1], k[2] || 's']); return { ...MOVES.block, dur: 1.5, free: .55, pose(P, t, s) { wear(P, at(K, t), open); if (t > 1) { const A = scratch.copy(P); guard(P, t, open); A.blend(P, sm(1, 1.4, t)); P.copy(A); } s.hat = .06; } }; };
const still = open => ({ ...MOVES.idle, pose(P, t, s) { guard(P, t, open); s.hat = .1; } }), lower = open => ({ hidden: true, hot: 0, free: .03, dur: .45, ease: .16, travel: V(0, 0, 0), pose(P, t) { guard(P, t, open); } });
export const STYLE = [FIST, KICK, KI].map((L, w) => { const o = Object.fromEntries(Object.entries(L).map(([k, [ko, v]]) => [k, act(w === 2, ko, v)])); o.idle = still(w === 2); o.block = parry(w === 2); o.outA = o.outB = lower(w === 2); return o; });
for (const S of STYLE) for (const k in S) if (!MOVES[k]) MOVES[k] = { ko: S[k].ko, atk: true, nocut: true, dur: S[k].dur, free: S[k].free, reach: S[k].reach, travel: V(0, 0, 0), pose: MOVES.idle.pose };
