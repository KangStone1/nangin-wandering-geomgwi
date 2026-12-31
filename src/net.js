// 온라인: 계정, 이름, 친구, 겨루기 신청
import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, connectAuthEmulator } from 'firebase/auth';
import { getDatabase, ref, get, set, update, remove, onValue, onDisconnect, serverTimestamp, push, connectDatabaseEmulator } from 'firebase/database';
import { SERVER as REAL, ROOT } from './server.js'; import { Link } from './link.js'; import { Vault } from './bet.js';
const EMU = __EMU__, SERVER = EMU ? { apiKey: 'emu', databaseURL: 'https://nangin-test-default-rtdb.firebaseio.com', projectId: 'nangin-test' } : REAL; export const READY = !!SERVER.apiKey; // 시험용 모의 서버. 배포본에서는 꺼진다
// 받침에 맞춰 조사를 붙인다
export const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 ? (c - 0xac00) % 28 ? a : b : /[lmnLMN013678]$/.test(w) ? a : b); };
export const NAME = /^[가-힣a-zA-Z0-9]{2,8}$/, ID = /^[a-z0-9]{4,16}$/;
export class Net {
  constructor(on) { this.on = on; this.user = null; this.name = ''; this.friends = new Map(); this.reqs = new Map(); this.offs = []; this.state = 'home'; this.names = {}; this.up = false; this.busy = null; this.out = null; this.vault = new Vault(this); }
  start() { const app = initializeApp(SERVER); this.auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] }); this.db = getDatabase(app); if (EMU) { connectAuthEmulator(this.auth, 'http://127.0.0.1:9099', { disableWarnings: true }); connectDatabaseEmulator(this.db, '127.0.0.1', 9000); }
    this.at = p => ref(this.db, `${ROOT}/${p}`); onAuthStateChanged(this.auth, u => this.login(u)); }
  get uid() { return this.user?.uid; }
  drop() { for (const f of this.offs) f(); this.offs = []; for (const f of this.friends.values()) f.off?.(); this.friends.clear(); this.reqs.clear(); this.name = ''; this.named = false; this.vault.drop(); }
  async login(u) { this.drop(); this.user = u; this.ready = false; this.fault = ''; if (!u) { this.ready = true; this.on.account(null); this.on.change(); return; }
    this.on.change(); try { const s = await wrap(get(this.at(`user/${u.uid}/name`))); if (this.user !== u) return; this.ready = true; if (s.exists()) await this.enter(s.val()); else this.on.change(); } catch (e) { if (this.user === u) { this.ready = true; this.fault = why(e); this.on.change(); } } }
  async enter(name) { const u = this.user; this.name = name; this.named = true; const save = await get(this.at(`save/${u.uid}`)).catch(() => null); if (this.user !== u) return; this.on.account(u.uid, save?.val() || null); this.vault.enter();
    const me = this.at(`on/${u.uid}`); this.offs.push(onValue(ref(this.db, '.info/connected'), s => { this.up = !!s.val(); if (this.up) this.vault.settle(); if (this.up) { onDisconnect(me).remove(); set(me, this.state).catch(() => {}); } this.on.change(); }));
    this.offs.push(onValue(this.at(`req/${u.uid}`), async s => { const ids = Object.keys(s.val() || {}); await this.names_(ids); if (this.user !== u) return; const grew = ids.some(i => !this.reqs.has(i)); this.reqs = new Map(ids.map(i => [i, this.names[i]])); this.on.change(grew && ids.length ? 'req' : ''); }));
    this.offs.push(onValue(this.at(`fr/${u.uid}`), async s => { const ids = Object.keys(s.val() || {}); await this.names_(ids); if (this.user !== u) return; for (const [i, f] of this.friends) if (!ids.includes(i)) { f.off(); this.friends.delete(i); } for (const i of ids) if (!this.friends.has(i)) { const f = { id: i, name: this.names[i], on: null }; this.friends.set(i, f); f.off = onValue(this.at(`on/${i}`), s => { f.on = s.val(); this.on.change(); }, () => {}); } this.on.change(); }));
    this.offs.push(onValue(this.at(`call/${u.uid}`), async s => { const v = s.val() || {}, room = this.vault.room, i = Object.keys(v).find(i => room ? !!v[i].w === !!room.it : this.friends.has(i)); if (!i) { this.ring = null; return this.on.ring(null); } await this.names_([i]); const c = { id: i, name: this.names[i], r: v[i].r, w: !!v[i].w }; if (this.ring?.r === c.r) return; if (c.w) try { c.it = await this.vault.peek(c.r, i); } catch { remove(this.at(`call/${u.uid}/${i}`)).catch(() => {}); return; } if (this.user !== u) return; this.ring = c;
      // 방을 열어 두었으면 먼저 온 사람과 바로 겨룬다
      if (room && this.vault.room === room) { this.vault.close(); this.answer(true, room.it); } else this.on.ring(c); })); this.on.change(); }
  async names_(ids) { await Promise.all(ids.filter(i => !this.names[i]).map(async i => { this.names[i] = (await get(this.at(`user/${i}/name`)).catch(() => null))?.val() || '이름 없음'; })); }
  where(s) { this.state = s; if (this.named && this.up) set(this.at(`on/${this.uid}`), s).catch(() => {}); }
  // 계정
  async sign(id, pw, fresh) { id = id.trim().toLowerCase(); if (!ID.test(id)) throw say('아이디는 영어 소문자와 숫자 4~16자로 적어 주세요.'); if (pw.length < 8) throw say('비밀번호는 8자 이상이어야 합니다.'); const mail = `${id}@id.nangin.invalid`; await wrap(fresh ? createUserWithEmailAndPassword(this.auth, mail, pw) : signInWithEmailAndPassword(this.auth, mail, pw)); }
  async out_() { this.hang(); this.vault.close(); if (this.named) await remove(this.at(`on/${this.uid}`)).catch(() => {}); await signOut(this.auth); }
  async claim(name) { name = name.trim().normalize('NFC'); if (!NAME.test(name)) throw say('이름은 한글, 영어, 숫자 2~8자로 적어 주세요.'); const key = name.toLowerCase(); if ((await wrap(get(this.at(`names/${key}`)))).exists()) throw say('이미 있는 이름입니다.'); await wrap(update(this.at(''), { [`names/${key}`]: this.uid, [`user/${this.uid}/name`]: name })); await this.enter(name); }
  save(t) { if (this.named) set(this.at(`save/${this.uid}`), t).catch(() => {}); }
  // 친구
  async ask(name) { name = name.trim().normalize('NFC'); if (!NAME.test(name)) throw say('친구의 이름을 정확히 적어 주세요.'); const s = await wrap(get(this.at(`names/${name.toLowerCase()}`))), id = s.val(); if (!id) throw say('그런 이름의 낭인이 없습니다.'); if (id === this.uid) throw say('자기 자신에게는 신청할 수 없습니다.'); if (this.friends.has(id)) throw say('이미 친구입니다.'); if (this.reqs.has(id)) { await this.accept(id); return `${josa(name, '과', '와')} 친구가 되었다`; } await wrap(set(this.at(`req/${id}/${this.uid}`), serverTimestamp())); return `${name}에게 친구 신청을 보냈다`; }
  accept(id) { const u = this.uid; return wrap(update(this.at(''), { [`fr/${u}/${id}`]: true, [`fr/${id}/${u}`]: true, [`req/${u}/${id}`]: null })); }
  refuse(id) { return wrap(remove(this.at(`req/${this.uid}/${id}`))); }
  unfriend(id) { const u = this.uid; return wrap(update(this.at(''), { [`fr/${u}/${id}`]: null, [`fr/${id}/${u}`]: null })); }
  // 겨루기: 방을 먼저 열고 부른다. 받으면 ok, 거절하면 ok=false
  async call(id, it = null, name = this.friends.get(id)?.name) { if (this.out) return; const u = this.uid, r = push(this.at('room')).key, room = p => this.at(`room/${r}${p ? '/' + p : ''}`), bell = this.at(`call/${id}/${u}`), c = this.out = { id, name, room, bell, r, it };
    try { await wrap(set(room('m'), { a: u, b: id, t: serverTimestamp() })); if (this.out !== c) { remove(room('')); return; } c.gone = [onDisconnect(room('')), onDisconnect(bell)]; for (const g of c.gone) g.remove(); if (it) await wrap(this.vault.lay(r, id, it)); await wrap(set(bell, { r, t: serverTimestamp(), w: !!it })); } catch (e) { if (it) this.vault.back(r); this.out = null; throw e; }
    if (this.out !== c) { remove(bell); if (it) this.vault.back(r); return; } c.off = onValue(room('ok'), s => { if (this.out !== c || s.val() === null) return; if (s.val()) { this.clear(c); this.on.match(new Link(room, u, id, true, this.opt), { host: true, name: c.name, bet: it && { r, foe: id } }); } else { this.hang(); this.on.note(`${josa(c.name, '이', '가')} 다음에 겨루자고 한다`); } }); c.timer = setTimeout(() => { if (this.out === c) { this.hang(); this.on.note('답이 없다'); } }, 30000); this.on.ringing(c); }
  clear(c) { this.out = null; c.off?.(); clearTimeout(c.timer); for (const g of c.gone || []) g.cancel(); remove(c.bell).catch(() => {}); this.on.ringing(null); }
  hang() { const c = this.out; if (!c) return; this.clear(c); if (c.it) this.vault.back(c.r); remove(c.room('')).catch(() => {}); }
  async answer(yes, it = null) { const c = this.ring; if (!c) return; this.ring = null; this.on.ring(null); const room = p => this.at(`room/${c.r}${p ? '/' + p : ''}`); try { if (yes && c.w) await wrap(this.vault.match(c.r, it)); await wrap(set(room('ok'), !!yes)); } catch { if (yes) { this.on.note('신청이 이미 끝났다'); if (c.w) this.vault.back(c.r); } yes = false; } remove(this.at(`call/${this.uid}/${c.id}`)).catch(() => {}); if (yes) { this.hang(); this.on.match(new Link(room, this.uid, c.id, false, this.opt), { host: false, name: c.name, bet: c.w && { r: c.r, foe: c.id } }); } }
}
const say = t => Object.assign(new Error(t), { say: 1 });
const MSG = [[/configuration-not-found|operation-not-allowed/, '서버에서 로그인 기능이 아직 켜지지 않았습니다.'], [/email-already|EMAIL_EXISTS/, '이미 있는 아이디입니다.'], [/invalid-credential|user-not-found|wrong-password/, '아이디나 비밀번호가 맞지 않습니다.'], [/too-many/, '너무 여러 번 시도했습니다. 잠시 뒤 다시 해 주세요.'], [/network|offline|disconnect/i, '인터넷 연결을 확인해 주세요.'], [/permission/i, '서버가 허락하지 않았습니다. 서버 규칙이 아직 등록되지 않았을 수 있습니다.']];
export const why = e => e.say ? e.message : (MSG.find(([r]) => r.test(`${e.code} ${e.message}`)) || [0, '서버와 이야기하지 못했습니다. 잠시 뒤 다시 해 주세요.'])[1];
const wrap = async p => { let t; try { return await Promise.race([p, new Promise((_, n) => { t = setTimeout(() => n(say('서버가 답하지 않습니다. 연결을 확인해 주세요.')), 12000); })]); } catch (e) { throw say(why(e)); } finally { clearTimeout(t); } };
