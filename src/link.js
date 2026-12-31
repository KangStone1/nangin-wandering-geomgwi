// 두 사람을 잇는 선. 먼저 직접(P2P) 이어 보고, 안 되면 서버의 방을 거쳐 주고받는다
import { ref, set, push, onValue, onChildAdded, remove, onDisconnect } from 'firebase/database';
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }], wait = ms => new Promise(r => setTimeout(r, ms));
export class Link {
  constructor(at, me, peer, host, { relay = false } = {}) { Object.assign(this, { room: at(''), at, me, peer, host }); this.fast = false; this.rtt = 0; this.off = []; this.box = []; this.seen = false; this.dead = false; this._msg = null;
    this.gone = onDisconnect(this.room); this.gone.remove();
    this.off.push(onChildAdded(this.at(`e/${peer}`), s => this.take(s.val())), onValue(this.at(`l/${peer}`), s => s.exists() && this.take(s.val())), onValue(this.at('m'), s => { if (s.exists()) this.seen = true; else if (this.seen) this.lost(); }, () => this.lost()));
    this.ready = relay || typeof RTCPeerConnection === 'undefined' ? Promise.resolve() : Promise.race([this.p2p().catch(() => {}), wait(6000)]); this.beat = setInterval(() => this.send(['p', Math.round(performance.now())]), 1000); }
  set onmsg(f) { this._msg = f; for (const m of this.box.splice(0)) f(m); }
  async p2p() { const pc = this.pc = new RTCPeerConnection({ iceServers: ICE }), opened = new Promise(ok => { const n = { e: 0, s: 0 }, hook = c => { this[c.label === 'e' ? 'ce' : 'cs'] = c; c.onmessage = e => this.take(e.data); const up = () => { n[c.label] = 1; if (n.e && n.s) { this.fast = true; ok(); } }; if (c.readyState === 'open') up(); else c.onopen = up; c.onclose = () => { this.fast = false; }; };
      if (this.host) { hook(pc.createDataChannel('e')); hook(pc.createDataChannel('s', { ordered: false, maxRetransmits: 0 })); } else pc.ondatachannel = e => hook(e.channel); });
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') this.fast = false; };
    const tell = async () => { await Promise.race([new Promise(r => { const f = () => pc.iceGatheringState === 'complete' && r(); pc.onicegatheringstatechange = f; f(); }), wait(1500)]); if (!this.dead) await set(this.at(`s/${this.me}`), JSON.stringify(pc.localDescription)); };
    const heard = new Promise(r => this.off.push(onValue(this.at(`s/${this.peer}`), s => s.exists() && r(JSON.parse(s.val())))));
    if (this.host) { await pc.setLocalDescription(await pc.createOffer()); await tell(); await pc.setRemoteDescription(await heard); } else { await pc.setRemoteDescription(await heard); await pc.setLocalDescription(await pc.createAnswer()); await tell(); }
    await opened; }
  take(t) { if (this.dead || typeof t !== 'string') return; let m; try { m = JSON.parse(t); } catch { return; } if (!Array.isArray(m)) return; if (m[0] === 'p') { this.send(['o', m[1]]); return this.pass(['p']); } if (m[0] === 'o') { const d = performance.now() - m[1]; this.rtt = this.rtt ? this.rtt * .7 + d * .3 : d; return this.pass(['o']); } this.pass(m); }
  pass(m) { if (this._msg) this._msg(m); else if (m.length > 1) this.box.push(m); }
  // loose: 놓쳐도 되는 자리 알림. 나머지는 순서대로 반드시 닿는다
  send(m, loose) { if (this.dead) return; const t = JSON.stringify(m); if (this.fast) try { (loose ? this.cs : this.ce).send(t); return; } catch { this.fast = false; } if (loose) set(this.at(`l/${this.me}`), t).catch(() => {}); else push(this.at(`e/${this.me}`), t).catch(() => {}); }
  lost() { if (this.dead) return; if (this.fast) return; this.onend?.(); }
  // 나가는 인사가 닿을 틈을 두고 방을 치운다
  close(bye) { if (this.dead) return; this.dead = true; clearInterval(this.beat); for (const f of this.off) f(); setTimeout(() => { this.pc?.close(); this.gone.cancel().catch(() => {}); remove(this.room).catch(() => {}); }, bye ? 700 : 0); }
}
