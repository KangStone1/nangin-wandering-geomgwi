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
  { id: 'mirror', job: 6, path: 'R', need: 0, seq: 'RA', ko: '잔상', cost: 36 } ];
export const CMD = Object.fromEntries(CMDS.map(c => [c.id, c])), START = CMDS.filter(c => !c.need && !c.job).map(c => c.id);
// 누른 순서의 끝과 맞는 것 가운데 가장 긴 커맨드
export function match(hist, moving, build) { const h = hist.join(''); let best = null; for (const id of build) { const c = CMD[id], s = c.seq; if (s[0] === '>' ? moving && h.endsWith(s.slice(1)) : h.endsWith(s)) { const n = s[0] === '>' ? 1 : s.length; if (!best || n > best.n) best = { c, n }; } } return best && best.c; }
