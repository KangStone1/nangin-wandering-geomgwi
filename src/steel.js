// 대장간의 쇠: 칼날을 길이로 서른두 칸 나누고, 칸마다 등(위)·날(아래)의 자리와 두께를 적는다
// 글: 쇠의 갈래(s 검객의 칼, g 대검) + 칸마다 세 글자 [등 0~24][날 0~24][두께 1~8]. 칸이 줄면 칼이 짧다
export const COLS = 32, SHORT = 8, BARC = 100; // 가장 짧은 칼의 칸 수, 새 쇳덩이 값
// 길이(m), 반 너비, 가장 두꺼울 때의 반 두께
export const SIZE = { s: { L: 1.45, H: .1, T: .022 }, g: { L: 1.95, H: .17, T: .045 } };
const ok = (t, b) => b - t >= 2, join = (a, b) => Math.min(a[1], b[1]) - Math.max(a[0], b[0]) >= 1;
// 어느 갈래의 무기가 깎은 쇠를 쓰는가: 도, 귀검, 쌍검, 대검
export const cutOf = kind => kind < 3 ? 's' : kind === 4 ? 'g' : '';
export const bar = k => k + '0o8'.repeat(COLS);
export const read = m => { const C = []; for (let i = 1; i < m.length; i += 3) C.push([parseInt(m[i], 36), parseInt(m[i + 1], 36), +m[i + 2]]); return C; };
export const write = (k, C) => k + C.map(([t, b, h]) => t.toString(36) + b.toString(36) + h).join('');
export const sound = m => { if (typeof m !== 'string' || !/^[sg](?:[0-9a-o]{2}[1-8]){8,32}$/.test(m)) return false; const C = read(m); return C.every((c, i) => ok(c[0], c[1]) && (!i || join(c, C[i - 1]))); };
// 남은 쇠의 무게. 손에서 먼 쇠일수록, 칼이 길수록 더 무겁다. 귀검은 조금 짧게, 쌍검은 둘로 나눠 작게 든다
export const PART = kind => kind === 1 ? .8 : kind === 2 ? .6 : 1;
export function weigh(m, kind) { const k = m[0], C = read(m), L = SIZE[k].L * C.length / COLS, f = C.reduce((a, [t, b, h], i) => a + (b - t) / 24 * h / 8 * (.3 + 1.4 * (i + .5) / COLS), 0) / COLS;
  const w = k === 'g' ? 5 + 11 * f ** .6 + 4 * Math.max(0, (L - 1.1) / .85) : 1 + 7 * f ** .5 + 4 * Math.max(0, (L - .8) / .65); return Math.max(1, Math.round(kind === 2 ? w * .6 : w)); }
export const reach = (m, kind) => SIZE[m[0]].L * (m.length - 1) / 3 / COLS * PART(kind);
// 무거우면 두 손으로, 가벼우면 한 손으로 빠르게 쓴다 (0 고른 것 1 가벼운 것 2 무거운 것)
export const formBy = (w, kind) => kind === 4 ? w <= 9 ? 1 : w >= 18 ? 2 : 0 : kind === 2 ? w <= 2 ? 1 : 0 : w <= 3 ? 1 : w >= 8 ? 2 : 0;
// 문지른다. x 는 칸(소수), y 는 높이(0~24), r 은 문지르는 반지름(칸). 바깥에서 닿은 쪽부터 깎인다. 깎였으면 새 글, 아니면 null
export function file(m, x, y, r = 1.5, bite = 3) { const k = m[0], C = read(m), n = C.length, H = r * 3.2; let hit = false;
  if (x > n - .2) { const [a, b] = C[n - 1], in2 = Math.min(3, (b - a) / 4); /* 등이나 날을 따라 쓸고 나가는 것은 세지 않는다 */ if (x > n + r || n <= SHORT || y < a + in2 || y > b - in2) return null; C.pop(); return write(k, C); } // 끝에서 밀면 짧아진다
  for (let i = Math.max(0, Math.floor(x - r)); i < Math.min(n, x + r); i++) { const d = (i + .5 - x) / r; if (Math.abs(d) >= 1) continue; const c = C[i], h = H * Math.sqrt(1 - d * d), up = y < (c[0] + c[1]) / 2; if (up) { const to = Math.min(c[0] + bite, Math.round(y + h * .5)); if (to > c[0] && y + h > c[0]) { c[0] = to; hit = true; } } else { const to = Math.max(c[1] - bite, Math.round(y - h * .5)); if (to < c[1] && y - h < c[1]) { c[1] = to; hit = true; } } }
  if (!hit) return null; const at = C.findIndex((c, i) => !ok(c[0], c[1]) || i && !join(c, C[i - 1])); if (at >= 0) { if (at < SHORT) return null; C.length = at; } return write(k, C); }
// 숫돌: 닿은 칸을 한 겹 얇게. done 은 이번에 이미 간 칸
export function hone1(m, x, done, r = 1.6) { const C = read(m); let hit = false; for (let i = Math.max(0, Math.floor(x - r)); i < Math.min(C.length, x + r); i++) if (Math.abs(i + .5 - x) < r && !done.has(i) && C[i][2] > 1) { C[i][2]--; done.add(i); hit = true; } return hit ? write(m[0], C) : null; }
