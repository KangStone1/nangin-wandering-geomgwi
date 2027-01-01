// 튜토리얼: 허수아비 마당에서 하나씩 직접 눌러 보며 배운다. 화면과 기록은 app.js 가 맡고, 여기서는 순서와 넘어가는 때만 정한다
// keys: [폰에서 부르는 말, 자판]. hot: 반짝일 버튼. seen: 배웠으면 참
const K = { move: ['조이스틱으로', 'WASD로'], A: ['A', 'J'], B: ['B', 'K'], G: ['방패를', 'L을'], R: ['구르기로', '스페이스로'], U: ['버튼을', 'E를'] };
export const STEPS = [
  { id: 'hero', ko: '캐릭터를 고른다', txt: () => '나중에 언제든 바꿀 수 있다' },
  { id: 'move', ko: '움직이기', txt: k => `${k.move} 걷는다`, hot: 'joy', goal: 2.5 },
  { id: 'a', ko: '빠른 공격', txt: k => `허수아비를 ${k.A}로 세 번 맞힌다`, hot: 'A', goal: 3, count: 1 },
  { id: 'b', ko: '강한 공격', txt: k => `허수아비를 ${k.B}로 두 번 맞힌다`, hot: 'B', goal: 2, count: 1 },
  { id: 'cmd', ko: '커맨드', txt: k => `움직이면서 ${k.B}를 누르면 돌진한다`, hot: 'B', goal: 1 },
  { id: 'roll', ko: '구르기', txt: k => `${k.R} 피한다. 구르는 동안은 맞지 않는다`, hot: 'R', goal: 1 },
  { id: 'guard', ko: '방패', txt: k => `${k.G} 꾹 누르고 있으면 막는다`, hot: 'G', goal: .8 },
  { id: 'parry', ko: '패링', txt: k => `적이 칠 때 맞춰 ${k.G} 누른다`, hot: 'G', goal: 1 },
  { id: 'ult', ko: '궁극기', txt: k => `연타가 쌓이면 켜진다. ${k.U} 누른다`, hot: 'U', goal: 1 },
  { id: 'job', ko: '전직', txt: () => '레벨 10에 한 갈래를 고른다. 눌러서 써 본다' },
  { id: 'end', ko: '준비가 끝났다', txt: () => '보스는 다섯 스테이지마다 기다린다' },
];
export class Guide {
  constructor(G, say) { this.G = G; this.say = say; this.on = false; this.i = 0; this.near = 1; }
  get step() { return this.on ? STEPS[this.i] : null; }
  keys(touch) { return Object.fromEntries(Object.entries(K).map(([k, v]) => [k, v[touch ? 0 : 1]])); }
  start() { this.on = true; for (const d of this.G.dummies) d.onHit = () => this.hit(); this.go(0); }
  stop() { if (!this.on) return; this.on = false; for (const d of this.G.dummies) d.onHit = null; this.near = 1; this.foe?.show(false); if (this.foe) this.foe.on = false; this.foe = null; }
  go(i) { const G = this.G; this.i = i; this.n = 0; this.wait = 0; this.t = 0; this.miss = 0; this.was = G.P.clone(); this.swing = G.N.swing; this.used = G.used; this.last = ''; this.cue = false;
    G.queue = G.cmd = null; G.hist = []; const s = STEPS[i].id, duel = s === 'parry'; for (const d of G.dummies) d.show(!duel && s !== 'hero'); // 패링은 진짜 적 하나와
    if (this.foe) { this.foe.on = false; this.foe.show(false); this.foe = null; }
    if (duel) { const p = G.P, l = Math.hypot(p.x, p.z), a = l > 1 ? Math.atan2(-p.x, -p.z) : G.N.yaw; this.foe = G.foes[0]; this.foe.spawn(p.x + Math.sin(a) * 3, p.z + Math.cos(a) * 3, a + Math.PI, 'foe', 0); this.parried = G.parried; }
    if (s === 'ult') G.ult = true; this.say(STEPS[i]); }
  // 글 창이 큰 단계에서는 캐릭터가 아래로 내려선다
  get drop() { return this.on ? ['job', 'end'].includes(this.step.id) ? 1.75 : this.i ? 1.1 : .55 : .85; }
  next() { if (this.on && this.i < STEPS.length - 1) this.go(this.i + 1); }
  // 허수아비를 맞혔다. 화살은 늦게 닿으니 마지막에 쓴 공격으로 센다
  hit() { const s = this.step?.id; if (this.wait) return; if (s === 'a' && this.last === 'combo' || s === 'b' && this.last === 'cleave') this.n++; }
  tick(dt) { if (!this.on) return; const G = this.G, N = G.N, s = STEPS[this.i], e = 1 - Math.exp(-5 * dt); this.t += dt; this.near += ((s.id === 'hero' ? .62 : 1) - this.near) * e; if (Math.abs(this.near - 1) < .003) this.near = 1;
    G.hp = G.full; G.ki = Math.max(G.ki, 70); if (s.id !== 'ult' && !this.wait) G.ult = false; // 배우는 동안은 쓰러지지 않는다
    if (this.wait) { if ((this.wait -= dt) <= 0) this.next(); return; }
    if (/^(combo|cleave)$/.test(N.name)) this.last = N.name; else if (!/^out/.test(N.name) && N.mv.atk) this.last = '';
    if (s.id === 'hero') return;
    if (s.id === 'move') { if (N.mv.speed) this.n += Math.min(.3, G.P.distanceTo(this.was)); this.was.copy(G.P); }
    else if (s.id === 'cmd') { G.hist = []; /* 배우는 동안은 B 를 두드려도, 멈춰서 먼저 눌렀어도 누를 때마다 새로 센다 */ this.n = G.used !== this.used && !/^link/.test(G.used?.id || '') ? 1 : 0; }
    else if (s.id === 'roll') this.n = N.name === 'roll' && N.swing !== this.swing ? 1 : this.n;
    else if (s.id === 'guard') this.n = G.held ? this.n + dt : 0;
    else if (s.id === 'ult') { if (G.ultT > 0) this.n = 1; else G.ult = true; }
    else if (s.id === 'parry') { const f = this.foe; f.hp = f.max; if (!f.on) f.spawn(0, 0, 0, 'foe', 0); if (G.parried !== this.parried) this.n = 1; const hot = f.s === 'claw' && f.t > .36 && f.t < .74; if (!hot && this.cue && f.t >= .74 && this.n < 1) this.miss++; if (this.miss > 4) this.n = 1; /* 다섯 번 놓쳐도 넘어간다 */ if (this.cue !== hot) { this.cue = hot; this.say(s, hot); } if (hot) G.slow = Math.max(G.slow, .03); /* 칠 때는 느리게 흐른다 */ }
    if (s.goal && this.n >= s.goal) { this.wait = s.id === 'ult' ? 2.4 : s.id === 'parry' ? 1.2 : .7; this.cue = false; this.say(s, false, true); } }
}
