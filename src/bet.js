// 서버의 장비와 내기. 장비는 계정의 가방(gear)에 있고, 걸면 잠기며, 승부가 난 뒤에만 옮겨 간다
import { get, set, update, remove, onValue, serverTimestamp, onDisconnect, ref, query, orderByChild, limitToLast } from 'firebase/database';
import { valid, stakes } from './items.js';
const pure = it => ({ s: it.s, g: it.g, p: it.p }), GONE = 46000, no = () => {};
export class Vault {
  constructor(net) { this.n = net; this.bag = new Map(); this.live = null; this.held = new Set(); this.off = []; this.skew = 0; }
  get at() { return this.n.at; } get me() { return this.n.uid; } get now() { return Date.now() + this.skew; }
  enter() { this.off.push(onValue(ref(this.n.db, '.info/serverTimeOffset'), s => this.skew = s.val() || 0), onValue(this.at(`gear/${this.me}`), s => { const v = s.val() || {}; this.bag = new Map(Object.entries(v).map(([i, x]) => [i, { ...x, i }]).filter(([, x]) => valid(x))); this.ready = true; this.n.on.bag?.(); this.settle(); }, no)); this.loop = setInterval(() => this.settle(), 9000); }
  drop() { for (const f of this.off) f(); this.off = []; clearInterval(this.loop); this.stop(); this.bag.clear(); this.held.clear(); this.ready = false; this.close(); }
  free() { return [...this.bag.values()].filter(it => !it.b); } stakes() { return stakes([...this.bag.values()]).filter(it => !it.b); }
  add(it) { this.bag.set(it.i, it); return set(this.at(`gear/${this.me}/${it.i}`), pure(it)).catch(() => { this.bag.delete(it.i); this.n.on.bag?.(); }); }
  toss(ids) { return update(this.at(`gear/${this.me}`), Object.fromEntries(ids.map(i => [i, null]))); }
  // 거는 쪽: 방을 연 뒤, 부르기 전에
  async lay(r, foe, it) { this.held.add(r); await update(this.at(''), { [`bet/${r}/m`]: { a: this.me, b: foe }, [`bet/${r}/i/${this.me}`]: { i: it.i, ...pure(it) }, [`gear/${this.me}/${it.i}/b`]: r }); }
  async peek(r, foe) { const s = await get(this.at(`bet/${r}/i/${foe}`)); const it = s.val(); if (!valid(it) || it.g < 4) throw new Error('bet'); return it; }
  // 받는 쪽: 내 것을 걸면 그때부터 물릴 수 없다
  async match(r, it) { this.held.add(r); await update(this.at(''), { [`bet/${r}/i/${this.me}`]: { i: it.i, ...pure(it) }, [`gear/${this.me}/${it.i}/b`]: r, [`bet/${r}/go`]: serverTimestamp() }); }
  back(r) { this.held.delete(r); this.settle(); }
  async begin(r, foe) { const [theirs, mine] = await Promise.all([this.peek(r, foe), this.peek(r, this.me)]); this.stop(); this.live = { r, foe, theirs, mine }; const beat = () => set(this.at(`bet/${r}/h/${this.me}`), serverTimestamp()).catch(no); beat(); this.beat = setInterval(beat, 8000); return this.live; }
  stop() { clearInterval(this.beat); this.live = null; }
  // 승부가 남. 이겼으면 상대의 인정이나 부재를 확인하고 받아 온다
  async done(won) { const l = this.live; if (!l) return; const r = l.r; this.live = null; this.keepOn = r; await set(this.at(`bet/${r}/r/${this.me}`), won ? this.me : l.foe).catch(no); this.held.delete(r); for (let i = 0; i < 6 && [...this.bag.values()].some(it => it.b === r); i++) { await this.settle(); await new Promise(f => setTimeout(f, 1500)); } if (this.live) return; if (!won || ![...this.bag.values()].some(it => it.b === r)) clearInterval(this.beat); }
  async settle() { if (this.busy || !this.n.up) return; this.busy = true; try { for (const it of [...this.bag.values()]) if (it.b && !this.held.has(it.b) && this.live?.r !== it.b) await this.solve(it).catch(no); } finally { this.busy = false; } }
  async solve(it) { const r = it.b, me = this.me, b = (await get(this.at(`bet/${r}`)).catch(() => null))?.val(), own = this.at(`gear/${me}/${it.i}/b`); if (!b?.go) { await set(own, null); if (b) remove(this.at(`bet/${r}`)).catch(no); return; }
    const foe = b.m.a === me ? b.m.b : b.m.a, op = b.r?.[foe]; let my = b.r?.[me]; if (!my) { my = op === me ? me : foe; await set(this.at(`bet/${r}/r/${me}`), my); } // 싸우다 말고 사라졌다면 진 것이다
    if (my !== me) return; const got = b.i?.[foe], late = (b.h?.[foe] || b.go) < this.now - GONE;
    if (op === me || (op !== foe && late)) { await update(this.at(''), { [`gear/${foe}/${got.i}`]: null, [`gear/${me}/${got.i}`]: pure(got), [`gear/${me}/${it.i}/b`]: null }); remove(this.at(`bet/${r}`)).catch(no); this.n.on.won?.({ ...pure(got), i: got.i }); }
    else if (op === foe) { await set(own, null); remove(this.at(`bet/${r}`)).catch(no); this.n.on.note('승부를 가리지 못해 건 장비를 돌려받았다'); } }
  // 공개 방
  async open(it) { const me = this.me, at = this.at(`lobby/${me}`), g = onDisconnect(at); await g.remove(); await set(at, { n: this.n.name, w: !!it, at: serverTimestamp(), ...(it ? pure(it) : {}) }); this.room = { it, at, g }; }
  close() { const r = this.room; if (!r) return; this.room = null; r.g.cancel().catch(no); remove(r.at).catch(no); }
  watch(f) { return onValue(query(this.at('lobby'), orderByChild('at'), limitToLast(40)), s => { const L = []; s.forEach(c => { const v = c.val(); if (c.key !== this.me) L.push({ id: c.key, name: v.n, w: v.w, it: v.w && valid({ i: 'x', s: v.s, g: v.g, p: v.p }) ? { s: v.s, g: v.g, p: v.p } : null }); }); f(L.reverse()); }, () => f(null)); }
}
