// 성장: 레벨, 능력치, 엽전, 전직. 수치를 바꾸려면 이 파일만 고치면 된다
import { add } from './items.js';
export const MAX = 60, TURN = 500;
// [이름, 설명, 레벨]. 한 줄이 같은 레벨, 세로로 한 갈래(1 검객 2 귀검사 3 쌍검사)
// [이름, 그 사람의 말, 레벨, 자동 효과]
export const JOBS = [['낭인', '갈 곳도, 기다리는 이도 없다. 이 칼만은 나를 버리지 않더군.', 0, ''],
  ['검객', '서두르는 쪽이 진다. 와라, 받아 주마.', 15, '패링할 수 있는 시간이 길어진다.'], ['귀검사', '배고프대, 이 칼이. 히히, 내 피라도 좀 먹일까?', 15, '체력이 낮을수록 공격이 강해진다.'], ['쌍검사', '하나로 모자라면 둘이지! 눈 깜빡이지 마.', 15, 'A 공격이 두 번씩 맞는다.'],
  ['무사', '밀어 봐라. 나는 전장에서 한 발도 물러난 적이 없다.', 30, '칼을 휘두르는 동안 웬만한 공격에는 밀리지 않는다.'], ['혈검사', '아프지? 괜찮아. 네 피로 내 상처를 메우면 되니까.', 30, '피 흘리는 적을 베면 준 피해의 10%만큼 체력을 되찾는다.'], ['쾌검사', '어, 벌써 끝났어? 아직 열 번밖에 안 벴는데.', 30, '연타가 이어질수록 빨라진다.'],
  ['사무라이', '주군은 가셨으나 맹세는 남았소. 단칼에 끝내리다.', 45, '패링할 때마다 다음 한 칼이 강해진다. 세 번까지 쌓인다.'], ['혈귀', '사람이었을 때? 몰라. 목이 마르다. 목이 말라.', 45, '스테이지마다 한 번 체력 30으로 버틴다. 베어서 피가 다 차면 귀신이 내려온다.'], ['검제', '고개를 들어라. 저 하늘이 모두 내 칼집이다.', 45, '떠다니는 검 세 자루가 함께 벤다.']];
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
export const STAT = [['힘', '공격력', { atk: 1.5 }], ['체력', '체력', { hp: 6 }], ['기력', '회복', { ki: 3 }], ['민첩', '공속', { as: 3 }]];
export const boost = (p, s) => STAT.reduce((o, [, , v], i) => add(o, Object.fromEntries(Object.entries(v).map(([k, n]) => [k, n * s[i]]))), add(p, { regen: 1 }));
// 레벨마다 한 점. 한 칸은 15 까지라 60레벨이면 네 칸이 모두 찬다
export const FULL = 15;
// 능력치를 받아 온 기록에서 바로잡는다: 넘친 점수는 다시 찍을 수 있게 돌려주고, 합은 레벨까지
export function fixStat(a, lv) { const s = [0, 1, 2, 3].map(i => Math.min(FULL, Math.max(0, Math.floor(+a?.[i]) || 0))); return s.reduce((x, y) => x + y, 0) <= lv ? s : [0, 0, 0, 0]; }
