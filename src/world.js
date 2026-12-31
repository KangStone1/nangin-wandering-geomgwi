// 열세 가지 땅. 다섯 스테이지마다 다음 땅으로 넘어가고, 그 사이에도 다음 땅의 색과 풀·나무·담이 조금씩 섞여 든다
import * as THREE from 'three';
// f 바닥·벽의 네 단계 색, s 그림자, bg 바깥, A 잎·눈·불빛 세 단계, B 줄기·널·바위 세 단계
export const LANDS = [
  { ko: '폐허', f: ['#101019', '#1a1b29', '#272a3c', '#40455c'], s: '#07070d', bg: '#07070c', A: ['#1c2a26', '#2f4a3c', '#4f7358'], B: ['#17161f', '#2c2a38', '#4a4759'] },
  { ko: '대숲', f: ['#0b1512', '#14241c', '#20382a', '#3a5a40'], s: '#050a08', bg: '#050c09', A: ['#1d4a2c', '#3a7d3f', '#83b653'], B: ['#2a4a28', '#55803c', '#a3b85c'] },
  { ko: '단풍숲', f: ['#17100e', '#281b15', '#3d2a1d', '#61452c'], s: '#0b0706', bg: '#0e0807', A: ['#7a2416', '#c0471d', '#f08a2c'], B: ['#22140f', '#44291b', '#6f4629'] },
  { ko: '갈대늪', f: ['#081417', '#0f2427', '#1b3837', '#37594c'], s: '#040a0c', bg: '#040b0d', A: ['#3c4a26', '#74793a', '#b9ac62'], B: ['#141c18', '#29362b', '#4b5a40'] },
  { ko: '무덤', f: ['#13111c', '#201d2e', '#302c43', '#4f4a66'], s: '#08070e', bg: '#09080f', A: ['#39324d', '#8d86a3', '#d3cddc'], B: ['#1b1720', '#38303d', '#5f5361'] },
  { ko: '버려진 마을', f: ['#16110e', '#251d17', '#392d22', '#5a4a36'], s: '#0a0806', bg: '#0c0907', A: ['#57431f', '#94753a', '#cdab5e'], B: ['#1f1510', '#3f2c1e', '#694c31'] },
  { ko: '눈밭', f: ['#1c2637', '#2e3c55', '#475a79', '#7488a8'], s: '#141c2b', bg: '#0f1624', A: ['#6f86a8', '#aebfd6', '#eef4fa'], B: ['#171d26', '#2c3a3e', '#47605a'] },
  { ko: '얼음굴', f: ['#0b1b2b', '#12304a', '#1d4d6d', '#3f86a4'], s: '#06101c', bg: '#050e19', A: ['#2b7fa6', '#6cc6de', '#d6f8ff'], B: ['#123047', '#21587a', '#4a9abb'] },
  { ko: '광산', f: ['#120f14', '#1f1a20', '#312930', '#51444a'], s: '#080609', bg: '#080609', A: ['#4b2f8c', '#8a5fe0', '#d8bcff'], B: ['#22160e', '#4a321c', '#7d5a30'] },
  { ko: '황무지', f: ['#1c150d', '#322616', '#4d3c22', '#7d6538'], s: '#100b06', bg: '#120c07', A: ['#8a7a5c', '#c4b48e', '#f0e4c0'], B: ['#2b1b10', '#573a1f', '#8d6535'] },
  { ko: '용암굴', f: ['#0f0a0b', '#1b1213', '#2b1d1c', '#47302a'], s: '#070404', bg: '#090404', A: ['#b8400e', '#ff8a1c', '#ffe27a'], B: ['#120c0d', '#241819', '#3f2b29'] },
  { ko: '피의 신사', f: ['#190a0e', '#2c1117', '#451b20', '#6f3431'], s: '#0d0407', bg: '#0f0508', A: ['#5d5148', '#b0a28f', '#ece0c8'], B: ['#5c0f14', '#9c1f1f', '#d24a34'] },
  { ko: '저승', f: ['#0c0818', '#170f2b', '#261a47', '#483579'], s: '#05030c', bg: '#06030f', A: ['#7a1440', '#cf2c62', '#ff86a4'], B: ['#160f28', '#2f2152', '#574190'] },
];
// STAY 스테이지마다 땅이 바뀌고, LORD 스테이지마다 나찰이 기다린다
export const STAY = 3, LORD = 5; export const land = d => Math.floor((Math.max(1, d) - 1) / STAY) % LANDS.length;
export const blendOf = d => (d - 1) % STAY * .24;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join(''), mix = (a, b, k) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * k));
// 스테이지 d 의 색표. 먹 배경에서는 종이 위에 그 땅의 색을 엷게 푼다
export function paint(T, d, ink) { const a = LANDS[land(d)], b = LANDS[(land(d) + 1) % LANDS.length], k = blendOf(d), pal = T.pal.slice(); for (let i = 0; i < 4; i++) { const c = mix(a.f[i], b.f[i], k); pal[6 + i] = ink ? mix(pal[6 + i], mix(c, '#ffffff', .35 + i * .1), .3) : c; } pal[10] = ink ? pal[10] : mix(a.s, b.s, k); const lift = c => ink ? mix(c, '#e9e4d6', .3) : c; return { T: { ...T, pal, bg: ink ? T.bg : mix(a.bg, b.bg, k) }, acc: [...a.A, ...a.B, ...b.A, ...b.B].map(lift) }; }
// ── 풀·나무·돌. 재질 20 잎(A) 21 줄기(B) 22 스스로 빛나는 A
const M4 = THREE.Matrix4, Q = THREE.Quaternion, E = THREE.Euler, V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = 6.2832;
const put = (b, g, k, x, y, z, rx = 0, ry = 0, rz = 0, s = [1, 1, 1]) => b.add(g, k, new M4().compose(V(x, y, z), new Q().setFromEuler(new E(rx, ry, rz)), V(...s)), false);
const blob = (b, k, x, y, z, r, rnd, h = .75) => put(b, new THREE.IcosahedronGeometry(1, r > .5 ? 1 : 0), k, x, y, z, rnd() * 3, rnd() * 3, 0, [r, r * h, r]);
const blade = (b, k, x, z, h, rnd, w = .03, lean = .5, y = 0) => { const a = rnd() * TAU, t = (rnd() - .5) * 2 * lean; b.box(k, x - Math.sin(t) * h / 2 * Math.cos(a), y + Math.cos(t) * h / 2, z + Math.sin(t) * h / 2 * Math.sin(a), w, h, w * .6, a, t, false); };
const spike = (b, k, x, y, z, r, h, rnd, lean = .2, n = 5) => put(b, new THREE.ConeGeometry(r, h, n), k, x, y + h / 2, z, (rnd() - .5) * 2 * lean, rnd() * 3, (rnd() - .5) * 2 * lean);
const pole = (b, k, x, y, z, r, h, rnd, lean = 0, n = 6) => put(b, new THREE.CylinderGeometry(r * .8, r, h, n), k, x, y + h / 2, z, (rnd() - .5) * lean, rnd() * 3, (rnd() - .5) * lean);
const rock = (b, k, x, z, r, rnd, h = .7) => put(b, new THREE.DodecahedronGeometry(r, 0), k, x, r * h * .4, z, rnd() * 3, rnd() * 3, 0, [1, h, 1]);
const bamboo = (b, x, y, z, h, rnd) => { pole(b, 21, x, y, z, .075, h, rnd, .1, 5); for (let i = 0; i < 3; i++) put(b, new THREE.OctahedronGeometry(1, 0), 20, x + (rnd() - .5) * .7, y + h * (.72 + rnd() * .3), z + (rnd() - .5) * .7, 0, rnd() * 3, rnd() - .5, [.42, .12, .16]); };
const tree = (b, x, z, rnd, h = 2.5, r = .85, n = 4) => { pole(b, 21, x, 0, z, .2, h, rnd, .12, 7); for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(), q = i ? r * .75 : 0; blob(b, 20, x + Math.cos(a) * q, h + (i ? rnd() * .5 - .1 : .55), z + Math.sin(a) * q, r * (.75 + rnd() * .35), rnd); } };
const dead = (b, x, z, rnd, h = 2.6) => { pole(b, 21, x, 0, z, .17, h, rnd, .15, 6); for (let i = 0; i < 6; i++) { const a = rnd() * TAU, l = .6 + rnd() * .7, y = h * (.5 + rnd() * .5); put(b, new THREE.CylinderGeometry(.02, .06, l, 4), 21, x + Math.cos(a) * l * .38, y + l * .25, z + Math.sin(a) * l * .38, 0, -a, -.95); } };
const fir = (b, x, z, rnd, h = 2.9) => { pole(b, 21, x, 0, z, .14, 1, rnd); for (let i = 0; i < 4; i++) { const r = .95 - i * .2, y = .55 + i * h * .19; put(b, new THREE.ConeGeometry(r, .85, 7), 21, x, y + .4, z, 0, rnd() * 3, 0); put(b, new THREE.ConeGeometry(r * .8, .5, 7), 20, x, y + .62, z, 0, rnd() * 3, 0); } };
const stone = (b, x, z, rnd, h = 1) => { const a = rnd() * 3, t = (rnd() - .5) * .25; b.box(1, x, .08, z, .6, .16, .5, a, 0, false); b.box(1, x, .16 + h / 2, z, .36, h, .24, a, t, false); };
const lily = (b, x, z, rnd) => { const h = .3 + rnd() * .3; b.box(21, x, h / 2, z, .025, h, .025, 0, 0, false); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + rnd() * .4; put(b, new THREE.BoxGeometry(.2, .03, .04), 22, x + Math.cos(a) * .09, h + .05, z + Math.sin(a) * .09, 0, -a, .6); } };
const torii = (b, x, z, a, rnd, w = 1, h = 2.3) => { const c = Math.cos(a), s = Math.sin(a); for (const e of [-1, 1]) pole(b, 21, x + c * e * w * .8, 0, z - s * e * w * .8, .11, h, rnd, 0, 8); b.box(21, x, h + .05, z, w * 2.4, .16, .22, a, 0, false); b.box(21, x, h - .35, z, w * 1.9, .11, .13, a, 0, false); b.box(1, x, h + .17, z, w * 2.6, .09, .28, a, 0, false); };
// 바닥에 흩어 놓는 작은 것
const grass = (k, n, h, w = .03) => (b, x, z, r) => { for (let i = 0; i < n; i++) blade(b, k, x + (r() - .5) * .55, z + (r() - .5) * .55, h * (.6 + r() * .8), r, w); };
const DECO = [
  (b, x, z, r) => r() < .5 ? grass(20, 6, .3)(b, x, z, r) : rock(b, 0, x, z, .12 + r() * .16, r),
  (b, x, z, r) => r() < .3 ? spike(b, 21, x, 0, z, .11, .45, r) : r() < .6 ? grass(20, 7, .4)(b, x, z, r) : bamboo(b, x, 0, z, .7 + r() * .8, r),
  (b, x, z, r) => r() < .55 ? blob(b, 20, x, .06, z, .3 + r() * .3, r, .3) : r() < .5 ? grass(20, 6, .3)(b, x, z, r) : rock(b, 0, x, z, .15 + r() * .2, r),
  (b, x, z, r) => { grass(20, 13, 1, .035)(b, x, z, r); if (r() < .4) rock(b, 0, x + .5, z, .2, r); },
  (b, x, z, r) => r() < .55 ? stone(b, x, z, r, .5 + r() * .5) : r() < .5 ? b.box(20, x, .7, z, .11, 1.4, .025, r() * 3, (r() - .5) * .3, false) : grass(21, 6, .35)(b, x, z, r),
  (b, x, z, r) => { const q = r(); if (q < .35) { pole(b, 21, x, 0, z, .24, .55, r, 0, 9); b.box(20, x, .42, z, .5, .05, .5, 0, 0, false); } else if (q < .65) blob(b, 20, x, .12, z, .35 + r() * .2, r, .55); else for (let i = 0; i < 3; i++) b.box(21, x + (r() - .5) * .5, .05 + i * .04, z + (r() - .5) * .5, 1 + r() * .5, .05, .13, r() * 3, 0, false); },
  (b, x, z, r) => r() < .6 ? blob(b, 20, x, .02, z, .35 + r() * .55, r, .32) : (rock(b, 0, x, z, .3, r), blob(b, 20, x, .24, z, .27, r, .4)),
  (b, x, z, r) => { for (let i = 0; i < 3; i++) spike(b, i ? 21 : 20, x + (r() - .5) * .5, 0, z + (r() - .5) * .5, .1 + r() * .08, .3 + r() * .7, r, .35); },
  (b, x, z, r) => { if (r() < .55) for (let i = 0; i < 4; i++) spike(b, 22, x + (r() - .5) * .35, 0, z + (r() - .5) * .35, .07, .2 + r() * .4, r, .6, 4); else rock(b, 0, x, z, .2 + r() * .25, r); },
  (b, x, z, r) => { if (r() < .4) { const a = r() * 3; for (let i = 0; i < 4; i++) put(b, new THREE.TorusGeometry(.34 - i * .04, .035, 4, 7, 2.6), 20, x + Math.cos(a) * i * .22, 0, z - Math.sin(a) * i * .22, 0, a + 1.57, .27); } else if (r() < .5) rock(b, 0, x, z, .2 + r() * .35, r); else grass(21, 7, .3)(b, x, z, r); },
  (b, x, z, r) => { if (r() < .4) { put(b, new THREE.CylinderGeometry(.34, .42, .07, 8), 1, x, .035, z); put(b, new THREE.CylinderGeometry(.27, .27, .05, 8), 22, x, .06, z); } else for (let i = 0; i < 2; i++) spike(b, 21, x + r() * .3, 0, z, .16, .4 + r() * .5, r, .3); },
  (b, x, z, r) => { if (r() < .45) { b.box(1, x, .1, z, .4, .2, .4); pole(b, 1, x, .2, z, .09, .5, r); b.box(22, x, .84, z, .27, .26, .27); b.box(1, x, 1.02, z, .5, .1, .5, .78); } else if (r() < .6) b.box(20, x, .5, z, .28, 1, .03, r() * 3, .1, false); else rock(b, 0, x, z, .2, r); },
  (b, x, z, r) => { if (r() < .75) for (let i = 0; i < 5; i++) lily(b, x + (r() - .5) * .9, z + (r() - .5) * .9, r); else rock(b, 21, x, z, .2 + r() * .3, r); },
];
export const deco = (k, b, x, z, r) => DECO[k](b, x, z, r);
// 가로막는 큰 것(보스가 부딪히면 부서진다): 넓이와 높이를 돌려준다
export function column(k, a, r) { const pil = () => { a.cyl(0, 0, .1, 0, .56, .5, .2, 10); a.cyl(1, 0, 1.4, 0, .36, .33, 2.6, 14); a.box(3, 0, 1.2, .37, .16, .46, .015, 0, 0, false); };
  switch (k) {
    case 1: for (let i = 0; i < 6; i++) bamboo(a, Math.cos(i * 1.05) * .24, 0, Math.sin(i * 1.05) * .24, 2.3 + r() * 1.1, r); return [.7, 3.4];
    case 2: tree(a, 0, 0, r, 2.4, .8); return [1.2, 3.6];
    case 3: dead(a, 0, 0, r, 2.5); for (let i = 0; i < 14; i++) blade(a, 20, (r() - .5) * .9, (r() - .5) * .9, .7 + r() * .7, r, .035, .3); return [.7, 3];
    case 4: if (r() < .5) { dead(a, 0, 0, r, 2.7); return [.8, 3.2]; } a.box(1, 0, .15, 0, .95, .3, .95); a.box(1, 0, .42, 0, .7, .26, .7); a.box(0, 0, 1.35, 0, .48, 1.7, .4); a.box(1, 0, 2.26, 0, .72, .14, .64); return [.4, 2.4];
    case 5: a.box(21, 0, 1.35, 0, .3, 2.7, .3, .2); a.box(21, 0, 2.3, 0, 1.5, .16, .18, .2); a.box(20, 0, 2.62, 0, 1.7, .14, .9, .2, .1); return [.8, 2.8];
    case 6: fir(a, 0, 0, r); return [1, 3.4];
    case 7: for (let i = 0; i < 6; i++) spike(a, i % 2 ? 21 : 20, Math.cos(i) * .22, 0, Math.sin(i) * .22, .26, 1.5 + r() * 1.3, r, .18); return [.6, 2.8];
    case 8: a.box(21, -.26, 1.3, 0, .2, 2.6, .24); a.box(21, .26, 1.3, 0, .2, 2.6, .24); a.box(21, 0, 2.55, 0, 1.3, .2, .3); a.box(1, .5, 2.2, 0, .04, .4, .04); a.box(22, .5, 1.92, 0, .2, .26, .2); return [.7, 2.7];
    case 9: put(a, new THREE.CylinderGeometry(.34, .5, 1.1, 7), 0, 0, .55, 0); put(a, new THREE.CylinderGeometry(.5, .3, .8, 7), 0, .05, 1.5, 0, .1); put(a, new THREE.CylinderGeometry(.6, .55, .4, 7), 0, .1, 2.1, 0, .1, 1); return [.6, 2.4];
    case 10: put(a, new THREE.CylinderGeometry(.3, .5, 2.4, 6), 21, 0, 1.2, 0); for (let i = 0; i < 6; i++) put(a, new THREE.CylinderGeometry(.03, .045, .6, 4), 22, Math.cos(i * 1.05) * .4, .5 + i * .28, Math.sin(i * 1.05) * .4, .1, 0, .5 - r()); return [.5, 2.5];
    case 11: a.box(1, 0, .12, 0, .7, .24, .7); a.cyl(21, 0, 1.45, 0, .27, .25, 2.5, 10); a.box(20, 0, 1.9, 0, .66, .12, .66, .4); a.box(3, 0, 1.6, .3, .16, .46, .015, 0, 0, false); a.box(1, 0, 2.76, 0, .8, .14, .8); return [.45, 2.9];
    case 12: for (let i = 0; i < 5; i++) put(a, new THREE.BoxGeometry(.62 - i * .06, .42, .6 - i * .06), i % 2 ? 0 : 21, (r() - .5) * .2, .24 + i * .56, (r() - .5) * .2, 0, r() * 3, (r() - .5) * .2); lily(a, .5, .1, r); lily(a, -.4, .4, r); return [.5, 2.8];
  } pil(); return [.4, 2.7]; }
