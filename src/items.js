import { weigh } from './steel.js';
// 장비: 등급, 이름, 능력치, 상자에서 나올 확률. 수치를 바꾸려면 이 파일만 고치면 된다
export const GRADE = [['일반', '#a4a7b0'], ['고급', '#46c05a'], ['희귀', '#3f8cff'], ['영웅', '#a864ff'], ['전설', '#ff8c2e'], ['신화', '#ffc814'], ['불경', '#ff2438']].map(([ko, color], i) => ({ i, ko, color }));
export const LEGEND = 4, BAG = 60;
export const SLOT = [{ ko: '무기', stat: '공격' }, { ko: '머리', stat: '방어' }, { ko: '몸', stat: '생명' }, { ko: '신발', stat: '기력' }];
export const POW = [10, 18, 30, 46, 68, 95, 130];
const NAME = [null, ['낡은 삿갓', '엮은 삿갓', '비구름 삿갓', '그늘 삿갓', '망령의 삿갓', '해무리 삿갓', '눈먼 신의 삿갓'], ['해진 도포', '누빈 도포', '달빛 도포', '밤안개 도포', '귀신의 도포', '새벽의 도포', '피에 젖은 가사'], ['해진 짚신', '엮은 짚신', '물결 나막신', '그림자 버선', '도깨비 나막신', '구름 밟는 신', '재가 된 짚신']];
// 무기는 갈래(0 도, 1 귀검, 2 쌍검, 3~5 야만전사, 6~8 궁사, 9~11 무인, 12~14 무희)마다 세 종류: 0 고른 것, 1 가볍고 빠른 것, 2 무겁고 긴 것(쌍도만은 카타나와 같은 길이와 빠르기). 번호 끝에 적는다: 없음·-0a·-0c, -1·-1a·-1c, -2·-2a·-2c
export const TYPE = [['환도', '카타나', '태도'], ['혈검', '요검', '귀도'], ['쌍검', '쌍단검', '쌍도'], ['큰도끼', '손도끼', '양날도끼'], ['대검', '장검', '참마검'], ['도리깨', '편곤', '철구'], ['각궁', '단궁', '장궁'], ['쇠뇌', '손쇠뇌', '연노'], ['비도', '표창', '사슬낫'], ['권갑', '붕대', '철권갑'], ['각반', '발싸개', '쇠각반'], ['염주', '부채', '석장'], ['철선', '비수선', '대철선'], ['우선', '단선', '파초선'], ['화선', '견선', '만개선']];
// 무게. 가벼우면 빠르고 약하게, 무거우면 느리고 세게. 빠르기와 세기는 모두 여기서 나온다. 느려진 만큼 세지는 데에 더해, 무게 하나마다 2%씩 더 세다
const WEIGHT = [[5, 3, 9], [5, 3, 10], [5, 2, 3], [12, 6, 17], [14, 8, 20], [11, 7, 16], [5, 3, 9], [10, 6, 15], [4, 2, 9], [3, 1, 8], [4, 2, 9], [4, 2, 8], [5, 3, 9], [4, 2, 8], [4, 2, 7]], swift = w => w < 5 ? 8 * (5 - w) : -Math.round(1.4 * (w - 5) + .1 * (w - 5) ** 2), drag = w => w < 5 ? swift(w) : -Math.round(1.9 * (w - 5) + .104 * (w - 5) ** 2), /* 공격력은 더 느리던 때(drag)의 값을 그대로 준다 */ merit = w => (1 + .02 * Math.max(0, w - 5)) * (100 + swift(w)) / (100 + drag(w)), byWt = w => ({ wt: w, slow: swift(w), heft: Math.round((10000 / (100 + drag(w)) * (1 + .02 * Math.max(0, w - 5)) - 100) * 10) / 10, mv: w > 5 ? -2 * (w - 5) : 0 }), FORM = WEIGHT.map(L => L.map(byWt)); // mv 무거운 무기는 걸음도 늦춘다
// slow 는 공격속도에, heft 는 공격력에 곱하는 %. 흡혈은 준 피해의 %, bl 은 벨 때 출혈이 날 확률
const PRE = [['무뎌진', '다듬은', '푸른 서리', '밤울음', '귀살', '해를 벤', '신을 벤'], ['이 빠진', '거친', '푸른 송곳니', '밤을 긁는', '귀신 이빨', '해를 씹은', '신을 뜯은'], ['낡은', '벼린', '서리', '밤나비', '도깨비', '해와 달', '신을 가른'], ['녹슨', '벼린', '서릿발', '피에 젖은', '용살', '해를 찍은', '신을 쪼갠'], ['무딘', '두꺼운', '강철', '맹수의', '거인의', '새벽을 여는', '신을 벤'], ['나무', '쇠테', '서리', '망루의', '성벽의', '빛나는', '신을 부순'], ['휘어진', '벼린', '서릿발', '달을 겨눈', '용골', '해를 떨군', '신을 쏜'], ['삐걱대는', '쇠테', '강철', '밤을 뚫는', '성문을 뚫는', '하늘을 뚫는', '신을 쏜'], ['이 빠진', '벼린', '서리', '밤까마귀', '도깨비', '해를 가린', '신을 찌른'], ['닳은', '단단한', '서리', '밤을 깨는', '도깨비', '해를 친', '신을 때린'], ['해진', '질긴', '바람의', '그림자', '호랑이', '용의', '하늘을 밟은'], ['빛바랜', '맑은', '푸른', '고요한', '귀신 쫓는', '깨달은', '극락을 등진'], ['녹슨', '벼린', '서리', '밤을 접는', '귀살', '해를 가린', '신을 벤'], ['깃 빠진', '고운', '푸른 바람', '밤바람', '도깨비', '구름을 부르는', '하늘을 뒤집는'], ['빛바랜', '고운', '이슬 맺힌', '달밤의', '귀신 홀리는', '해를 품은', '신을 묻은']];
// 공격속도는 기본(환도)을 0 으로 두고 더하거나 뺀 값으로 적는다
export const plus = v => v < 0 ? `-${-v}` : `+${v}`, paceOf = it => plus(Math.round(2 * swift(weightOf(it))));
// 맞은 적이 밀려나는 정도. 환도(5)까지는 밀지 않고, 그보다 무거울수록 멀리 날린다
export const shoveOf = w => w <= 5 ? 0 : .25 + .12 * (w - 5);
export const weightOf = it => it.s ? 0 : it.m ? weigh(it.m, kindOf(it)) : WEIGHT[kindOf(it)][formOf(it)];
const CODE = '0123456789defgh', tail = it => /-([0-9d-h])([ac]?)$/.exec(it.i); // 10 은 d, 11 은 e, 12~14 는 f g h
export const kindOf = it => it.s ? 0 : it.own ? it.k : Math.max(0, CODE.indexOf(tail(it)?.[1] || '0')), formOf = it => it.s ? 0 : it.own ? it.f : { a: 1, c: 2 }[tail(it)?.[2]] || 0;
// 그림 한 장에서 몇째 줄인가
export const shape = it => it.s || [[0, 7, 8], [4, 9, 10], [5, 11, 12], [13, 14, 15], [16, 17, 18], [19, 20, 21], [23, 24, 25], [26, 27, 28], [29, 30, 31], [33, 34, 35], [36, 37, 38], [39, 40, 41], [43, 44, 45], [46, 47, 48], [49, 50, 51]][kindOf(it)][formOf(it)];
export const nameOf = it => it.own ? it.n : it.s ? NAME[it.s][it.g] : `${PRE[kindOf(it)][it.g]} ${TYPE[kindOf(it)][formOf(it)]}`;
let n = 0; export function make(g, s = Math.floor(Math.random() * 4), k = 0, f = 0) { return { i: Date.now().toString(36) + (n++ % 1296).toString(36) + Math.floor(Math.random() * 46656).toString(36) + (s === 0 && (k || f) ? '-' + CODE[k] + ['', 'a', 'c'][f] : ''), s, g, p: Math.max(1, Math.round(POW[g] * (.88 + Math.random() * .24))) }; }
export const valid = it => it && typeof it === 'object' && typeof it.i === 'string' && it.i.length < 30 && SLOT[it.s] && GRADE[it.g] && Number.isFinite(it.p) && it.p > 0 && it.p <= Math.ceil(POW[it.g] * 1.13);
// 깊은 스테이지일수록 높은 등급의 무게가 가파르게 는다 (50스테이지까지)
const ODDS = { box: [72, 23, 4.6, .35, .03, .003, .0003], gold: [40, 42, 16, 1.8, .1, .01, .001], boss: [0, 68, 28, 3.8, .16, .016, .0016] };
export const FIRST = 16; // 전설 이상은 이 스테이지부터 나온다
export function roll(kind, depth = 1) { const g = draw(kind, depth); return g >= LEGEND && depth < FIRST ? (kind === 'boss' ? 1 : 0) : g; }
function draw(kind, depth) { const w = ODDS[kind].map((v, i) => v * (1 + .03 * Math.min(49, depth - 1)) ** i); let x = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < 7; i++) if ((x -= w[i]) < 0) return i; return kind === 'boss' ? 1 : 0; }
// 무기는 열에 여섯이 지금 쓰는 갈래로 나온다. 갈래 안의 세 종류는 고르게
const arm = (it, own) => it.s ? it : make(it.g, 0, Math.random() < .6 ? own : own - own % 3 + (own + 1 + Math.floor(Math.random() * 2)) % 3, Math.floor(Math.random() * 3));
// 한 스테이지에 장비는 하나에서 둘. 보석상자에 늘 하나, 나머지 상자 가운데 많아야 하나에 하나 더. spent 는 이 스테이지의 상자에서 이미 나왔는가
const GIFT = { box: .1, gold: .5, boss: 1 };
// 보통 적도 아주 드물게 장비를 떨어뜨린다. 무리의 강한 놈은 조금 더
export const DROP = { foe: .003, run: .003, big: .008, elite: .02 }, FELL = [40.79, 35, 18, 5, 1, .2, .01], /* 적이 떨어뜨린 장비의 등급(%) */ drop = (kind, depth, own = 0) => { if (Math.random() >= DROP[kind]) return null; let x = Math.random() * 100, g = FELL.findIndex(v => (x -= v) < 0); if (g < 0 || g >= LEGEND && depth < FIRST) g = 0; return arm(make(g), own); };
export const loot = (kind, depth, own = 0, spent = false) => kind !== 'boss' && spent || Math.random() >= GIFT[kind] ? [] : [arm(make(roll(kind, depth)), own)];
// 장비 숙련: 네 부위 모두, 장비 하나마다 따로다. 입고 싸울수록 쌓이고, 서른 단계까지 한 단계에 1%씩 으뜸 능력(공격력, 방어력, 체력, 기력 회복)이 는다. 끝까지 올려도 바로 위 등급의 새 무기보다는 약하게(등급 사이가 가장 좁은 곳이 1.37배) 맞춘다
// 망자 하나가 5. 깊은 스테이지의 적일수록 더 준다. MASTER 는 각 단계에 닿는 데 필요한 누적치
export const MASTER = Array.from({ length: 30 }, (_, i) => 24 * (i + 1) ** 2), STEP = .01;
export const hone = lv => 1 + STEP * lv, wkey = it => ('ksd'[kindOf(it)] || '-') + it.g, levelOf = x => MASTER.filter(v => x >= v).length;
export const gain = (kind, depth = 1) => ({ foe: 5, run: 5, big: 20, boss: 100, goal: 100, duel: 30 })[kind] * (1 + .1 * (Math.min(60, depth) - 1));
// 강화: +10 까지. 실패는 없고 단계가 오를수록 비싸다. 값은 등급과 상관없어서 낮은 등급에 했다가 옮겨도 이득이 없다
// UP 은 한 단계마다 으뜸 능력(공격력, 방어력, 체력, 기력 회복)에 더하는 수치. 등급 순서. 장비의 it.u 가 지금 단계
export const TOP = 10, COST = [5, 10, 15, 25, 35, 50, 70, 95, 130, 165], UP = [[.2, .4, .6, .9, 1.2, 1.7, 2.3], [.1, .2, .3, .5, .7, 1, 1.4], [.3, .5, 1, 1.5, 2, 2.8, 3.8], [.2, .3, .5, .8, 1.2, 1.6, 2.2]], move = u => 5 * u;
// 강화한 무기의 빛: +5 는 1, +10 은 2
export const shine = it => (it?.u || 0) >= TOP ? 2 : (it?.u || 0) >= 5 ? 1 : 0;
// 숙련이 오르면 칼자국에 등급 색이 번진다: 12단계 끝자락, 21단계 절반, 30단계 전부
export const aura = lv => lv >= 30 ? 3 : lv >= 21 ? 2 : lv >= 12 ? 1 : 0;
// 능력치 이름과 단위. 기력 회복만 %, 나머지는 수치
export const TERM = { atk: '공격력', def: '방어력', hp: '체력', ki: '기력 회복', mv: '이동속도', as: '공격속도', steal: '흡혈', bl: '출혈 확률', kill: '처치 시 체력', php: '패링 시 체력', pki: '패링 시 기력', spend: '기술 기력 소모', boss: '보스 상대 공격력', ap: '공격력', cut: '피해 감소', crit: '치명타 확률', cd: '치명타 데미지', asp: '공격속도', msp: '이동속도' };
// 공격력은 A 한 번의 평균 피해, 방어력은 맞을 때마다 덜어 내는 피해다. 맨몸의 공격력이 17, 속도 200 이 기본 빠르기
export const ATK = 17, BARE = { atk: 17, def: 0, hp: 100, ki: 0, mv: 200, as: 200, steal: 0, bl: 0, kill: 0, php: 0, pki: 0, spend: 0, boss: 0, ap: 0, cut: 0, crit: 0, cd: 0, asp: 0, msp: 0, heft: 0, slow: 0, wt: 0 };
export const CRIT = 150; // 치명타 데미지의 기본(%)
// 장비 하나가 주는 것. 무기 공격력, 머리 방어력, 몸 체력, 신발 기력 회복과 이동속도. 톱칼은 흡혈. 영웅 이상은 가끔 부가 옵션 하나가 더 붙는다
// 번호에서 뽑는 0~99. 같은 장비는 늘 같은 값이라 저장할 것이 늘지 않는다
const luck = s => { let h = 7; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return ((h ^ h >>> 15) >>> 0) % 100; };
// 추가 옵션. 영웅은 열에 셋이 하나, 전설 4, 신화 5, 불경 6 개. 한 장비에 같은 것은 두 번 붙지 않는다
// [최소, 최대] 는 영웅·전설·신화·불경 순. PCTS 는 % 로 적는 것
const COUNT = [1, 4, 5, 6], FEW = [[1, 2], [2, 3], [3, 4], [4, 5]]; export const SPAN = { ap: [[1, 5], [1, 10], [1, 11], [1, 12]], cut: [[1, 5], [1, 10], [1, 11], [1, 12]], crit: [[1, 4], [2, 6], [2, 7], [2, 8]], cd: [[3, 6], [5, 10], [6, 12], [8, 15]], asp: [[2, 6], [3, 9], [3, 12], [4, 15]], msp: [[1, 3], [2, 5], [2, 6], [3, 8]],
  boss: FEW, spend: FEW, kill: FEW, php: [[2, 3], [3, 5], [4, 6], [6, 8]], pki: [[5, 7], [7, 10], [9, 12], [12, 15]] };
