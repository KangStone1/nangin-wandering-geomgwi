// 동작표: 모션 클립을 섞고 시간을 비틀어 낭인의 동작을 만든다. 모두 칼을 꽂은 자세에서 시작해 꽂은 자세로 끝난다.
import { Vector3 } from 'three';
import { CLIPS, Pose, B, euler } from './rig.js';
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const bump = (a, b, c, d, t) => sm(a, b, t) * (1 - sm(c, d, t));
const X = new Vector3(1, 0, 0);
const scratch = new Pose();
// 디딘 발이 미끄러지지 않는 이동 속도를 클립에서 잰다
function speed(name, pose = (P, t) => P.sample(name, t)) { const c = CLIPS[name], h = 1 / 60, P = new Pose(); let s = 0, n = 0; for (let t = 0; t < c.dur - h; t += h) { pose(P, t); P.fk(); const f = P.p[B.ball_l].y < P.p[B.ball_r].y ? B.ball_l : B.ball_r, y = P.p[f].y, z = P.p[f].z; pose(P, t + h); P.fk(); if (y < .045) { s += (z - P.p[f].z) / h; n++; } } return n ? s / n : 1; }
const end = name => { const c = CLIPS[name], o = (c.n - 1) * 3, i = CLIPS.Idle_Loop.p; return new Vector3(c.p[o] - i[0], 0, c.p[o + 2] - i[2]); };
function stand(P, t) { P.sample('Idle_Loop', t, true); P.rotate(B.spine_01, euler(X, .035 * Math.sin(t / 2.5 * 2 * Math.PI))); P.rotate(B.neck_01, euler(X, .06)); return P; }
// 납도: a 시점부터 1.15초
export function noto(s, t, a) { if (t < a) return; const k = t - a; s.draw = 1 - sm(0, .42, k); s.slide = k < .5 ? .36 : .36 * (1 - sm(.5, .86, k)); s.rgrip = Math.max(s.rgrip, sm(0, .3, k) * (1 - sm(.92, 1.2, k))); s.lhand = Math.max(s.lhand, sm(.05, .4, k)); }
function draw(s, t, a) { if (t < a) { s.draw = 0; s.slide = 0; return; } const k = t - a; s.slide = .4 * sm(0, .05, k); s.draw = sm(.03, .1, k); s.rgrip = Math.max(s.rgrip, 1 - sm(.08, .14, k)); }
const loco = (name, spd, st) => { const v = speed(name) * spd, d = CLIPS[name].dur / spd; return { dur: d, loop: true, speed: v, pose(P, t, s) { P.sample(name, t * spd, true); Object.assign(s, st); } }; };
// 가볍게 뛰기: 뛰는 동작에 선 자세를 섞어 보폭을 줄인다. 이동 속도는 줄어든 보폭에서 다시 잰다
const jog = (spd, calm) => { const c = 'Jog_Fwd_Loop', f = (P, t) => P.sample(c, t, true).blend(scratch.sample('Idle_Loop', 0), calm); return { dur: CLIPS[c].dur / spd, loop: true, speed: speed(c, f) * spd, pose(P, t, s) { f(P, t * spd); Object.assign(s, { lhand: 1, hat: .04, dust: .12 }); } }; };
const rec = (clip, free) => ({ hidden: true, hot: 0, free, dur: 2.2, get travel() { return end(clip).sub(end(clip.slice(0, -4))); }, pose(P, t, s) { const a = end(clip.slice(0, -4)); P.sample(clip, t); P.hip.sub(a); s.draw = 1; if (t > .7) { scratch.copy(P); stand(P, t); P.hip.add(this.travel); scratch.blend(P, sm(.7, 1.2, t)); P.copy(scratch); } if (t > .7) noto(s, t, .85); } });
// 커맨드 기술의 공통 틀: 곧바로 뽑아 cut(P, t, s) 로 움직이고, end 에 선 자세로 돌아가며 칼을 넣는다. go(t) 는 앞으로 나아간 거리
const art = (ko, o) => ({ ko, art: true, hot: .14, dur: o.end + 1.5, cx: o.free, travel: new Vector3(0, 0, o.go ? o.go(9) : 0), ...o, pose(P, t, s) { stand(P, t); s.rgrip = sm(0, .06, t); o.cut(scratch, Math.min(t, o.end + .5), s); scratch.hip.x = 0; scratch.hip.z = -.05; P.blend(scratch, sm(0, .07, t) * (1 - sm(o.end, o.end + .45, t))); if (o.go) s.move.z = o.go(t); draw(s, t, .02); noto(s, t, o.end + .1); } });
const seg = (t, ...k) => { for (let i = 0; i < k.length - 2; i += 2) if (t < k[i + 2]) return k[i + 1] + (k[i + 3] - k[i + 1]) * Math.max(0, t - k[i]) / (k[i + 2] - k[i]); return k[k.length - 1]; };
export const MOVES = {
  idle: { ko: '대기', dur: 5, loop: true, pose(P, t, s) { stand(P, t); s.lhand = 1; s.hat = .14 + .03 * Math.sin(t / 5 * 2 * Math.PI); } },
  walk: { ko: '걷기', ...loco('Walk_Loop', .92, { lhand: 1, hat: .14 }) },
  run: { ko: '달리기', ...jog(.88, .2) },
  iai: { ko: '발도', hot: 1.2, free: 1.42, dur: 3.7, travel: end('Sword_Regular_A_Rec'), pose(P, t, s) {
    stand(P, t); const low = sm(0, .4, t); scratch.sample('Crouch_Idle_Loop', t * .5, true); P.blend(scratch, low * .8); P.rotate(B.spine_01, euler(X, low * .12)); s.rgrip = sm(.05, .32, t); s.lhand = 1 - sm(1.0, 1.1, t); s.hat = .12 + .1 * low;
    const g = t - .95; if (g > 0) { scratch.sample('Sword_Regular_A', .05 + g * 1.05); if (g > .36) { const h = g - .36; if (h > .42) scratch.sample('Sword_Regular_A_Rec', h - .42); s.hat = .1; } P.blend(scratch, sm(0, .1, g)); s.dust = g < .45 ? 1 : 0; }
    draw(s, t, 1.08); if (t > 1.3) noto(s, t, 2.3); if (t > 2.65) { scratch.copy(P); stand(P, t); P.hip.add(this.travel); scratch.blend(P, sm(2.65, 3.2, t)); P.copy(scratch); } } },
  combo: { ko: '빠른 베기', hot: 0.32, free: 1.85, dur: 4.1, travel: end('Sword_Regular_Combo'), pose(P, t, s) {
    stand(P, t); s.rgrip = sm(0, .16, t); s.lhand = 1 - sm(.1, .25, t); const c = t - .12; if (c > 0) { scratch.sample('Sword_Regular_Combo', c); P.blend(scratch, sm(0, .12, c)); } s.dust = bump(.2, .25, 1.7, 1.8, t) * .5;
    draw(s, t, .2); if (t > 1) noto(s, t, 2.75); if (t > 2.6) { scratch.copy(P); stand(P, t); P.hip.add(this.travel); scratch.blend(P, sm(2.6, 3.2, t)); P.copy(scratch); } } },
  cleave: { ko: '강한 베기', hot: .38, free: 1.06, dur: 2.6, travel: new Vector3(0, 0, 0), pose(P, t, s) { t *= 1.32;
    stand(P, t); s.rgrip = sm(.05, .3, t); s.lhand = 1 - sm(.3, .45, t); const c = t - .3; let u = c < .45 ? c * .8 : c < .8 ? .36 + (c - .45) * 1.25 : c < 1.1 ? .7975 + (c - .8) * .25 : .8725 + (c - 1.1); if (c > 0) { scratch.sample('Sword_Attack', u); P.blend(scratch, sm(0, .25, c)); } s.dust = bump(1.0, 1.05, 1.2, 1.25, t);
    draw(s, t, .38); s.two = bump(.5, .75, 1.7, 2.0, t); if (t > 1) noto(s, t, 2.0); const e = sm(1.7, 2.25, t); if (e > 0) { scratch.copy(P); stand(P, t); scratch.blend(P, e); P.copy(scratch); } } },
  dash: { ko: '돌진 베기', hot: 0.32, free: 1.0, dur: 3.1, travel: end('Sword_Dash_RM'), pose(P, t, s) {
    stand(P, t); s.rgrip = sm(0, .18, t); s.lhand = 1 - sm(.1, .25, t); const c = t - .12; if (c > 0) { scratch.sample('Sword_Dash_RM', c); P.blend(scratch, sm(0, .12, c)); } s.dust = bump(.2, .25, .8, .9, t);
    draw(s, t, .2); if (t > .9) noto(s, t, 1.6); if (t > 1.45) { scratch.copy(P); stand(P, t); P.hip.add(this.travel); scratch.blend(P, sm(1.45, 1.95, t)); P.copy(scratch); } } },
  block: { ko: '패링', nocut: true, hot: 0.28, free: 0.55, dur: 3.0, travel: new Vector3(0, 0, 0), pose(P, t, s) {
    stand(P, t); s.rgrip = sm(0, .15, t); s.lhand = 1 - sm(.1, .3, t); const c = t - .1; if (c > 0) { scratch.sample('Sword_Block', c < .5 ? c : c < 1.1 ? .5 + (c - .5) * .5 : .8 + (c - 1.1)); P.blend(scratch, bump(0, .15, 1.35, 1.7, c)); }
    draw(s, t, .16); s.two = bump(.25, .4, 1.4, 1.6, t); if (t > .9) noto(s, t, 1.6); } },
  // 연속 베기를 1타·2타에서 멈췄을 때의 마무리
  outA: rec('Sword_Regular_A_Rec', .14), outB: rec('Sword_Regular_B_Rec', .16),
  roll: { ko: '구르기', dur: .74, free: .56, travel: new Vector3(0, 0, 2.9), pose(P, t, s) { const k = t / .74; P.sample('Roll', .06 + k * 1.2); P.hip.x = 0; P.hip.z = -.05; s.move.set(0, 0, 2.9 * (1 - (1 - k) ** 1.7)); s.dust = k > .15 && k < .7 ? .7 : 0; s.hat = 0; } },
  down: { hidden: true, dur: 2.0, free: 1.75, travel: new Vector3(0, 0, -1.6), pose(P, t, s) { if (t < .72) P.sample('Hit_Knockback', .05 + t * 1.08); else P.sample('LayToIdle', (t - .72) * 1.3); s.move.set(0, 0, -1.6 * sm(0, .7, t)); s.dust = t > .3 && t < .5 ? 1 : 0; } },
  hurt: { ko: '피격', free: .28, dur: 1.0, travel: new Vector3(0, 0, 0), pose(P, t, s) { stand(P, t); s.lhand = 1 - .8 * bump(0, .06, .3, .6, t); scratch.sample('Hit_Head', Math.min(t * 1.1, .43)); P.blend(scratch, bump(0, .04, .25, .6, t)); const k = bump(0, .07, .2, .75, t); P.rotate(B.spine_01, euler(X, -.28 * k)); P.hip.z -= .07 * k; s.hat = .14 - .25 * k; } },
  death: { ko: '쓰러짐', dur: 3.4, travel: new Vector3(0, 0, 0), pose(P, t, s) { stand(P, t); scratch.sample('Death01', t); P.blend(scratch, sm(0, .2, t)); s.lhand = 1 - sm(0, .3, t); s.dust = bump(1.1, 1.15, 1.3, 1.35, t); } },
  whirl: art('회오리 베기', { free: .82, end: .9, wide: 9, pulses: [.4], go: t => .7 * sm(.05, .7, t), cut(P, t, s) { P.sample('Sword_Regular_A', seg(t, 0, .1, .12, .24, .7, .3, 1, .46)); s.yaw = -Math.PI * 4 * sm(.04, .78, t); s.dust = t < .7 ? .9 : 0; s.hat = 0; } }),
  shadow: art('잔영참', { free: .72, end: .85, wide: 9, reach: 5.5, pass: true, ghost: [.1, .42], go: t => 4.4 * sm(.12, .34, t), cut(P, t, s) { P.sample('Sword_Dash_RM', seg(t, 0, .1, .12, .3, .34, .62, .8, .85)); s.fade = 1 - .75 * bump(.08, .14, .3, .4, t); s.dust = t < .4 ? 2 : 0; } }),
  dance: art('귀검난무', { free: 2.05, end: 2.2, wide: 1.6, pulses: [.1, .3, .5, .7, .9, 1.1, 1.3, 1.62], go: t => 1.9 * sm(.1, 1.5, t) + .5 * sm(1.5, 1.8, t), cut(P, t, s) { if (t < 1.5) P.sample('Sword_Regular_Combo', (t * 2.3) % 1.72); else { P.sample('Sword_Attack', seg(t, 1.5, .3, 1.62, .44, 1.78, .8, 2.3, .9)); s.two = bump(1.5, 1.6, 2, 2.1, t); } s.dust = t < 1.7 ? .7 : 0; } }),
  twin: art('제비 베기', { free: .66, end: .78, pulses: [.3], go: t => .9 * sm(.05, .5, t), cut(P, t, s) { P.sample('Sword_Regular_Combo', seg(t, 0, .08, .55, 1.02, .9, 1.2)); s.dust = t < .5 ? .5 : 0; } }),
  wave: art('초승달', { free: .72, end: .85, reach: 8, shot: .3, nocut: true, go: t => .3 * sm(.2, .4, t), cut(P, t, s) { P.sample('Sword_Attack', seg(t, 0, .22, .2, .4, .36, .8, .9, .9)); s.two = bump(.05, .15, .6, .75, t); } }),
  riposte: art('되받아 베기', { free: .55, end: .7, go: t => .8 * sm(.03, .25, t), cut(P, t, s) { P.sample('Sword_Regular_B', seg(t, 0, .06, .32, .56, .7, .56)); s.dust = t < .3 ? .6 : 0; } }),
  slip: art('구름 베기', { free: .55, end: .7, reach: 3.8, go: t => 1.7 * sm(0, .32, t), cut(P, t, s) { P.sample('Sword_Regular_A', seg(t, 0, .06, .34, .46, .7, .46)); P.rotate(B.spine_01, euler(X, .25 * bump(0, .1, .35, .6, t))); s.dust = t < .35 ? 1 : 0; } }),
  fall: art('낙월', { free: 1.02, end: 1.15, reach: 4, nocut: true, ghost: [.06, .5], burst: { t: .6, r: 1.8 }, go: t => 2.3 * sm(.06, .58, t), cut(P, t, s) { P.sample('NinjaJump_Start', Math.min(.45, .1 + t * .8)); if (t > .26) { const q = new Pose().sample('Sword_Attack', seg(t, .26, .3, .5, .44, .62, .8, 1.2, .88)); P.blend(q, sm(.26, .44, t)); } s.two = bump(.25, .4, .95, 1.1, t); s.move.y = t > .06 && t < .6 ? 1.75 * Math.sin((t - .06) / .54 * Math.PI) : 0; s.dust = t > .58 && t < .72 ? 3 : 0; } }),
  // 전직 기술
  triple: art('삼단 베기', { free: 1.02, end: 1.12, wide: 1.5, reach: 4.2, pulses: [.5, .84], stab: t => t > .86 && t < .96, go: t => .9 * sm(.02, .2, t) + .8 * sm(.34, .5, t) + .9 * sm(.62, .82, t), cut(P, t, s) { P.sample('Sword_Regular_Combo', seg(t, 0, .08, .26, .5, .55, 1.02, .66, 1.2, .92, 1.72, 1.2, 1.8)); s.dust = t < .85 ? .8 : 0; } }),
  flow: art('받아 흘리기', { free: .74, end: .86, wide: 9, reach: 3.2, pass: true, ghost: [0, .34], go: t => 2.3 * sm(.02, .26, t), cut(P, t, s) { P.sample('Sword_Regular_B', seg(t, 0, .04, .24, .08, .46, .56, .9, .56)); P.rotate(B.spine_01, euler(X, .3 * bump(0, .08, .2, .4, t))); s.yaw = -Math.PI * sm(.12, .36, t); s.dust = t < .3 ? 1.2 : 0; } }),
  saw: art('톱날 긁기', { free: 1.0, end: 1.1, wide: 1.5, reach: 3.4, pulses: [.2, .36, .52, .7], go: t => 1.1 * sm(.02, .2, t) + .3 * sm(.6, .8, t), cut(P, t, s) { if (t < .62) P.sample('Sword_Regular_A', .12 + .3 * Math.abs(((t * 6.2) % 2) - 1)); else { P.sample('Sword_Attack', seg(t, .62, .3, .72, .44, .86, .8, 1.3, .9)); s.two = bump(.62, .7, 1, 1.1, t); } s.dust = t < .8 ? .6 : 0; } }),
  gore: art('피의 칼', { free: .76, end: .9, reach: 8, shot: .32, shotKey: 'gore', nocut: true, go: t => .4 * sm(.2, .4, t), cut(P, t, s) { P.sample('Sword_Attack', seg(t, 0, .18, .22, .4, .38, .8, .95, .9)); s.two = bump(.05, .15, .6, .75, t); } }),
  flurry: art('연속 찌르기', { free: .92, end: 1, wide: .8, reach: 4, pulses: [.22, .34, .46, .58], stab: t => t > .08 && t < .78, go: t => 1.1 * sm(.02, .16, t) + .5 * sm(.2, .74, t), cut(P, t, s) { P.sample('Sword_Dash_RM', .34); P.rotate(B.spine_01, euler(X, -.12)); const k = Math.max(0, t - .1) / .12, w = x => { x = x - Math.floor(x); return x < .3 ? x / .3 : 1 - (x - .3) / .7; }; s.tilt = 0; s.thrust = bump(0, .07, .8, .95, t); s.tr = w(k / 2); s.tl = w(k / 2 + .5); s.dust = t < .7 ? .4 : 0; } }),
  cross: art('교차 베기', { free: .72, end: .84, wide: 1.7, reach: 3.8, lag: 0, go: t => 1.2 * sm(.1, .36, t), cut(P, t, s) { P.sample('Sword_Regular_A', seg(t, 0, .02, .16, .06, .36, .4, .9, .46)); P.rotate(B.spine_01, euler(X, .2 * bump(.1, .25, .4, .7, t))); s.dust = t > .1 && t < .4 ? 1 : 0; } }),
};
for (const k of ['triple', 'flow', 'saw', 'gore', 'flurry', 'cross', 'combo', 'cleave', 'iai', 'dash', 'whirl', 'shadow', 'dance', 'twin', 'wave', 'riposte', 'slip', 'fall']) MOVES[k].atk = true; Object.assign(MOVES.iai, { reach: 6, cx: 1.34 }); Object.assign(MOVES.dash, { reach: 6, wide: 2.4, cx: .8, ghost: [.15, .75] });
