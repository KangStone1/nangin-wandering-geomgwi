// 대장간: 내 이름을 붙인 장비. 서버의 가방이 아니라 기록(log.forge)에 있어서 팔거나 걸거나 잃을 수 없다
// forge = { w: { 캐릭터: 무기 }, a: 방어구 }. 하나는 { q 번호, s 부위, f 무기 종류, g 등급, n 이름, c 색, o 고른 옵션 }
import { POW, SPAN, mix, GRADE } from './items.js';
export const MAKE = 300, LAST = 5; // 만드는 값, 끝 등급(신화). 불경은 던전에서만 나온다
// 그 등급으로 올리는 데 드는 냥과 그 등급 장비의 수
export const NEED = [null, [50, 3], [100, 3], [200, 2], [400, 1], [800, 1]];
// 색. render.js 의 INK 와 같은 차례(1부터). 0 은 본래 색
export const INK = [['붉은색', '#d42e2b'], ['주황색', '#ed781f'], ['금색', '#e6ad29'], ['초록색', '#339e57'], ['하늘색', '#40a6e0'], ['남색', '#3854c7'], ['보라색', '#874dd4'], ['분홍색', '#e66b9e'], ['흰색', '#f4f5fa'], ['먹색', '#21212e']];
export const TITLE = /^[가-힣a-zA-Z0-9]+( [가-힣a-zA-Z0-9]+)*$/, named = n => typeof n === 'string' && n.length <= 10 && TITLE.test(n);
const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const fix1 = (F, w) => F && typeof F === 'object' && int(F.q, 0, 2e9) && (w ? F.s === 0 : int(F.s, 1, 3)) && int(F.f, 0, 2) && int(F.g, 0, LAST) && named(F.n) && Array.isArray(F.c) && Array.isArray(F.o) ? { q: F.q, s: F.s, f: w ? F.f : 0, g: F.g, n: F.n, c: [0, 1, 2].map(i => int(F.c[i], 0, i === 2 || !w ? 9 : 10) ? F.c[i] : 0), o: [...new Set(F.o)].filter(k => Object.hasOwn(SPAN, k)).slice(0, F.g) } : null;
export function fixForge(x) { const r = { w: {}, a: null }; if (!x || typeof x !== 'object') return r; r.a = fix1(x.a, false); for (const h of [0, 1, 2, 3, 4]) { const F = fix1(x.w?.[h], true); if (F) r.w[h] = F; } return r; }
export const idOf = (F, h) => `own${F.s ? 'a' : h}${F.q.toString(36)}`;
export const idsOf = forge => [...Object.entries(forge.w).map(([h, F]) => idOf(F, h)), ...(forge.a ? [idOf(forge.a)] : [])];
// 가방에 놓일 모습. 무기는 지금 전직의 갈래를 따라간다. 능력은 같은 등급에서 나올 수 있는 가장 높은 값
const kept = new Map();
export function itemOf(F, h, kind) { const i = idOf(F, h), it = kept.get(i) || { i, own: 1 }; kept.set(i, it); return Object.assign(it, { s: F.s, g: F.g, p: Math.round(POW[F.g] * 1.12), n: F.n, k: F.s ? 0 : kind, f: F.f, c: F.c, o: F.o }); }
export const fresh1 = (s, f, n, c) => ({ q: Math.floor(Math.random() * 2e9), s, f, g: 0, n, c: [...c], o: [] });
// 올릴 때 고를 셋. 번호와 등급에서 뽑아, 창을 닫았다 열어도 바뀌지 않는다
export const offers = F => Object.keys(SPAN).filter(k => !F.o.includes(k)).map(k => [mix(`${k}${F.q}-${F.g}`), k]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(([, k]) => k);
export const lift = (F, k) => { F.g++; F.o.push(k); }, rankKo = g => GRADE[g].ko;