const PCTS = ['ki', 'steal', 'bl', 'ap', 'cut', 'crit', 'cd', 'asp', 'msp']; export const mix = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 16; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13; h = Math.imul(h, 3266489909) >>> 0; return (h ^ h >>> 16) >>> 0; };
// 대장간에서 고른 옵션의 값: 고급은 영웅의 가장 낮은 값, 희귀는 가운데, 영웅은 가장 높은 값. 전설과 신화는 제 등급의 가운데
export const honed1 = (k, g) => { const [a, b] = SPAN[k][Math.max(0, g - 3)]; return g < 2 ? a : g === 3 ? b : Math.ceil((a + b) / 2); };
export function extras(it) { if (it.own) return it.o.map(k => [k, honed1(k, it.g)]); const g = it.g - 3; if (g < 0 || !g && luck(it.i) >= 30) return []; return Object.keys(SPAN).map(k => [mix(k + it.i), k]).sort((a, b) => a[0] - b[0]).slice(0, COUNT[g]).map(([, k]) => { const [a, b] = SPAN[k][g]; return [k, a + mix(it.i + k) % (b - a + 1)]; }); }
function main(it, lv = 0) { const p = it.p, r = v => Math.max(1, Math.round(v)), h = v => Math.round((v * hone(lv) + (it.u || 0) * UP[it.s][it.g]) * 10) / 10, o = [{ atk: h(r(p * .5)) }, { def: h(r(p * .3)) }, { hp: h(r(p * .8)) }, { ki: h(r(p / 2)), mv: r(p / 5) }][it.s]; if (!it.s) Object.assign(o, it.m ? byWt(weightOf(it)) : FORM[kindOf(it)][formOf(it)]); if (kindOf(it) === 3) o.bl = (formOf(it) === 2 ? [10, 11, 12, 14, 16, 18, 20] : [4, 5, 5, 6, 7, 8, 10])[it.g]; if (kindOf(it) === 8) o.bl = (formOf(it) === 2 ? [10, 11, 12, 14, 16, 18, 20] : [4, 5, 5, 6, 7, 8, 10])[it.g]; if (kindOf(it) === 5) o.def = [2, 3, 5, 7, 10, 14, 19][it.g]; /* 방패 */ if (kindOf(it) === 1) { const v = (formOf(it) ? [2, 2, 3, 3, 5, 6, 8] : [4, 5, 7, 8, 10, 12, 14])[it.g]; if (v) o.steal = v; o.bl = (formOf(it) === 2 ? [12, 14, 16, 18, 20, 22, 25] : [5, 6, 7, 8, 9, 10, 12])[it.g]; } return o; }
export const gives = (it, lv = 0) => ({ ...main(it, lv), ...Object.fromEntries(extras(it)) });
// 고를 때의 값어치: 으뜸 능력에 부가 옵션을 조금 얹는다
export const worth = (it, lv = 0) => { const e = extras(it); return Object.values(main(it, lv))[0] * (1 + .05 * e.length + e.reduce((a, [k, v]) => a + (['ap', 'asp', 'crit'].includes(k) ? v / 100 : 0), 0)); };
export const add = (o, v) => { const s = { ...o }; for (const k in v) s[k] = Math.round((s[k] + v[k]) * 10) / 10; return s; };
// lv 는 부위 순서로 네 단계
export const power = (worn, lv = []) => worn.filter(Boolean).reduce((o, it) => add(o, gives(it, lv[it.s] || 0)), BARE);
// 적을 때는 소수점 첫째 자리까지만, 반올림해서
export const unit = k => PCTS.includes(k) ? '%' : '', sign = k => k === 'cut' || k === 'spend' ? '-' : '+', whole = v => Math.round(v * 10) / 10 || 0, show = (k, v) => `${TERM[k]} ${v < 0 ? '' : sign(k)}${whole(v)}${unit(k)}`, effect = (it, lv = 0, all = true) => Object.entries(all ? gives(it, lv) : main(it, lv)).filter(([k, v]) => TERM[k] && whole(v)).map(([k, v]) => show(k, v)).join(' · ');
// 장비의 % 를 모두 더해 실제 수치에 한 번에 곱한다
export { merit };
export const settle = p => { const r = (v, k) => Math.round(v * (100 + k)) / 100, one = v => Math.round(v * 10) / 10; return { ...p, atk: one(r(r(p.atk, p.ap), p.heft)), as: one(r(r(p.as, p.asp), p.slow)), mv: one(r(p.mv, p.msp)) }; };
// 온라인 대결의 힘: 맨몸에 무기의 무게로 달라지는 것(공격속도, 공격력, 이동속도)만 얹는다
const lone = {}; export const bare = (kind, form, wt) => lone[wt ? 'w' + wt : kind * 3 + form] ??= settle(add(BARE, wt ? byWt(wt) : (FORM[kind] || FORM[0])[form] || FORM[0][0]));
// 전투력: 지금의 스탯을 수 하나로. 맨몸이 300쯤이다
export const force = p => { const hit = p.atk * p.as / 200 * (1 + Math.min(100, p.crit) / 100 * (150 + p.cd - 100) / 100) * (1 + p.bl * .004 + p.steal * .01), live = (p.hp + p.def * 9) / (1 - Math.min(60, p.cut) / 100); return Math.round(hit * 12 + live + p.boss * 4 + (p.mv - 200) + (p.ki + p.pki * 2 + p.php * 3 + p.kill * 8 + p.spend * 12)); };
// 받는 피해: 방어력만큼 덜어 내고, 적어도 1
export const soak = (n, def) => Math.max(1, Math.round(n - def));
// 걸 수 있는 것: 능력치가 높은 순서로 셋 안에 들고, 전설 이상인 것
export const stakes = bag => [...bag].sort((a, b) => b.p - a.p || (a.i < b.i ? -1 : 1)).slice(0, 3).filter(it => it.g >= LEGEND);
