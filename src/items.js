// 장비: 등급, 이름, 능력치, 상자에서 나올 확률. 수치를 바꾸려면 이 파일만 고치면 된다
export const GRADE = [['일반', '#a4a7b0'], ['고급', '#46c05a'], ['희귀', '#3f8cff'], ['영웅', '#a864ff'], ['전설', '#ff8c2e'], ['신화', '#ffc814'], ['불경', '#ff2438']].map(([ko, color], i) => ({ i, ko, color }));
export const LEGEND = 4, BAG = 60;
export const SLOT = [{ ko: '무기', stat: '공격' }, { ko: '머리', stat: '방어' }, { ko: '몸', stat: '생명' }, { ko: '신발', stat: '기력' }];
const POW = [10, 18, 30, 46, 68, 95, 130];
const NAME = [['무뎌진 칼', '다듬은 칼', '푸른 서리칼', '밤울음', '귀살도', '해를 벤 칼', '신을 벤 칼'], ['낡은 삿갓', '엮은 삿갓', '비구름 삿갓', '그늘 삿갓', '망령의 삿갓', '해무리 삿갓', '눈먼 신의 삿갓'], ['해진 도포', '누빈 도포', '달빛 도포', '밤안개 도포', '귀신의 도포', '새벽의 도포', '피에 젖은 가사'], ['해진 짚신', '엮은 짚신', '물결 나막신', '그림자 버선', '도깨비 나막신', '구름 밟는 신', '재가 된 짚신']];
export const nameOf = it => NAME[it.s][it.g];
let n = 0; export function make(g, s = Math.floor(Math.random() * 4)) { return { i: Date.now().toString(36) + (n++ % 1296).toString(36) + Math.floor(Math.random() * 46656).toString(36), s, g, p: Math.max(1, Math.round(POW[g] * (.88 + Math.random() * .24))) }; }
export const valid = it => it && typeof it === 'object' && typeof it.i === 'string' && it.i.length < 30 && SLOT[it.s] && GRADE[it.g] && Number.isFinite(it.p) && it.p > 0 && it.p <= POW[it.g] * 1.13;
// 깊은 스테이지일수록 높은 등급의 무게가 가파르게 는다 (50스테이지까지)
const ODDS = { box: [55, 27, 12, 4.6, 1.15, .2, .05], gold: [18, 36, 27, 14, 4, .8, .2], boss: [0, 36, 37, 18.5, 6.8, 1.4, .3] };
export function roll(kind, depth = 1) { const w = ODDS[kind].map((v, i) => v * (1 + .03 * Math.min(49, depth - 1)) ** i); let x = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < 7; i++) if ((x -= w[i]) < 0) return i; return kind === 'boss' ? 1 : 0; }
export function loot(kind, depth) { const c = kind === 'boss' ? 3 + (Math.random() < .4 ? 1 : 0) : kind === 'gold' ? 2 : 1 + (Math.random() < .35 ? 1 : 0); return Array.from({ length: c }, () => make(roll(kind, depth))); }
// 무기 숙련: 그 무기를 들고 벨수록 쌓이고, 열 단계까지 무기의 공격력이 는다. 끝까지 올려도 바로 위 등급의 새 무기보다는 약하게(등급 사이가 가장 좁은 곳이 1.37배) 맞춘다
// 망자 하나가 5. 깊은 스테이지의 적일수록 더 준다. MASTER 는 각 단계에 닿는 데 필요한 누적치
export const MASTER = [120, 400, 900, 1700, 2900, 4600, 7000, 10300, 14800, 21000], STEP = .03;
export const hone = lv => 1 + STEP * lv, wkey = it => 'k' + it.g, levelOf = x => MASTER.filter(v => x >= v).length;
export const gain = (kind, depth = 1) => ({ foe: 5, run: 5, big: 20, boss: 100, duel: 30 })[kind] * (1 + .1 * (Math.min(60, depth) - 1));
// 숙련이 오르면 칼자국에 등급 색이 번진다: 4단계 끝자락, 7단계 절반, 10단계 전부
export const aura = lv => lv >= 10 ? 3 : lv >= 7 ? 2 : lv >= 4 ? 1 : 0;
// 차고 있는 장비가 싸움에 주는 힘. atk 는 곱하고, def 는 받는 피해에 곱한다
export function power(worn, lv = 0) { const p = s => worn.find(it => it && it.s === s)?.p || 0; return { atk: 1 + p(0) * hone(lv) / 150, def: 220 / (220 + p(1)) * 260 / (260 + p(2)), ki: 1 + p(3) / 200 }; }
export const effect = (it, lv = 0) => [`공격 +${Math.round(it.p * hone(lv) / 1.5)}%`, `받는 피해 -${Math.round(100 - 22000 / (220 + it.p))}%`, `생명 +${Math.round(it.p / 2.6)}%`, `기력 회복 +${Math.round(it.p / 2)}%`][it.s];
// 걸 수 있는 것: 능력치가 높은 순서로 셋 안에 들고, 전설 이상인 것
export const stakes = bag => [...bag].sort((a, b) => b.p - a.p || (a.i < b.i ? -1 : 1)).slice(0, 3).filter(it => it.g >= LEGEND);
