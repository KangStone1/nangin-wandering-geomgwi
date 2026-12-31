// 던전 진행: 넓은 스테이지를 돌아다니며 투기장을 찾는다 → 계단을 올라 들어서면 문이 닫히고 보스 등장 → 보석상자 → 계단으로 다음 스테이지
import { Vector3 } from 'three'; import { Maze } from './maze.js'; import { Build } from './room.js'; import { Chest, Loot } from './chest.js'; import { loot, nameOf, GRADE } from './items.js'; import { play } from './sfx.js';
const V = (x, y, z) => new Vector3(x, y, z);
function steps() { const b = new Build(); b.box(9, 0, .012, 0, 1.7, .02, 2.1); for (let i = 0; i < 5; i++) b.box(1, 0, .03 - i * .002, .9 - i * .42, 1.5 - i * .1, .02, .07); for (const e of [-1, 1]) { b.box(0, e * .98, .16, 0, .26, .32, 2.4); b.cyl(4, e * .98, 1.1, -1.15, .1, .08, 2.2, 8); } b.box(0, 0, .16, -1.15, 2.2, .32, .26); b.box(4, 0, 2.2, -1.15, 2.7, .15, .2); b.box(4, 0, 1.85, -1.15, 2.2, .1, .13); return b.geo(); }
export class Delve {
  constructor(G) { this.G = G; this.maze = new Maze(G.R); this.boxes = Array.from({ length: 5 }, () => new Chest(G.R, false)); this.prize = new Chest(G.R, true); this.loot = Array.from({ length: 14 }, () => new Loot(G.R)); this.depth = 1; this.stairs = G.R.mesh(steps(), 'room', {}); this.stairs.visible = false; this.fade = 0; }
  get harsh() { return 1 + .16 * (this.depth - 1); } get tough() { return 1 + .28 * (this.depth - 1); }
  enter(from = 1) { const G = this.G; G.unplug(); G.setCombat(true); G.ring.show(false); G.shrine.show(false); G.mode = 'maze'; G.room = this.maze; this.from = from; this.got = []; G.hp = G.full; G.runT = G.taken = G.kills = 0; this.maze.show(true); this.stage(from); }
  stage(d) { const G = this.G, N = G.N, ki = G.ki; this.depth = d; this.clear(); G.clean(); G.ki = ki; this.maze.fresh(Math.floor(Math.random() * 1e9), d); G.inv = 1; G.spawnT = 1.4; G.lifted = 0; N.yaw = Math.PI; N.play('idle'); N.base.set(0, 0, 0); N.evalPose(0); N.reset(); G.R.target.set(0, .85, 0); this.maze.update(G.R.yaw, G.P, 1); this.go('hunt'); G.onStage?.(d); }
  clear() { this.G.R.glows = []; for (const b of [...this.boxes, this.prize]) { b.show(false); b.ref = null; } for (const l of this.loot) l.show(false); this.bossed = null; this.stairs.visible = false; this.fade = 0; }
  go(s) { this.G.st = s; this.G.stT = 0; }
  flow(dt) { const G = this.G, M = this.maze, p = G.P, b = G.bossF, c = M.at(p); G.stT += dt; if (G.hp > 0) G.runT += dt; const on = G.alive().length;
    // 방 안에 들어서면 그 방의 망자들이 일어난다
    this.fade = Math.max(0, this.fade - dt * 1.6);
    if (G.st === 'hunt') { if (c.pack.length && on < 6 && M.inside(p, c, .6) && (G.spawnT -= dt) < 0) { const f = G.foes.find(f => !f.on); if (f) { const q = this.spot(c, p, 3.4); f.spawn(q.x, q.z, Math.atan2(p.x - q.x, p.z - q.z), c.pack.pop()); f.hp = f.max = Math.round(f.K.hp * this.tough); f.home = c; } G.spawnT = .28; }
      // 보스방에 발을 들이면 문이 닫힌다
      if (c.boss && M.inside(p, c, 2.6)) { M.lock = c; for (const f of G.foes) if (f.on && !M.inside(f.pos, c, .3)) { f.on = false; f.show(false); } const q = V(c.cx + (c.cx - p.x) * .3, 0, c.cz + (c.cz - p.z) * .3); b.spawn(q.x, q.z); b.hp = b.max = Math.round(780 * this.tough); b.yaw = Math.atan2(p.x - q.x, p.z - q.z); b.set('advent'); this.go('wake'); play('slam'); G.shake(3, .3); } }
    else if (G.st === 'wake') { if (!b.asleep) this.go('boss'); }
    else if (G.st === 'boss' && b.dead) { this.go('fell'); M.lock = null; this.bossed = { x: b.pos.x, z: b.pos.z, c }; for (const f of G.alive()) { f.hp = 0; f.dead = true; f.fall(f.pos.clone().sub(p).setY(0).normalize()); } }
    else if (G.st === 'fell' && G.stT > 4.1) { const q = V(this.bossed.x, 0, this.bossed.z); q.add(M.push(q, 1.15)); const a = G.R.yaw + .42; this.bossed.c.box.push([q.x, q.z, .62, .5]); this.prize.rise(q.x, q.z, a); this.go('spoil'); }
    else if (G.st === 'exit') { const q = this.stairs.position; if (G.stT > .5 && Math.hypot(p.x - q.x, p.z - q.z) < 1 && !this.boxes.some(b => b.on && b.s === 'pry')) { for (const l of this.loot) if (l.on) { this.take(l.it); l.show(false); } this.go('down'); play('roll'); } }
    else if (G.st === 'down') { this.fade = Math.min(1, G.stT / .55); if (G.stT > .7) { this.stage(this.depth + 1); this.fade = 1; return; } }
    if (G.hp <= 0 && G.st !== 'lost') this.go('lost');
    // 가까운 방의 상자를 꺼내 놓는다
    for (const b of this.boxes) if (b.on && !(b.ref && b.ref.box === b && M.cells.get(b.key)?.ms)) { if (b.ref) b.ref.box = null; b.show(false); b.ref = null; }
    for (const [k, q] of M.cells) if (q.ms && q.chest && !q.chest.box) { const b = this.boxes.find(b => !b.on); if (!b) break; b.put(q.chest.x, q.chest.z, q.chest.yaw, q.chest.open, q.chest); b.key = k; q.chest.box = b; }
    for (const b of [...this.boxes, this.prize]) b.step(dt, p, this.host); for (const l of this.loot) l.step(dt, p, this.host); }
  busy() { return this.boxes.some(b => b.s === 'pry' && b.on) || (this.prize.on && this.prize.s !== 'open'); }
  get host() { const G = this.G; return this._h ??= { fx: G.fx, get hp() { return G.hp; }, get room() { return G.room; }, shake: (a, t) => G.shake(a, t), fill: c => loot(['box', 'gold', 'boss'][c.kind], this.depth, G.arm || 0), toss: (it, p, a, w) => { const l = this.loot.find(l => !l.on); if (l) l.drop(it, p, a, w); else this.take(it); }, take: it => this.take(it), opened: c => { G.onCoin?.(['box', 'gold', 'boss'][c.kind], this.depth, c.p.clone().setY(.9)); if (!c.big) return; G.heal(40); const C = this.bossed.c, q = V(C.cx, 0, C.cz), z = this.prize.p; if (Math.hypot(z.x - q.x, z.z - q.z) < 3) q.x += z.x > q.x ? -3 : 3; q.y = G.R.lift(q.x, q.z); this.stairs.position.copy(q); q.y = 0; this.stairs.rotation.y = G.R.yaw; this.stairs.visible = true; G.fx.rocks(q.clone(), 30, 1.4); G.shake(3, .5); play('rumble'); this.go('exit'); } }; }
  take(it) { const G = this.G; if (G.onLoot && !G.onLoot(it)) { if (G.time - (this.full ?? -9) > 2.5) { this.full = G.time; G.word('가방이 가득 찼다', G.P.clone().setY(1.5)); } return false; } this.got.push(it); G.nums.push({ p: G.P.clone().setY(2.1 + Math.random() * .3), t: nameOf(it), age: 0, x: 0, color: GRADE[it.g].color }); return true; }
  // 방 안에서 낭인과 떨어진 빈자리
  spot(c, p, far) { let best = null, bd = -1; for (let i = 0; i < 14; i++) { const q = V(c.cx + (Math.random() * 2 - 1) * 7, 0, c.cz + (Math.random() * 2 - 1) * 7); q.add(this.maze.push(q, .7)); const d = Math.hypot(q.x - p.x, q.z - p.z), s = d < far ? d : far + Math.random(); if (s > bd) { bd = s; best = q; } } return best; }
  // 망자가 벽을 돌아 오게 하는 길목
  via(f, p) { return this.maze.steer(f.pos, this.maze.way(f.pos, p), f); }
  // 자동 조종: 떨어진 것 → 상자 → 안 가 본 곳 몇 군데 → 보스방 → 계단
  guide(p) { const q = this.aim(p); return q && this.maze.steer(p, q, this); }
  aim(p) { const M = this.maze, c = M.at(p), G = this.G, near = q => Math.hypot(q.x - p.x, q.z - p.z); const l = this.loot.filter(l => l.on && l.land && M.at(l.p) === c).map(l => l.p).sort((a, b) => near(a) - near(b))[0]; if (l) return l; if (this.prize.on && this.prize.s === 'shut') return near(this.prize.p) > 1.7 ? this.prize.p : null; if (this.busy() || ['fell', 'wake', 'down'].includes(G.st)) return null; if (G.st === 'exit') return M.way(p, this.stairs.position); if (c.chest && !c.chest.open) return c.chest; const L = [...M.cells.values()], n = L.filter(c => c.seen).length; let t = M.bossCell; if (n < 6) { const o = L.filter(c => !c.seen && !c.boss).sort((a, b) => near({ x: a.cx, z: a.cz }) - near({ x: b.cx, z: b.cz }))[0]; if (o) t = o; } return M.way(p, V(t.cx, 0, t.cz)); }
  flush(yaw) { const p = this.G.P, d = q => (q.p.x - p.x) ** 2 + (q.p.z - p.z) ** 2, L = [...this.boxes, this.prize].filter(b => b.on).map(b => b.glow()).filter(Boolean), M = this.loot.filter(l => l.on && l.age >= 0).map(l => l.glow()).sort((a, b) => d(a) - d(b)); this.G.R.glows = [...L, ...M].slice(0, 8); for (const b of [...this.boxes, this.prize]) b.flush(); for (const l of this.loot) l.flush(yaw); }
}
