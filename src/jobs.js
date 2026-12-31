// 성장: 레벨, 능력치, 엽전, 전직. 수치를 바꾸려면 이 파일만 고치면 된다
import { add } from './items.js';
export const MAX = 60, TURN = 500;
// [이름, 설명, 레벨]. 한 줄이 같은 레벨, 세로로 한 갈래(1 검객 2 귀검사 3 쌍검사)
export const JOBS = [['낭인', '주인도 고향도 잃고 떠도는 검객. 칼에 귀신이 붙었다는 소문이 따라다닌다.', 0],
  ['검객', '칼 한 자루를 바르게 쓰는 길. 공격을 더 쉽게 받아낸다.', 15], ['귀검사', '칼에 붙은 귀신에게 몸을 내어 준 길. 다칠수록 강해진다.', 15], ['쌍검사', '두 자루를 함께 뽑는 길. A 공격이 두 번씩 맞는다.', 15],
  ['무사', '싸움터를 지나온 칼. 칼을 휘두르는 동안 웬만한 공격에는 밀리지 않는다.', 30], ['혈검사', '피를 먹은 칼. 피 흘리는 적을 베면 체력을 되찾는다.', 30], ['쾌검사', '눈보다 빠른 두 칼. 연타가 이어질수록 빨라진다.', 30],
  ['사무라이', '한칼에 모든 것을 거는 경지. 패링할 때마다 다음 한 칼이 무거워진다.', 45], ['혈귀', '사람이기를 그만둔 자. 스테이지마다 한 번은 쓰러지지 않는다. 베어서 피가 차오르면 귀신이 내려온다.', 45], ['검제', '두 칼로 하늘에 이른 자. 떠다니는 검 세 자루가 함께 벤다.', 45]];
// 갈래(1~3)와 차수(1~3). MADE 까지 만들어져 있다
export const route = j => j ? (j - 1) % 3 + 1 : 0, rankOf = j => Math.ceil(j / 3), MADE = 9;
// 이 전직으로 갈 수 있는가: 레벨이 되고, 1차이거나 바로 아래 차수를 거쳤거나 이미 그 차수에 올라 있다
export const can = (k, now, lv) => k > 0 && k <= MADE && k !== now && lv >= JOBS[k][2] && (rankOf(k) === 1 ? route(k) !== route(now) : k - 3 === now || route(k) !== route(now) && rankOf(now) >= rankOf(k));
export const fee = (k, now) => now && route(k) !== route(now) ? TURN : 0;
// 레벨: 다섯 스테이지를 깨면 15, 그 뒤로는 한 레벨마다 필요한 양이 1.14배씩 는다(30은 19, 45는 54스테이지쯤)
const NEED = [0, 0]; for (let l = 2; l <= MAX; l++) NEED[l] = l <= 15 ? Math.round(13.4 * (l - 1) ** 2) : Math.round(NEED[l - 1] + 378 * 1.14 ** (l - 15));
export const need = l => NEED[Math.min(MAX, l)], level = x => { let l = 1; while (l < MAX && x >= NEED[l + 1]) l++; return l; };
// 예전 셈(17×(레벨-1)²)으로 쌓은 경험을 그 레벨 그대로 옮긴다
export const carry = x => Math.max(x, need(Math.min(MAX, 1 + Math.floor(Math.sqrt(x / 17) + 1e-9))));
const deep = (d, k) => 1 + k * (Math.min(60, d) - 1);
export const exp = (kind, d = 1) => Math.round(({ foe: 6, run: 5, big: 22, boss: 120, duel: 30 })[kind] * deep(d, .15));
// 엽전은 상자에서만 나온다
export const coins = (kind, d = 1) => Math.max(1, Math.round(({ box: 5, gold: 7, boss: 15 })[kind] * deep(d, .05)));
export const PRICE = [4, 10, 30, 90, 300, 900, 2500];
// 능력치 한 점의 몫 [이름, 칸에 적는 말, 오르는 것]. 맨몸에도 1초에 체력 1 이 찬다
export const STAT = [['힘', '공격력', { atk: .3 }], ['체력', '체력', { hp: 2 }], ['기력', '회복', { ki: 2 }], ['민첩', '이·공속', { mv: 1, as: 1 }]];
export const boost = (p, s) => STAT.reduce((o, [, , v], i) => add(o, Object.fromEntries(Object.entries(v).map(([k, n]) => [k, n * s[i]]))), add(p, { regen: 1 }));
// 능력치를 받아 온 기록에서 바로잡는다: 네 칸, 합은 레벨-1 까지
export function fixStat(a, lv) { const s = [0, 1, 2, 3].map(i => Math.max(0, Math.floor(+a?.[i]) || 0)); return s.reduce((x, y) => x + y, 0) <= lv - 1 ? s : [0, 0, 0, 0]; }
