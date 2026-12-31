// 2차 전직의 차림: 몸에 덧대는 것. 재질은 kin.js 와 같다(0 먹 1 회색 2 흰색 3 붉은색)
import * as THREE from 'three'; import { Build } from './room.js'; import { B } from './rig.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), g = (b, geo, k, x, y, z, rx = 0, ry = 0, rz = 0) => b.add(geo, k, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1)), false);
const bx = (b, k, x, y, z, w, h, d, rx, ry, rz) => g(b, new THREE.BoxGeometry(w, h, d), k, x, y, z, rx, ry, rz), cone = (b, k, x, y, z, r, h, rx = 0, rz = 0, n = 5) => g(b, new THREE.ConeGeometry(r, h, n), k, x, y, z, rx, 0, rz);
// 굽은 판: 팔이나 몸을 감싸는 갑옷 조각
const shell = (b, k, x, y, z, r, h, a0, a1, r2 = r) => { const q = new THREE.CylinderGeometry(r, r2, h, a1 - a0 > 4 ? 14 : 7, 1, true, a0, a1 - a0); g(b, q, k, x, y, z); };
// 팔 위를 덮는 휜 판(팔은 옆으로 뻗은 자세가 기준)
const sode = (b, k, s, x, r, w) => g(b, new THREE.CylinderGeometry(r, r, w, 9, 1, true, 0, 3.14), k, s * x, 1.43, -.012, 0, 0, Math.PI / 2);
const MAKE = {
  // 무사: 어깨 갑옷, 가슴 갑옷, 허리 드리개, 삿갓 앞의 초승달
  1: () => { const sh = s => { const b = new Build(); for (let i = 0; i < 5; i++) { sode(b, i === 4 ? 2 : i % 2 ? 1 : 0, s, .165 + i * .052, .125 + i * .009, .05); if (i < 4) sode(b, 3, s, .194 + i * .052, .131 + i * .009, .012); } return b; };
    const c = new Build(); for (let i = 0; i < 4; i++) { shell(c, i % 2 ? 1 : 0, 0, 1.15 + i * .066, -.005, .19 + (i > 1 ? .006 : 0), .058, -3.14, 3.14); shell(c, 3, 0, 1.117 + i * .066, -.005, .192, .012, -3.14, 3.14); } for (const s of [-1, 1]) bx(c, 0, s * .1, 1.43, .1, .045, .12, .03, -.5);
    const p = new Build(); for (let i = 0; i < 5; i++) { const a = -1.5 + i * .75; for (let j = 0; j < 3; j++) bx(p, j === 2 ? 2 : 0, Math.sin(a) * (.2 + j * .014), .96 - j * .062, Math.cos(a) * (.18 + j * .014), .12, .055, .014, 0, a); bx(p, 3, Math.sin(a) * .214, .9, Math.cos(a) * .194, .02, .17, .016, 0, a); }
    const h = new Build(); { const m = new THREE.TorusGeometry(.105, .013, 4, 12, Math.PI); g(h, m, 2, 0, 1.97, .17, -.25, 0, Math.PI); cone(h, 2, .105, 1.985, .165, .013, .07, 0, 0, 4); cone(h, 2, -.105, 1.985, .165, .013, .07, 0, 0, 4); } return { arm_l: sh(1), arm_r: sh(-1), chest: c, pelvis: p, head: h }; },
  // 혈검사: 아래턱 귀면, 등에 진 부적 끈
  2: () => { const h = new Build(); shell(h, 3, 0, 1.635, .035, .098, .085, -1.25, 1.25, .078); shell(h, 0, 0, 1.64, .037, .1, .022, -.8, .8); for (const s of [-1, 1]) { cone(h, 2, s * .046, 1.662, .132, .011, .05); cone(h, 2, s * .02, 1.622, .135, .007, .026, Math.PI); cone(h, 3, s * .1, 1.7, .05, .02, .09, .2, -s * .7); }
    const c = new Build(); for (let i = 0; i < 9; i++) { const a = -1.3 + i * .325; g(c, new THREE.OctahedronGeometry(.03, 0), i % 2 ? 3 : 0, Math.sin(a) * .165, 1.46 - Math.cos(a) * .1, .06 + Math.cos(a) * .09); } return { head: h, chest: c }; },
  // 쾌검사: 입을 가린 천, 한쪽 어깨 가리개, 정강이 보호대
  3: () => { const h = new Build(); shell(h, 0, 0, 1.625, .022, .108, .1, -1.7, 1.7, .092); shell(h, 3, 0, 1.578, .012, .1, .035, -3.1, 3.1, .118);
    const a = new Build(); for (let i = 0; i < 3; i++) sode(a, i === 1 ? 3 : 0, 1, .175 + i * .05, .12 - i * .004, .045); const leg = s => { const b = new Build(); shell(b, 0, s * .1, .33, -.01, .075, .24, -1.2, 1.2, .06); bx(b, 2, s * .1, .33, .066, .012, .22, .01); return b; }; return { head: h, arm_l: a, calf_l: leg(1), calf_r: leg(-1) }; } };
const AT = { arm_l: B.upperarm_l, arm_r: B.upperarm_r, chest: B.spine_03, pelvis: B.pelvis, head: B.Head, calf_l: B.calf_l, calf_r: B.calf_r }, done = [];
export const garb = way => done[way] ??= MAKE[way] ? Object.entries(MAKE[way]()).map(([n, b]) => [AT[n], b.geo()]) : [];
// 원혼의 손: 땅에서 솟아 안으로 굽는 손가락들
export function claws() { const b = new Build(); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, c = new THREE.CatmullRomCurve3([[.62, 0], [.7, .4], [.58, .85], [.3, 1.12 + (i % 2) * .16]].map(([r, y]) => V(Math.sin(a) * r, y, Math.cos(a) * r))); for (let j = 0; j < 4; j++) { const p = c.getPoint(j / 4), q = c.getPoint((j + 1) / 4), d = q.clone().sub(p), l = d.length(), w = .055 * (1 - j * .2); b.add(new THREE.CylinderGeometry(j === 3 ? .004 : w * .8, w, l * 1.08, 5), j === 3 ? 3 : j % 2 ? 1 : 0, new THREE.Matrix4().compose(p.add(q).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1)), false); } } return b.geo(); }
