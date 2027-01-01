// 소리. 때리고 맞는 소리는 녹음을 겹쳐 구운 hits.mp3, 배경음은 music/ 의 곡, 나머지는 그 자리에서 만든다. 첫 터치 이후에만 난다.
import hits from './ui/hits.mp3';
let C = null, out, noise, bus, cuts = null, off = 0; const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
export const sfx = { mute: get('nangin_mute') === '1', hush: get('nangin_hush') === '1', get ctx() { return C; }, get out() { return out; }, get bus() { return bus; }, save() { put('nangin_mute', this.mute ? 1 : 0); put('nangin_hush', this.hush ? 1 : 0); session(); } };
// 아이폰: '재생'으로 알려야 무음 스위치가 켜져 있어도 들린다. 소리를 끄면 다른 앱의 음악을 막지 않는다
function session() { try { if (navigator.audioSession) navigator.audioSession.type = sfx.mute ? 'ambient' : 'playback'; } catch {} }
// 아이폰은 손가락을 뗄 때(touchend·click)만 소리를 켤 수 있어 여러 번 불린다. 전화나 잠금 뒤에는 interrupted 로 멈춰 있다
export function wake() {
  if (C) { if (C.state !== 'running') C.resume().catch(() => {}); return; }
  session(); try { C = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  out = C.createDynamicsCompressor(); out.threshold.value = -9; out.ratio.value = 9; out.attack.value = .004; out.release.value = .12; const g = C.createGain(); g.gain.value = .9; out.connect(g).connect(C.destination); // 때리는 첫 순간은 눌리지 않게 둔다
  noise = C.createBuffer(1, C.sampleRate * 2, C.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  bus = C.createGain(); bus.gain.value = .8; bus.connect(g);
  // 기기마다 mp3 앞에 붙는 빈 소리의 길이가 달라, 첫 소리가 난 자리로 맞춘다
  C.decodeAudioData(Uint8Array.from(atob(hits.split(',')[1]), c => c.charCodeAt(0)).buffer, b => { const d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .08) i++; off = i / b.sampleRate - .1; cuts = b; }, () => {});
  { const s = C.createBufferSource(); s.buffer = C.createBuffer(1, 1, C.sampleRate); s.connect(out); s.start(); } C.resume?.().catch?.(() => {});
}
export const sleep = () => { if (C?.state === 'running') C.suspend().catch(() => {}); };
const nz = (t, dur, f0, f1, q, v, type = 'bandpass') => { const s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(); s.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur * .15); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * .5, dur + .05); };
const tn = (t, dur, f0, f1, v, type = 'sine') => { const o = C.createOscillator(), g = C.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + .02); };
const S = {
  swing: t => { const k = .9 + Math.random() * .3; nz(t, .18, 900 * k, 3800 * k, 1.2, .35); },
  hit: t => { tn(t, .13, 190, 48, .8); nz(t, .07, 2600, 700, .8, .8); nz(t + .015, .22, 5200, 1800, 2.5, .3); },
  heavy: t => { tn(t, .28, 150, 34, 1.1); nz(t, .1, 1900, 380, .7, 1); nz(t + .02, .4, 6000, 1500, 2, .4); },
  clash: t => { for (const [f, v] of [[2130, .3], [3170, .22], [4710, .14], [6230, .08]]) tn(t, .7, f, f * .985, v, 'triangle'); nz(t, .05, 7000, 4000, 1, .7); },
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
// hits.mp3 안의 자리: 이름: [크기, [[시작, 길이], ...]]. 같은 소리가 잇달아 나지 않게 돌려 쓰고 높낮이를 조금씩 바꾼다
const CUT = { hit: [0.62, [[0.1, 0.26], [0.44, 0.26], [0.78, 0.26], [1.12, 0.26]]], heavy: [0.8, [[1.46, 0.42], [1.96, 0.42], [2.46, 0.42]]], thud: [0.75, [[2.96, 0.34], [3.38, 0.34]]], crush: [0.9, [[3.8, 0.5], [4.38, 0.5]]], kill: [0.95, [[4.96, 0.6], [5.64, 0.6]]], hurt: [0.9, [[6.32, 0.5], [6.9, 0.5], [7.48, 0.5]]], clash: [0.6, [[8.06, 0.75], [8.89, 0.75], [9.72, 0.75]]], block: [0.7, [[10.55, 0.3]]], swing: [0.3, [[10.93, 0.3], [11.31, 0.3], [11.69, 0.3]]], heavySwing: [0.5, [[12.07, 0.55], [12.7, 0.55]]], bow: [0.45, [[13.33, 0.3], [13.71, 0.3]]] }, SAME = { parry: 'clash', thud: 'hit', crush: 'heavy', kill: 'heavy', block: 'rim', bow: 'swing' }, last = {};
export const play = n => { if (!C || sfx.mute || C.state !== 'running') return; const t = C.currentTime, k = n === 'parry' ? 'clash' : n, q = CUT[k]; if (!cuts || !q) return S[S[n] ? n : SAME[n]](t);
  const w = last[k] ||= { t: -1, i: 0 }; if (t - w.t < .03) return; /* 여럿을 한꺼번에 베어도 한 번만 */ w.t = t; w.i = (w.i + 1 + Math.floor(Math.random() * (q[1].length - 1))) % q[1].length;
  const [a, l] = q[1][w.i], s = C.createBufferSource(), g = C.createGain(); s.buffer = cuts; s.playbackRate.value = .95 + Math.random() * .1; g.gain.value = q[0]; s.connect(g).connect(out); s.start(t, a + off, l); };
// 배경음. 이름: 한 바퀴의 길이(초). 파일 앞뒤로 .25초씩 이어지는 소리가 더 있어 어느 기기에서도 이음매가 없다
const AIR = { home: 46.5107, ruin: 48, spring: 62.7264, summer: 41.143, autumn: 48.019, winter: 68.7575, boss: 34.0402, king: 39.5028 }, songs = new Map(), mark = {};
let mood = null, now = null;
const song = n => { let q = songs.get(n); if (!q) { q = { at: C.currentTime }; songs.set(n, q); if (songs.size > 2) songs.delete([...songs.keys()].find(k => k !== n && k !== mood)); /* 푼 곡은 자리를 많이 차지해 둘까지만 */ fetch(`music/${n}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((y, x) => C.decodeAudioData(b, y, x))).then(b => { q.buf = b; }, () => { q.bad = C.currentTime; }); } if (q.bad && C.currentTime - q.bad > 15) songs.delete(n); return q.buf; };
export function music(name) { if (!C || C.state !== 'running') return; if (sfx.mute || sfx.hush) name = null; const t = C.currentTime; mood = name;
  if (now && now.n !== name) { const { n, s, g, t0 } = now; mark[n] = (t - t0) % AIR[n]; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .25); s.stop(t + 1.5); now = null; }
  if (!name || now) return; const b = song(name); if (!b) return; const s = C.createBufferSource(), g = C.createGain(), L = AIR[name], from = name === 'boss' || name === 'king' ? 0 : mark[name] || 0; // 쉬었다 돌아오면 듣던 데부터
  s.buffer = b; s.loop = true; s.loopStart = .25; s.loopEnd = .25 + L; g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(1, t, name === 'boss' || name === 'king' ? .08 : .5); s.connect(g).connect(bus); s.start(t, .25 + from); now = { n: name, s, g, t0: t - from }; }
