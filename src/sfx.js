// 효과음: 전부 그 자리에서 만든다. 첫 터치 이후에만 소리가 난다.
let C = null, out, noise, bus, wind; const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
export const sfx = { mute: get('nangin_mute') === '1', hush: get('nangin_hush') === '1', get ctx() { return C; }, get out() { return out; }, get bus() { return bus; }, save() { put('nangin_mute', this.mute ? 1 : 0); put('nangin_hush', this.hush ? 1 : 0); session(); } };
// 아이폰: '재생'으로 알려야 무음 스위치가 켜져 있어도 들린다. 소리를 끄면 다른 앱의 음악을 막지 않는다
function session() { try { if (navigator.audioSession) navigator.audioSession.type = sfx.mute ? 'ambient' : 'playback'; } catch {} }
// 아이폰은 손가락을 뗄 때(touchend·click)만 소리를 켤 수 있어 여러 번 불린다. 전화나 잠금 뒤에는 interrupted 로 멈춰 있다
export function wake() {
  if (C) { if (C.state !== 'running') C.resume().catch(() => {}); return; }
  session(); try { C = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  out = C.createDynamicsCompressor(); const g = C.createGain(); g.gain.value = .9; out.connect(g).connect(C.destination);
  noise = C.createBuffer(1, C.sampleRate * 2, C.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  bus = C.createGain(); bus.gain.value = 0; bus.connect(g); { const e = C.createDelay(1), f = C.createGain(), l = C.createBiquadFilter(); e.delayTime.value = .31; f.gain.value = .34; l.type = 'lowpass'; l.frequency.value = 1900; bus.connect(e); e.connect(l).connect(f).connect(e); l.connect(g); } // 배경음은 메아리를 얹는다
  { const s = C.createBufferSource(), f = C.createBiquadFilter(); wind = C.createGain(); wind.gain.value = .05; s.buffer = noise; s.loop = true; f.type = 'lowpass'; f.frequency.value = 420; s.connect(f).connect(wind).connect(bus); s.start(); }
  { const s = C.createBufferSource(); s.buffer = C.createBuffer(1, 1, C.sampleRate); s.connect(out); s.start(); } C.resume?.().catch?.(() => {});
}
export const sleep = () => { if (C?.state === 'running') C.suspend().catch(() => {}); };
const nz = (t, dur, f0, f1, q, v, type = 'bandpass') => { const s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(); s.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur * .15); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * .5, dur + .05); };
const tn = (t, dur, f0, f1, v, type = 'sine') => { const o = C.createOscillator(), g = C.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + .02); };
const S = {
  swing: t => { const k = .9 + Math.random() * .3; nz(t, .18, 900 * k, 3800 * k, 1.2, .35); },
  hit: t => { tn(t, .13, 190, 48, .8); nz(t, .07, 2600, 700, .8, .8); nz(t + .015, .22, 5200, 1800, 2.5, .3); },
  heavy: t => { tn(t, .28, 150, 34, 1.1); nz(t, .1, 1900, 380, .7, 1); nz(t + .02, .4, 6000, 1500, 2, .4); },
  parry: t => { for (const [f, v] of [[2130, .3], [3170, .22], [4710, .14], [6230, .08]]) tn(t, .7, f, f * .985, v, 'triangle'); nz(t, .05, 7000, 4000, 1, .7); },
  hurt: t => { tn(t, .22, 110, 45, 1); nz(t, .14, 700, 250, .8, .8); }, warn: t => tn(t, .16, 1500, 1900, .07, 'triangle'),
  heavySwing: t => { nz(t, .34, 320, 1400, 1, .7); tn(t, .3, 90, 60, .25); },
  slam: t => { tn(t, .55, 120, 26, 1.4); nz(t, .3, 900, 120, .6, 1.2); nz(t + .05, .5, 3000, 500, .8, .35); },
  rumble: t => { tn(t, .9, 60, 28, .9); nz(t, 1, 260, 90, .7, .8); }, leap: t => nz(t, .4, 250, 900, .8, .5),
  roar: t => { for (const [f, v] of [[92, .5], [138, .35], [71, .5]]) { tn(t, 1.4, f * 1.25, f * .7, v, 'sawtooth'); } nz(t, 1.4, 900, 350, .8, .7); },
  fall: t => { tn(t, 1.2, 180, 30, 1); nz(t, .8, 2500, 200, .7, .7); }, roll: t => nz(t, .3, 500, 1100, .8, .28), clear: t => { [220, 261.6, 329.6, 440].forEach((f, i) => tn(t + i * .16, 1.4, f, f, .16, 'triangle')); },
  drum: t => tn(t, .4, 105, 42, .55), rim: t => nz(t, .05, 1700, 900, 2, .16),
  creak: t => { tn(t, .5, 150, 95, .22, 'sawtooth'); nz(t, .5, 500, 1300, 6, .3); }, knock: t => { tn(t, .09, 210, 110, .5); nz(t, .05, 1500, 600, 1.5, .4); }, pick: t => { tn(t, .12, 880, 1320, .16, 'triangle'); tn(t + .07, .2, 1320, 1760, .14, 'triangle'); },
  chest: t => { tn(t, .2, 160, 70, .8); nz(t, .3, 900, 3500, 1, .5); [523, 659, 784].forEach((f, i) => tn(t + .06 + i * .07, .5, f, f, .13, 'triangle')); },
  jackpot: t => { tn(t, .6, 130, 32, 1.2); nz(t, .7, 700, 6000, .8, .7); [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tn(t + .08 + i * .09, 1.3, f, f, .14, 'triangle')); },
  noto: t => { nz(t, .12, 3500, 6500, 4, .12); nz(t + .16, .03, 2400, 1800, 3, .4); }, draw: t => nz(t, .22, 3000, 8000, 6, .22),
};
export const play = n => { if (C && !sfx.mute && C.state === 'running') S[n](C.currentTime); };
// 보스전 북소리
let dt = 0, step = 0; export function drums(now, phase) { if (!C || sfx.mute || !phase) { dt = now; return; } const L = phase > 1 ? .2 : .27; while (dt < now) { dt += L; const i = step++ % 16; if ([0, 3, 6, 8, 11].includes(i) || (phase > 1 && [13, 14].includes(i))) play('drum'); else if (i % 2 === 0) play('rim'); } }
// 배경음: 바람 소리 위에 거문고처럼 뜯는 소리와 피리 소리를 그때그때 지어 얹는다
const pluck = (t, f, v) => { for (const [m, a, d] of [[1, 1, 1.7], [2, .42, .8], [3.01, .2, .4]]) { const o = C.createOscillator(), g = C.createGain(); o.type = m === 1 ? 'triangle' : 'sine'; o.frequency.setValueAtTime(f * m * 1.012, t); o.frequency.exponentialRampToValueAtTime(f * m, t + .07); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .006); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(bus); o.start(t); o.stop(t + d + .02); } };
const pipe = (t, f, d, v) => { const o = C.createOscillator(), g = C.createGain(), w = C.createOscillator(), q = C.createGain(); o.frequency.setValueAtTime(f * .97, t); o.frequency.linearRampToValueAtTime(f, t + .18); w.frequency.value = 5; q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(f * .012, t + d * .7); w.connect(q).connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .25); g.gain.setValueAtTime(v, t + d * .6); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g).connect(bus); for (const x of [o, w]) { x.start(t); x.stop(t + d + .02); } };
// 으뜸음, 음계(반음), 한 박. 차례로 홈, 폐허, 봄, 여름, 가을, 겨울, 보스
const AIR = { home: [146.8, [0, 1, 5, 7, 8], .62], ruin: [130.8, [0, 1, 5, 7, 10], .66], spring: [174.6, [0, 2, 4, 7, 9], .5], summer: [164.8, [0, 2, 5, 7, 9], .54], autumn: [146.8, [0, 3, 5, 7, 10], .6], winter: [123.5, [0, 2, 3, 7, 8], .74], boss: [110, [0, 1, 5, 7, 8], .27] };
let mood = null, next = 0, beat = 0, deg = 5; export function music(name) {
  if (!C || C.state !== 'running') return; const t = C.currentTime; if (sfx.mute || sfx.hush) name = null;
  if (name !== mood) { mood = name; bus.gain.cancelScheduledValues(t); bus.gain.setTargetAtTime(name ? .55 : 0, t, .5); next = t + .6; beat = 0; } if (!name) return; const [root, scale, len] = AIR[name], hz = k => root * 2 ** (Math.floor(k / 5) + scale[(k % 5 + 5) % 5] / 12);
  if (next < t - 1) next = t; while (next < t + .15) { const i = beat++ % 16, at = next; next += len; wind.gain.setTargetAtTime(.03 + Math.random() * .05, at, 2);
    if (name === 'boss') { if (i % 8 === 0) pluck(at, hz(i ? -4 : -5), .3); if ([2, 3, 6, 10, 11, 13].includes(i) && Math.random() < .8) { deg = Math.max(3, Math.min(11, deg + Math.floor(Math.random() * 5) - 2)); pluck(at, hz(deg), .15); } continue; }
    if (i % 8 === 0) pluck(at, hz(i ? -2 : -5), .2); if (Math.random() < (i % 4 === 0 ? .8 : i % 2 ? .22 : .5)) { deg = Math.max(0, Math.min(10, deg + Math.floor(Math.random() * 5) - 2)); pluck(at, hz(deg), .16); if (Math.random() < .18) pluck(at + len / 2, hz(deg + 1), .09); }
    if (i === 12 && Math.random() < .5) pipe(at, hz(5 + Math.floor(Math.random() * 4)), len * 5, .05); } }
