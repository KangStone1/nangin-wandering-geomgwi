// 부적: 스테이지를 깰 때마다 셋 가운데 하나를 골라 쓰러질 때까지 지닌다. 나갔다 와도 남는다. 같은 것은 세 번까지 겹친다
// 능력치나 장비로는 얻을 수 없는 것만 둔다. v 는 겹칠 때마다의 값이고 game.js 가 perk() 로 읽는다. 수치를 바꾸려면 이 파일만 고치면 된다
const P = (ko, v, txt) => ({ ko, v, max: v.length, txt: n => txt(v[n]) }), NTH = { 2: '두', 3: '세', 4: '네', 5: '다섯', 6: '여섯', 7: '일곱', 8: '여덟', 9: '아홉', 10: '열', 12: '열두' };
export const PERKS = {
  bolt: P('벼락', [12, 9, 7], v => `${NTH[v]} 번째 타격마다 벼락이 친다`),
  frost: P('서리', [9, 7, 5], v => `${NTH[v]} 번째 타격마다 둘레의 적이 얼어붙는다`),
  echo: P('메아리', [.5, .7, .9], v => `커맨드 기술이 한 번 더 ${v > .8 ? '아주 크게 ' : v > .6 ? '크게 ' : ''}울린다`),
  blast: P('화약', [1.5, 2, 2.5], v => `처치한 적이 ${v > 2 ? '아주 크게 ' : v > 1.5 ? '크게 ' : ''}터진다`),
  reap: P('참수', [.15, .22, .3], v => `${v > .25 ? '꽤 다친' : v > .2 ? '크게 다친' : '빈사가 된'} 적은 바로 쓰러진다`),
  wrath: P('응보', [1, 2, 3], v => `패링하면 벼락이 ${v > 1 ? NTH[v] + ' 줄기 ' : ''}떨어진다`),
  gust: P('칼바람', [1, 1.6, 2.2], v => `구르기로 피하면 둘레를 ${v > 2 ? '아주 세게 ' : v > 1 ? '세게 ' : ''}벤다`),
  thorn: P('가시 갑옷', [1.6, 2.4, 3.2], v => `맞으면 둘레의 적을 ${v > 3 ? '아주 세게 ' : v > 2 ? '세게 ' : ''}찌른다`),
  shell: P('호신부', [14, 10, 7], v => `${v}초마다 한 번 공격을 막아 준다`),
  step: P('구름 걸음', [1.3, .9, .6], v => `${v}초마다 구를 수 있다`),
  free: P('빈손', [4, 3, 2], v => `${NTH[v]} 번째 커맨드는 기력 없이 쓴다`),
  fury: P('투지', [5, 9, 12], v => `연타 ${20 - v}번이면 궁극기를 쓴다`),
  rest: P('쉼터', [1], () => '스테이지를 깨면 체력이 가득 찬다'),
  twice: P('두 번째 목숨', [1], () => '쓰러지면 한 번 다시 일어난다'),
};
export const most = k => PERKS[k].max;
// 아직 더 겹칠 수 있는 것 가운데 셋
export const offer = (have, spent) => Object.keys(PERKS).filter(k => !spent.has(k) && (have.get(k) || 0) < most(k)).map(k => [Math.random(), k]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(q => q[1]);
// 갈림길에 적는 글
export const ROAD = { road: ['길', '가시를 피해 문까지'], siege: ['포위', '몰려오는 적을 모두 처치'], seal: ['화톳불', '화톳불 셋 켜기'], hunt: ['사냥', '강한 표적 처치'], chase: ['추격', '안개를 피해 문까지'], hold: ['점령', '원 안에서 버티기'], rush: ['수확', '40초 동안 많이 처치'], treasure: ['보물', '금상자 셋 중 하나'], duel: ['떠돌이 검객', '강한 검객과 1대1'], boss: ['보스', ''] };
// 그림: 아홉 칸 도트. # 바탕, o 강조
export const ICON = {
  road: ['#########', '#o#####o#', ' #     # ', ' ####### ', ' #     # ', ' #  o  # ', ' #  o  # ', ' # ooo # ', ' # ooo # '],
  siege: ['o   #   o', ' o  #  o ', '  o   o  ', '   ###   ', '## ### ##', '   ###   ', '  o   o  ', ' o  #  o ', 'o   #   o'],
  seal: ['    o    ', '   oo    ', '   ooo   ', '  ooooo  ', '  oo oo  ', ' ####### ', '  #####  ', '   ###   ', '  #####  '],
  hunt: ['  #####  ', ' ####### ', ' #oo#oo# ', ' #oo#oo# ', ' ####### ', '  ## ##  ', '  #####  ', '  # # #  ', '         '],
  chase: [' oo      ', 'o  o oo  ', '    o  o ', '   ##    ', ' ooo##   ', 'o   ###  ', '  oo # # ', ' o  o#  #', '    ##   '],
  hold: ['  ooooo  ', ' o     o ', 'o   #   o', 'o  ###  o', 'o ##### o', 'o  ###  o', 'o   #   o', ' o     o ', '  ooooo  '],
  rush: ['  ####   ', ' ##  ##  ', '      ## ', 'o      # ', ' o     # ', '  o    # ', '   o  ## ', '    o#   ', '     o   '],
  treasure: ['         ', ' ####### ', '#########', '#########', 'ooooooooo', '###ooo###', '###o o###', '###ooo###', '#########'],
  duel: ['#       #', '##     ##', ' ##   ## ', '  ## ##  ', '   ###   ', '  ## ##  ', 'o##   ##o', ' oo   oo ', 'o o   o o'],
  boss: ['#       #', '##     ##', '#########', '#oo###oo#', '##oo#oo##', '#########', ' ####### ', ' # # # # ', ' #     # '],
  frost: ['    #    ', ' #  #  # ', '  # # #  ', '   ooo   ', '####o####', '   ooo   ', '  # # #  ', ' #  #  # ', '    #    '],
  echo: ['    oo   ', '  oo  #  ', ' o   ##  ', 'o  ### o ', 'o ###  o ', 'o##    o ', '##    o  ', '#  ooo   ', '         '],
  reap: ['  #####  ', ' ####### ', ' # ### # ', ' ####### ', '  ## ##  ', 'ooooooooo', ' ooooooo ', '  # # #  ', '  #####  '],
  wrath: ['#     oo ', '##   oo  ', '##  oooo ', '## oooo  ', '##   oo  ', '##  oo   ', '## oo    ', '##oo     ', '#o       '],
  gust: ['   ###   ', '      #  ', '#######  ', '         ', 'ooooooooo', '         ', '#######  ', '      #  ', '   ###   '],
  shell: ['#########', '####o####', '####o####', '##ooooo##', '####o####', ' ###o### ', ' ####### ', '  #####  ', '    #    '],
  step: ['   ##    ', '   ##    ', '   ##   o', '   ##  o ', '   ### oo', '  ##### o', ' ########', '#########', 'o o o o o'],
  free: ['    o    ', '    o    ', '   ooo   ', '  ooooo  ', ' ooooooo ', ' oo#oooo ', ' oo##ooo ', '  ooooo  ', '   ooo   '],
  rest: [' ##   ## ', '####o####', '###ooo###', '####o####', '#########', ' ####### ', '  #####  ', '   ###   ', '    #    '],
  thorn: ['o   o   o', ' o  #  o ', '  #####  ', '  #####  ', 'oo#####oo', '  #####  ', '  #####  ', ' o  #  o ', 'o   o   o'],
  bolt: ['    ooo  ', '   ooo   ', '  ooo    ', ' oooooo  ', '    oo   ', '   oo    ', '  oo     ', ' o       ', '#########'],
  blast: ['o   o   o', ' o  o  o ', '   ###   ', '  #####  ', 'oo##o##oo', '  #####  ', '   ###   ', ' o  o  o ', 'o   o   o'],
  fury: ['    o    ', '  o oo   ', ' oo ooo  ', ' ooooooo ', 'ooo###ooo', 'oo#####oo', 'oo#####oo', ' oo###oo ', '  ooooo  '],
  twice: ['    o    ', '    o    ', '  ooooo  ', '    o    ', '   ###   ', '  #   #  ', '  #   #  ', '   ###   ', '  #####  '],
};
export const icon = (k, a, b) => `<svg viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true">${ICON[k].flatMap((r, y) => [...r].map((c, x) => c === ' ' ? '' : `<path fill="${c === 'o' ? b : a}" d="M${x} ${y}h1v1h-1z"/>`)).join('')}</svg>`;

// 부적 종이: 누런 한지에 붉은 겹테두리, 모서리의 번개무늬, 위아래의 부적 글씨. 가운데는 비워 효과를 적는다
const PAPER = (() => { const W = 44, H = 68, m = Array.from({ length: H }, () => Array(W).fill('p')), put = (x, y, c = 'r') => { for (const [a, b] of [[x, y], [W - 1 - x, y]]) if (m[b]?.[a] !== undefined) m[b][a] = c; }, run = (x0, x1, y, c) => { for (let x = x0; x <= x1; x++) put(x, y, c); }, col = (x, y0, y1, c) => { for (let y = y0; y <= y1; y++) put(x, y, c); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const n = Math.sin(x * 12.9 + y * 78.2) * 43758.5, f = n - Math.floor(n); if (f < .07) m[y][x] = 'd'; else if (f > .95) m[y][x] = 'l'; if (x < 1 || x > W - 2 || y < 1 || y > H - 2) m[y][x] = f < .22 ? ' ' : 'd'; }
  for (const [i, w] of [[2, 1], [5, 0]]) { run(i, W / 2, i); run(i, W / 2, H - 1 - i); col(i, i, H - 1 - i); if (w) { run(i, W / 2, i + 1); run(i, W / 2, H - 2 - i); col(i + 1, i, H - 1 - i); } }
  for (const f of [y => y, y => H - 1 - y]) { const o = (x0, x1, y) => run(x0, x1, f(y)), v = (x, y0, y1) => { for (let y = y0; y <= y1; y++) put(x, f(y)); }; /* 모서리 번개무늬 */ o(7, 13, 7); v(7, 7, 13); v(13, 7, 11); o(9, 13, 11); v(9, 9, 11); o(9, 11, 9); }
  /* 아래: 꼬리를 튼 글씨 */ for (const [x0, x1, y] of [[15, 21, 50], [12, 21, 53], [12, 14, 56], [16, 21, 56], [14, 19, 59]]) run(x0, x1, y); col(12, 53, 56); col(16, 56, 57); col(14, 57, 59); col(21, 50, 61); col(19, 59, 61);
  /* 위: 세 점과 갓머리 */ for (const x of [21, 17]) { put(x, 8); put(x, 9); } run(15, 21, 11); col(15, 11, 13); for (const y of [24, 48]) { run(9, 21, y); }
  const K = { p: '#e9cd85', d: '#d9b86a', l: '#f5dfa2', r: '#b3201c' }; let o = ''; m.forEach((r, y) => { for (let x = 0; x < W;) { const c = r[x]; let e = x; while (r[e] === c) e++; if (c !== ' ') o += `<path fill="${K[c]}" d="M${x} ${y}h${e - x}v1h${x - e}z"/>`; x = e; } }); return `<svg class="pp" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true">${o}</svg>`; })();
export const paper = (k, lv) => `${PAPER}<span class="ic">${icon(k, '#b3201c', '#7a1210')}</span>`;
