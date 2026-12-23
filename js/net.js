// 친구끼리 직접 연결(WebRTC). 방장의 브라우저가 게임 서버 역할을 합니다.
import { Game } from './sim.js';
import { saveRun, clearRun } from './save.js';
const VER = 1, PRE = 'deck-dungeon-v1-', q = new URLSearchParams(location.search);
// ?peer=주소:포트 를 붙이면 직접 띄운 PeerJS 서버를 씁니다 (개발용)
const OPT = q.get('peer') ? { host: q.get('peer').split(':')[0], port: +q.get('peer').split(':')[1], path: '/', secure: false } : {};
const mkPeer = id => id ? new Peer(id, OPT) : new Peer(OPT);
export const newCode = () => { const a = new Uint8Array(5); crypto.getRandomValues(a); return [...a].map(b => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b % 31]).join(''); };
const parse = s => { try { return JSON.parse(s); } catch { return null; } };
const ERR = { 'peer-unavailable': '방을 찾을 수 없어요. 코드를 확인하거나 방장이 접속해 있는지 물어보세요.', 'unavailable-id': '이미 열려 있는 방 코드예요. 잠시 뒤에 다시 시도해 주세요.', network: '연결 서버에 닿지 못했어요. 인터넷 연결을 확인해 주세요.', 'browser-incompatible': '이 브라우저는 온라인 플레이를 지원하지 않아요. 최신 Chrome이나 Safari를 써 주세요.' };
const errText = e => ERR[e.type] || ERR[{ 'server-error': 'network', 'socket-error': 'network', 'socket-closed': 'network' }[e.type]] || '연결에 실패했어요. 다른 네트워크(예: 모바일 데이터)로 시도해 보세요.';
// 탭이 가려져도 멈추지 않도록 별도 스레드의 시계를 사용
function clock(ms, fn) { const w = new Worker(URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${ms})`]))); w.onmessage = fn; return () => w.terminate(); }

export class Host {
  constructor(me, on, run) {
    this.me = me; this.on = on; this.code = run?.code || newCode(); this.host = true; this.links = new Map(); this.fxq = []; this.k = 0; this.last = performance.now(); this.sv = 0;
    this.g = run ? Game.load(run.s) : new Game({ code: this.code }); this.g.code = this.code;
  }
  open() {
    return new Promise((res, rej) => {
      const go = () => { if (this.stop) return; this.g.join(this.me.pid, this.me.name, this.me.unlocks); this.stop = clock(1000 / 30, () => this.tick()); res(this.code); };
      if (this.me.solo) return go();
      let ok = false; const p = this.peer = mkPeer(PRE + this.code); const t = setTimeout(() => { if (!ok) { p.destroy(); rej(ERR.network); } }, 15000);
      p.on('open', () => { ok = true; clearTimeout(t); go(); });
      p.on('error', e => { if (!ok) { clearTimeout(t); p.destroy(); rej(errText(e)); } });
      p.on('disconnected', () => setTimeout(() => { if (!p.destroyed) try { p.reconnect(); } catch { } }, 2000));
      p.on('connection', c => this.accept(c)); p.on('call', c => this.on.call?.(c));
    });
  }
  accept(c) {
    let L = null; const tm = setTimeout(() => { if (!L) c.close(); }, 15000);
    c.on('data', s => {
      if (typeof s !== 'string' || s.length > 4000) return; const m = parse(s); if (!m) return;
      if (!L) {
        if (m.t !== 'hello' || typeof m.pid !== 'string' || m.pid.length < 8 || m.pid === this.me.pid) return c.close(); clearTimeout(tm); const old = this.links.get(m.pid);
        if (c.label === 'fast') { if (old) { old.fast = c; L = old; } else c.close(); return; }
        if (m.ver !== VER) { c.send(JSON.stringify({ t: 'bye', text: '게임 버전이 달라요. 새로고침한 뒤 다시 들어와 주세요.' })); return setTimeout(() => c.close(), 500); }
        const p = this.g.join(m.pid, String(m.name || '').slice(0, 10), Array.isArray(m.unlocks) ? m.unlocks.map(String).slice(0, 40) : []);
        if (!p) { c.send(JSON.stringify({ t: 'bye', text: '방이 가득 찼어요 (최대 4명).' })); return setTimeout(() => c.close(), 500); }
        L = { pid: m.pid, ctl: c, fast: null, seen: performance.now() }; this.links.set(m.pid, L); if (old && old.ctl !== c) old.ctl.close(); c.send(JSON.stringify({ t: 'hi', i: p.i })); this.sv = -1; p.priv = 1; return;
      }
      L.seen = performance.now(); if (this.links.get(L.pid) !== L) return; this.recv(L.pid, m);
    });
    c.on('close', () => { if (L && L.ctl === c && this.links.get(L.pid) === L) this.drop(L); });
  }
  drop(L) { this.links.delete(L.pid); this.g.leave(L.pid); try { L.ctl.close(); L.fast?.close(); } catch { } }
  recv(pid, m) {
    if (m.t === 'voice') { const p = this.g.P(pid); if (p) { p.voice = typeof m.id === 'string' && m.id.length < 80 ? m.id : null; this.g.dirty(); } return; }
    if (m.t === 'bye') { const L = this.links.get(pid); if (L) this.drop(L); return; }
    if (['start', 'lobby'].includes(m.t)) return; try { this.g.cmd(pid, m); } catch (e) { console.error(e); }
  }
  send(m) {
    if (m.t === 'start') { this.g.start(m.mode, m.diff, m.asc); return; } if (m.t === 'lobby') { this.g.toLobby(); return; }
    this.recv(this.me.pid, m);
  }
  tick() {
    const g = this.g, now = performance.now(); let dt = Math.min(.25, (now - this.last) / 1000); this.last = now;
    try { while (dt > 0) { g.tick(Math.min(dt, 1 / 30)); dt -= 1 / 30; } } catch (e) { console.error('sim', e); }
    if (g.autosave && g.autosave !== this.saved) { this.saved = g.autosave; saveRun(g.autosave, this.code); } if (g.over && this.saved) { this.saved = null; g.autosave = null; clearRun(); }
    for (const L of [...this.links.values()]) if (now - L.seen > 7000) this.drop(L);
    for (const m of g.out) { const { _to, ...r } = m, s = JSON.stringify(r); if (!_to || _to === this.me.pid) this.on.msg(r); for (const L of this.links.values()) if (!_to || _to === L.pid) this.rel(L, s); } g.out = [];
    if (g.sv !== this.sv || ++this.idle > 60) { this.sv = g.sv; this.idle = 0; const st = g.state(), s = JSON.stringify(st); this.on.msg(st); for (const L of this.links.values()) this.rel(L, s); }
    for (const p of g.players) if (p.priv && p.on) { p.priv = 0; const m = g.priv(p); if (p.pid === this.me.pid) this.on.msg(m); else { const L = this.links.get(p.pid); if (L) this.rel(L, JSON.stringify(m)); } }
    if (g.phase === 'lobby') { g.fx = []; return; }
    const s = g.snap(); this.fxq.push(...s.fx); const me = g.P(this.me.pid); this.on.msg({ ...s, c: me ? g.cdsOf(me) : {} });
    if (++this.k % 2 === 0) { s.fx = this.fxq.slice(-160); this.fxq = []; if (!this.links.size) return; const j = JSON.stringify(s).slice(0, -1); for (const L of this.links.values()) { const p = g.P(L.pid); if (!p) continue; const f = L.fast?.open ? L.fast : L.ctl, ch = f.dataChannel; if (ch && ch.bufferedAmount > 60000) continue; try { f.send(`${j},"c":${JSON.stringify(g.cdsOf(p))}}`); } catch { } } }
  }
  rel(L, s) { try { L.ctl.send(s); } catch { } }
  close() { this.stop?.(); for (const L of this.links.values()) try { L.ctl.send('{"t":"bye","text":"방장이 방을 닫았어요."}'); } catch { } setTimeout(() => this.peer?.destroy(), 300); }
}

export class Client {
  constructor(me, on, code) { this.me = me; this.on = on; this.code = code; this.host = false; this.q = []; }
  open() { return this.dial(); }
  dial() {
    return new Promise((res, rej) => {
      let done = false; const p = this.peer = mkPeer(); const fail = t => { if (done) return; done = true; clearTimeout(tm); p.destroy(); rej(t); };
      const tm = setTimeout(() => fail('방에 연결하지 못했어요. 회사나 학교 와이파이라면 모바일 데이터로 바꿔서 시도해 보세요.'), 20000);
      p.on('error', e => fail(errText(e))); p.on('call', c => this.on.call?.(c));
      p.on('disconnected', () => { if (done && !this.closed) setTimeout(() => { if (!p.destroyed) try { p.reconnect(); } catch { } }, 2000); });
      p.on('open', () => {
        const hello = JSON.stringify({ t: 'hello', ver: VER, pid: this.me.pid, name: this.me.name, unlocks: this.me.unlocks }), c = this.ctl = p.connect(PRE + this.code, { label: 'ctl', serialization: 'raw', reliable: true });
        const recv = s => { const m = parse(s); if (!m) return; this.seen = performance.now(); if (m.t === 'bye') { this.closed = true; if (!done) return fail(m.text); this.on.bye(m.text); return this.close(); }
          if (m.t === 'hi') { if (!done) { done = true; clearTimeout(tm); res(this.code); this.watch(); } const f = this.fast = p.connect(PRE + this.code, { label: 'fast', serialization: 'raw', reliable: false }); f.on('open', () => f.send(hello)); f.on('data', recv); return; } this.on.msg(m); };
        c.on('open', () => c.send(hello)); c.on('data', recv); c.on('close', () => { this.seen = 0; });
      });
    });
  }
  watch() { // 끊기면 같은 방으로 자동 재접속
    clearInterval(this.wt); this.wt = setInterval(async () => {
      if (this.closed || this.busy) return; try { this.ctl.send('{"t":"hb"}'); } catch { }
      if (performance.now() - this.seen < 6000) return; this.busy = true; this.on.lost(true); this.tries = (this.tries || 0) + 1;
      try { this.peer.destroy(); await this.dial(); this.tries = 0; this.on.lost(false); this.on.back?.(); } catch (e) { if (this.tries > 40) { this.closed = true; this.on.bye('방장과 다시 연결하지 못했어요.'); } } this.busy = false;
    }, 1500);
  }
  send(m) { const c = m.t === 'in' && this.fast?.open ? this.fast : this.ctl; try { c.send(JSON.stringify(m)); } catch { } }
  close() { this.closed = true; clearInterval(this.wt); try { this.ctl.send('{"t":"bye"}'); } catch { } setTimeout(() => this.peer?.destroy(), 200); }
}

// 음성: 켠 사람끼리 서로 직접 연결합니다.
export class Voice {
  constructor(net) { this.net = net; this.calls = new Map(); }
  async toggle() {
    if (this.stream) { this.stream.getTracks().forEach(t => t.stop()); this.stream = null; for (const c of this.calls.values()) c.close(); this.calls.clear(); document.querySelectorAll('audio.vc').forEach(a => a.remove()); this.net.send({ t: 'voice', id: null }); return false; }
    if (!this.net.peer) throw 0; this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); this.net.send({ t: 'voice', id: this.net.peer.id }); return true;
  }
  update(ps, me) {
    this.ids = ps.filter(p => p.on && p.voice && p.i !== me).map(p => p.voice); if (!this.stream) return; const mine = this.net.peer?.id;
    for (const [id, c] of this.calls) if (!this.ids.includes(id)) { c.close(); this.calls.delete(id); }
    for (const id of this.ids) if (!this.calls.has(id) && mine < id) this.hook(this.net.peer.call(id, this.stream), id);
  }
  incoming(c) { if (!this.stream || !this.ids?.includes(c.peer)) { setTimeout(() => this.stream && this.ids?.includes(c.peer) ? (c.answer(this.stream), this.hook(c, c.peer)) : c.close(), 1500); return; } c.answer(this.stream); this.hook(c, c.peer); }
  hook(c, id) { if (!c) return; this.calls.set(id, c); const a = document.createElement('audio'); a.className = 'vc'; a.autoplay = true; document.body.append(a); c.on('stream', s => { a.srcObject = s; a.play().catch(() => { }); }); const end = () => { a.remove(); if (this.calls.get(id) === c) this.calls.delete(id); }; c.on('close', end); c.on('error', end); }
}