// 칸을 막는 담. at 은 담을 따라 놓는 상자, xz 는 담 위의 자리, p~q 가 담의 길이
export function wall(k, o) { const { hi, at, xz, p, q, r, a } = o, m = (p + q) / 2, l = q - p + .5, ry = a ? Math.PI / 2 : 0, along = (step, f) => { const n = Math.max(1, Math.round((q - p) / step)); for (let i = 0; i <= n; i++) f(p + (q - p) * i / n, i); }, jit = () => (r() - .5) * .34, base = (h, th = .48, kk = 0) => at(hi, kk, m, h / 2, 0, l, h, th);
  switch (k) {
    case 1: base(.55); along(.36, t => bamboo(hi, ...pt(t, jit()), 2.2 + r() * 1.5, r)); return;
    case 2: base(1); along(1.5, t => { const [x, , z] = pt(t, 0); pole(hi, 21, x, .8, z, .16, 1.4, r, .2, 6); blob(hi, 20, x + jit(), 2 + r() * .3, z + jit(), .85 + r() * .25, r); blob(hi, 20, x + jit() * 2, 1.2, z + jit() * 2, .6, r); }); return;
    case 3: base(.5, .6); along(.16, t => { const [x, , z] = pt(t, jit() * 1.4); blade(hi, 20, x, z, 1.5 + r() * 1.1, r, .05, .16, .2); }); return;
    case 4: base(1.25); at(hi, 1, m, 1.3, 0, l, .14, .64); along(.75, t => { const [x, , z] = pt(t, -.05 + jit() * .3); if (r() < .8) hi.box(r() < .5 ? 20 : 21, x, 1.75 + r() * .3, z, .14, 1.5 + r() * .7, .04, ry, (r() - .5) * .16, false); }); return;
    case 5: base(2.3, .3); along(2.1, t => at(hi, 21, t, 1.3, 0, .2, 2.6, .46, false)); at(hi, 21, m, 2.2, 0, l, .13, .4, false); for (const e of [-1, 1]) { const g = new THREE.BoxGeometry(l, .12, .75); put(hi, g, 20, ...(a ? [xz(m, 0)[0] + e * .28, 2.55, xz(m, 0)[1]] : [xz(m, 0)[0], 2.55, xz(m, 0)[1] + e * .28]), 0, 0, 0); } at(hi, 20, m, 2.68, 0, l, .14, .34, false); return;
    case 6: base(1.7); along(.8, t => { const [x, , z] = pt(t, 0); blob(hi, 20, x, 1.72, z, .52, r, .42); }); along(4, t => { const [x, , z] = pt(t, 0); hi.box(0, x, 1.05, z, .7, 2.1, .7); blob(hi, 20, x, 2.12, z, .55, r, .5); }); return;
    case 7: base(.9); along(.5, t => { const [x, , z] = pt(t, jit()); spike(hi, r() < .4 ? 20 : 21, x, 0, z, .34, 1.7 + r() * 1.5, r, .16); }); return;
    case 8: base(2.3); along(1, t => { const [x, , z] = pt(t, jit()); put(hi, new THREE.DodecahedronGeometry(.62, 0), 0, x, 2.1 + r() * .4, z, r() * 3, r() * 3); }); along(3.8, t => { at(hi, 21, t, 1.4, 0, .24, 2.8, .74, false); }); at(hi, 21, m, 2.6, 0, l, .2, .6, false); return;
    case 9: along(1.15, t => { const h = 1.5 + r() * 1.3; at(hi, 0, t, h / 2, jit() * .5, 1.35, h, .55); if (r() < .4) at(hi, 0, t, h + .12, 0, .8, .24, .7); }); return;
    case 10: base(1.5); along(.62, t => { const [x, , z] = pt(t, jit()); spike(hi, 21, x, 0, z, .46, 1.9 + r() * 1.2, r, .14, 6); if (r() < .5) { const e = r() < .5 ? -1 : 1, [u, , v] = pt(t, e * .36); put(hi, new THREE.CylinderGeometry(.025, .05, .9, 4), 22, u, .6 + r() * .5, v, (r() - .5) * .6, 0, (r() - .5) * .6); } }); return;
    case 11: base(2.3, .3); at(hi, 21, m, .16, 0, l, .32, .46, false); along(2.1, t => at(hi, 21, t, 1.2, 0, .22, 2.4, .48, false)); at(hi, 21, m, 2.1, 0, l, .16, .42, false); at(hi, 1, m, 2.42, 0, l, .16, .95); at(hi, 1, m, 2.58, 0, l, .16, .5); return;
    case 12: base(.8); along(.95, t => { const h = 1.3 + r() * .9; at(hi, 0, t, h / 2, 0, .9, h, .5); if (r() < .7) at(hi, 21, t + jit(), h + .35 + r() * .8, 0, .3 + r() * .3, .25 + r() * .2, .35, false); }); along(1.1, t => { const [x, , z] = pt(t, (r() < .5 ? -1 : 1) * .5); lily(hi, x, z, r); }); return;
  }
  function pt(t, off) { const [x, z] = xz(t, off); return [x, 0, z]; } }
export { torii };
