// 오늘의 목표: 날마다 셋. 채우면 그 자리에서 냥을 준다
export const PAY = 20, GOALS = { kill: ['적 처치', 80], clear: ['스테이지 깨기', 5], boss: ['보스 처치', 1], chest: ['상자 열기', 4], parry: ['패링', 12], dodge: ['구르기로 피하기', 12], ult: ['궁극기 쓰기', 4], risk: ['위험한 길 깨기', 2], perk: ['부적 얻기', 1] };
export const today = (t = new Date()) => t.getFullYear() * 1e4 + (t.getMonth() + 1) * 100 + t.getDate();
// 같은 날이면 누구에게나 같은 셋
export function goalsOf(d) { let s = d % 2147483646 + 1; const L = Object.keys(GOALS), rnd = () => (s = s * 48271 % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd(); for (let i = L.length - 1; i; i--) { const j = Math.floor(rnd() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L.slice(0, 3); }
// 한 일을 적고, 이번에 채운 목표를 돌려준다
export function deed(day, k, n = 1) { const d = today(); if (day.d !== d) { day.d = d; day.k = {}; } if (!goalsOf(d).includes(k)) return null; const was = day.k[k] || 0, full = GOALS[k][1]; if (was >= full) return null; day.k[k] = Math.min(full, was + n); return day.k[k] >= full ? GOALS[k][0] : null; }
const num = v => Math.max(0, Math.floor(+v) || 0);
export function mergeDay(a, b) { if (!b || typeof b !== 'object') return a; const d = num(b.d); if (d < a.d) return a; if (d > a.d) { a.d = d; a.k = {}; } for (const k in GOALS) { const v = Math.min(GOALS[k][1], num(b.k?.[k])); if (v) a.k[k] = Math.max(a.k[k] || 0, v); } return a; }
// 도감: m 몬스터마다 잡은 수, b 보스마다 잡은 수, g 장비 모양마다 가져 본 등급(비트)
export function mergeBook(a, b) { if (!b || typeof b !== 'object') return a; for (const t of ['m', 'b', 'g']) for (const k of Object.keys(b[t] || {}).slice(0, 80)) if (/^\d{1,2}$/.test(k)) { const v = num(b[t][k]); if (v) a[t][k] = t === 'g' ? (a[t][k] || 0) | v & 127 : Math.max(a[t][k] || 0, v); } return a; }
