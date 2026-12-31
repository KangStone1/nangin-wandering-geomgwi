// 성장: 레벨, 능력치, 엽전, 전직. 수치를 바꾸려면 이 파일만 고치면 된다
import { add } from './items.js';
export const MAX = 60, TURN = 500;
// [이름, 설명, 레벨]. 한 줄이 같은 레벨, 세로로 한 갈래(1 검객 2 귀검사 3 쌍검사)
export const JOBS = [['낭인', '주인도 고향도 잃고 떠도는 검객. 칼에 귀신이 붙었다는 소문이 따라다닌다.', 0],
  ['검객', '칼 한 자루를 바르게 쓰는 길. 공격을 더 쉽게 받아낸다.', 15], ['귀검사', '칼에 붙은 귀신에게 몸을 내어 준 길. 다칠수록 강해진다.', 15], ['쌍검사', '두 자루를 함께 뽑는 길. A 공격이 두 번씩 맞는다.', 15],
  ['무사', '싸움터를 지나온 칼. 웬만한 공격에는 밀리지 않는다.', 30], ['혈검사', '피를 먹은 칼. 벨수록 날이 붉어진다.', 30], ['쾌검사', '눈보다 빠른 두 칼. 지나간 뒤에야 피가 튄다.', 30],
  ['사무라이', '한칼에 모든 것을 거는 경지. 뽑으면 끝난다.', 45], ['혈귀', '사람이기를 그만둔 자. 피가 차오르면 귀신이 내려온다.', 45], ['검제', '두 칼로 하늘에 이른 자. 칼끝마다 바람이 따른다.', 45]];
export const route = j => j ? (j - 1) % 3 + 1 : 0;
// 레벨: 누적 17×(레벨-1)². 1스테이지를 깨면 5쯤, 여덟 스테이지쯤에 15
export const need = l => 17 * (l - 1) ** 2, level = x => Math.min(MAX, 1 + Math.floor(Math.sqrt(Math.max(0, x) / 17) + 1e-9));
const deep = (d, k) => 1 + k * (Math.min(60, d) - 1);
export const exp = (kind, d = 1) => Math.round(({ foe: 6, run: 5, big: 22, boss: 120, duel: 30 })[kind] * deep(d, .15));
export const coins = (kind, d = 1) => Math.max(1, Math.round(({ foe: 2, run: 1, big: 8, boss: 60, duel: 10, box: 12, gold: 40 })[kind] * deep(d, .1) * (.7 + Math.random() * .6)));
export const PRICE = [4, 10, 30, 90, 300, 900, 2500];
// 능력치 한 점의 몫 [이름, 칸에 적는 말, 오르는 것]. 맨몸에도 1초에 체력 1 이 찬다
export const STAT = [['힘', '공격력', { atk: 2 }], ['체력', '체력', { hp: 2 }], ['기력', '회복', { ki: 2 }], ['민첩', '속도', { mv: 1, as: 1 }]];
export const boost = (p, s) => STAT.reduce((o, [, , v], i) => add(o, Object.fromEntries(Object.entries(v).map(([k, n]) => [k, n * s[i]]))), add(p, { regen: 1 }));
// 능력치를 받아 온 기록에서 바로잡는다: 네 칸, 합은 레벨-1 까지
export function fixStat(a, lv) { const s = [0, 1, 2, 3].map(i => Math.max(0, Math.floor(+a?.[i]) || 0)); return s.reduce((x, y) => x + y, 0) <= lv - 1 ? s : [0, 0, 0, 0]; }
