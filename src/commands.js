// 커맨드: 앞서 누른 버튼과 이어져 나가는 기술. A 빠른 베기, B 강한 베기, G 패링, R 구르기, > 이동하면서
export const SLOTS = 4;
export const PATHS = { A: { ko: '쾌검', how: 'A 공격을 맞힐 때마다' }, B: { ko: '강검', how: 'B 공격을 맞힐 때마다' }, G: { ko: '유검', how: '패링에 성공할 때마다' }, R: { ko: '보법', how: '구르기로 공격을 흘릴 때마다' } };
export const CMDS = [
  { id: 'whirl', path: 'A', need: 20, seq: 'AB', ko: '회오리 베기', cost: 20, say: '두 바퀴 돌며 둘레를 모두 벤다.' },
  { id: 'shadow', path: 'A', need: 60, seq: 'AAB', ko: '잔영참', cost: 28, say: '그림자가 되어 적을 꿰뚫고 지나간다.' },
  { id: 'dance', path: 'A', need: 140, seq: 'AAAB', ko: '귀검난무', cost: 60, say: '귀신 들린 칼이 멈추지 않는다.' },
  { id: 'dash', path: 'B', need: 0, seq: '>B', ko: '돌진 베기', cost: 10, say: '멀리서 단숨에 파고든다.' },
  { id: 'twin', path: 'B', need: 12, seq: 'BA', ko: '제비 베기', cost: 14, say: '무거운 칼 뒤에 빠른 두 번.' },
  { id: 'wave', path: 'B', need: 40, seq: 'BB', ko: '초승달', cost: 24, say: '검기를 날려 멀리 있는 적을 벤다.' },
  { id: 'iai', path: 'G', need: 0, seq: 'GB', ko: '발도 일섬', cost: 30, say: '칼을 거두었다가 한 번에 뽑는다.' },
  { id: 'riposte', path: 'G', need: 5, seq: 'GA', ko: '되받아 베기', cost: 10, say: '패링에 성공한 직후라면 치명타.' },
  { id: 'slip', path: 'R', need: 5, seq: 'RA', ko: '구름 베기', cost: 10, say: '구르기를 끊고 미끄러지듯 벤다.' },
  { id: 'fall', path: 'R', need: 15, seq: 'RB', ko: '낙월', cost: 28, say: '뛰어올라 내려찍어 둘레를 흔든다.' },
  // 전직 기술. hp 는 함께 쓰는 생명
  { id: 'triple', job: 1, path: 'A', need: 0, seq: 'AAB', ko: '삼단 베기', cost: 28 },
  { id: 'flow', job: 1, path: 'G', need: 0, seq: 'GA', ko: '받아 흘리기', cost: 16 },
  { id: 'saw', job: 2, path: 'A', need: 0, seq: 'AAB', ko: '톱날 긁기', cost: 28 },
  { id: 'gore', job: 2, path: 'B', need: 0, seq: 'BB', ko: '피의 칼', cost: 18, hp: 8 },
  { id: 'flurry', job: 3, path: 'A', need: 0, seq: 'AAB', ko: '연속 찌르기', cost: 28 },
  { id: 'cross', job: 3, path: 'B', need: 0, seq: 'BA', ko: '교차 베기', cost: 18 },
  { id: 'sever', job: 4, path: 'B', need: 0, seq: 'BB', ko: '일도양단', cost: 32 },
  { id: 'stance', job: 4, path: 'G', need: 0, seq: 'GGB', ko: '거합 자세', cost: 14 },
  { id: 'gale', job: 5, path: 'A', need: 0, seq: 'AB', ko: '혈풍', cost: 18, hp: 10 },
  { id: 'wraith', job: 5, path: 'G', need: 0, seq: 'GB', ko: '원혼', cost: 26 },
  { id: 'flash', job: 6, path: 'B', need: 0, seq: '>B', ko: '섬광', cost: 24 },
  { id: 'mirror', job: 6, path: 'R', need: 0, seq: 'RA', ko: '잔상', cost: 36 },
  { id: 'rift', job: 7, path: 'G', need: 0, seq: 'GBB', ko: '천하일섬', cost: 55 },
  { id: 'petal', job: 7, path: 'A', need: 0, seq: 'ABAB', ko: '낙화', cost: 46 },
  // 피가 다 차기 전에는 rend 가 나간다
  { id: 'fiend', job: 8, path: 'B', need: 0, seq: 'BBB', ko: '혈귀 강림', cost: 24 },
  { id: 'moon', job: 8, path: 'G', need: 0, seq: 'GBB', ko: '피의 달', cost: 40, hp: 25 },
  { id: 'rain', job: 9, path: 'A', need: 0, seq: 'AAAB', ko: '만검', cost: 60 },
  { id: 'cage', job: 9, path: 'G', need: 0, seq: 'GB', ko: '검의 감옥', cost: 36 },
  // 야만전사
  { id: 'chop', job: 11, path: 'A', need: 0, seq: 'AAB', ko: '장작 패기', cost: 28 },
  { id: 'hurl', job: 11, path: 'B', need: 0, seq: 'BB', ko: '도끼 던지기', cost: 22 },
  { id: 'reap', job: 12, path: 'A', need: 0, seq: 'AB', ko: '반달 베기', cost: 20 },
  { id: 'impale', job: 12, path: 'B', need: 0, seq: 'BB', ko: '꿰뚫기', cost: 22 },
  { id: 'bash', job: 13, path: 'G', need: 0, seq: 'GA', ko: '방패 치기', cost: 12 },
  { id: 'lash', job: 13, path: 'A', need: 0, seq: 'AAB', ko: '도리깨질', cost: 28 },
  { id: 'mill', job: 14, path: 'A', need: 0, seq: 'AB', ko: '도끼 풍차', cost: 30 },
  { id: 'crash', job: 14, path: 'B', need: 0, seq: '>B', ko: '들이받기', cost: 20 },
  { id: 'heave', job: 15, path: 'B', need: 0, seq: 'BA', ko: '올려치기', cost: 20 },
  { id: 'brace', job: 15, path: 'G', need: 0, seq: 'GB', ko: '버텨 베기', cost: 32 },
  { id: 'rush', job: 16, path: 'B', need: 0, seq: '>B', ko: '방패 돌진', cost: 22 },
  { id: 'orbit', job: 16, path: 'A', need: 0, seq: 'AB', ko: '철추 돌리기', cost: 30 },
  { id: 'quake', job: 17, path: 'G', need: 0, seq: 'GBB', ko: '대지 가르기', cost: 50 },
  { id: 'warcry', job: 17, path: 'B', need: 0, seq: 'BBB', ko: '전쟁의 함성', cost: 70 },
  { id: 'split', job: 18, path: 'G', need: 0, seq: 'GBB', ko: '산 가르기', cost: 55 },
  { id: 'tempest', job: 18, path: 'A', need: 0, seq: 'AAAB', ko: '패왕무', cost: 60 },
  { id: 'judge', job: 19, path: 'G', need: 0, seq: 'GBB', ko: '심판', cost: 50 },
  { id: 'bless', job: 19, path: 'B', need: 0, seq: 'BBB', ko: '빛의 방패', cost: 70 },
  // 궁사
  { id: 'volley', job: 21, path: 'A', need: 0, seq: 'AAB', ko: '부챗살', cost: 26 },
  { id: 'hop', job: 21, path: 'R', need: 0, seq: 'RA', ko: '물러나며 쏘기', cost: 16 },
  { id: 'burst', job: 22, path: 'A', need: 0, seq: 'AAB', ko: '연발', cost: 26 },
  { id: 'snare', job: 22, path: 'G', need: 0, seq: 'GB', ko: '곰덫', cost: 22 },
  { id: 'spray', job: 23, path: 'A', need: 0, seq: 'AB', ko: '흩뿌리기', cost: 22 },
  { id: 'vanish', job: 23, path: 'R', need: 0, seq: 'RA', ko: '연막', cost: 24 },
  { id: 'heart', job: 24, path: 'B', need: 0, seq: 'BB', ko: '심장 꿰뚫기', cost: 32 },
  { id: 'hail', job: 24, path: 'A', need: 0, seq: 'AAAB', ko: '화살비', cost: 50 },
  { id: 'snipe', job: 25, path: 'B', need: 0, seq: 'BB', ko: '저격', cost: 36 },
  { id: 'mine', job: 25, path: 'B', need: 0, seq: 'BA', ko: '폭발 화살', cost: 24 },
  { id: 'stalk', job: 26, path: 'B', need: 0, seq: '>B', ko: '그림자 밟기', cost: 24 },
  { id: 'venom', job: 26, path: 'B', need: 0, seq: 'BB', ko: '독 비수', cost: 22 },
  { id: 'sun', job: 27, path: 'G', need: 0, seq: 'GBB', ko: '해 떨구기', cost: 55 },
  { id: 'nine', job: 27, path: 'B', need: 0, seq: 'BBB', ko: '아홉 빛살', cost: 60 },
  { id: 'ruin', job: 28, path: 'G', need: 0, seq: 'GBB', ko: '무너지는 하늘', cost: 55 },
  { id: 'cannon', job: 28, path: 'B', need: 0, seq: 'BBB', ko: '포격', cost: 50 },
  { id: 'gloom', job: 29, path: 'G', need: 0, seq: 'GBB', ko: '그믐밤', cost: 55 },
  { id: 'legion', job: 29, path: 'B', need: 0, seq: 'BBB', ko: '그림자 군단', cost: 70 },
];
// 궁사가 쓰는 공통 커맨드의 이름. 투척 갈래에서는 쏘기가 던지기로 바뀐다
const SHOOT = { whirl: '둘레 쏘기', shadow: '세 발 쏘기', dance: '마구 쏘기', dash: '미끄러져 쏘기', twin: '두 발 쏘기', wave: '꿰뚫어 쏘기', iai: '노려 쏘기', riposte: '맞받아 쏘기', slip: '구르며 쏘기', fall: '뛰어올라 쏘기' };
// 이 직업이 부르는 이름
export const called = (c, job) => { if (job < 20) return c.ko; const n = SHOOT[c.id] || c.ko; return job > 20 && job % 10 % 3 === 0 ? n.replace('쏘기', '던지기') : n; };
export const CMD = Object.fromEntries(CMDS.map(c => [c.id, c])), START = CMDS.filter(c => !c.need && !c.job).map(c => c.id);
// 처음부터 정확히 그 순서로 누른 것만 커맨드다. 연타 끝에 우연히 맞은 것은 치지 않는다
const plain = id => CMD[id].seq.replace('>', '');
export const live = (hist, build) => { const h = hist.join(''); return build.some(id => plain(id).startsWith(h)); };
// 버튼 하나를 더한다. 이어질 커맨드가 없으면 그 버튼부터 새로 세되, 같은 버튼을 계속 두드리는 동안은 세지 않는다('x')
export function push(hist, b, build) { const n = [...hist, b]; if (live(n, build)) return n; return hist.at(-1) !== b && live([b], build) ? [b] : ['x', b]; }
export function match(hist, moving, build) { const h = hist.join(''); let best = null; for (const id of build) { const c = CMD[id]; if (plain(id) === h && (c.seq[0] !== '>' || moving) && (!best || c.seq.length > best.seq.length)) best = c; } return best; }
// 더 긴 커맨드로 이어질 수 있는가
export const ahead = (hist, build) => hist.length > 1 && build.some(id => plain(id).length > hist.length && plain(id).startsWith(hist.join('')));
