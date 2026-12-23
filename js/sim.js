// 게임 규칙 전체를 계산하는 호스트용 시뮬레이션. 화면과 무관해서 Node에서도 돌아갑니다.
import { CLASSES, PATHS, CARDS, MODS, GEAR, ARTS, CONS, DIFF, ELEM, TAU, UPCD } from './data.js';
import { T, PW, PH, CX, CY, tileAt, solid, moveIn, unstick, stepPlayer, rnd, ri, pick, shuffle, clamp } from './map.js';
import { World } from './world.js';
import { Combat } from './combat.js';
import { AI } from './ai.js';

export class Game {
  constructor(o = {}) {
    Object.assign(this, { code: o.code || '', mode: 'story', diff: 'normal', asc: 0, phase: 'lobby', chapter: 0, zone: 0, zoneType: 'battle', rooms: [], cur: 0, revives: 0, shards: [], stats: { rooms: 0, bosses: 0, time: 0, wave: 0 }, votes: null, over: null });
    this.players = []; this.time = 0; this.nid = 1; this.fx = []; this.out = []; this.clearEnts(); this.sv = 1;
  }
  id() { return this.nid++; }
  dirty() { this.sv++; }
  clearEnts() { Object.assign(this, { enemies: [], bullets: [], zones: [], strikes: [], traps: [], pickups: [], summons: [], timers: [], props: [], plat: null, mg: null, pz: null, pendSpawn: 0, spawnT: 0 }); }
  room() { return this.rooms[this.cur] || { g: '.'.repeat(680), lock: false, kind: 'start', doors: {} }; }
  P(pid) { return this.players.find(p => p.pid === pid); }
  live() { return this.players.filter(p => p.on && !p.dead); }
  on() { return this.players.filter(p => p.on); }
  after(t, fn) { this.timers.push({ t, fn }); }
  f(...a) { if (this.fx.length < 140) this.fx.push(a); }
  say(text, kind = 'sys') { this.out.push({ t: 'msg', kind, text }); }
  to(p, m) { this.out.push({ ...m, _to: p.pid }); }

  // ---------- 플레이어 ----------
  join(pid, name, unlocks) {
    let p = this.P(pid);
    if (p) { p.on = true; p.name = name || p.name; p.inv = 2; p.priv = 1; this.say(`${p.name} 님이 돌아왔어요`); this.dirty(); return p; }
    if (this.players.length >= 4) return null;
    p = { pid, i: 0, name: name || '모험가', cls: 'wamh'[this.players.length], on: true, unlocks: unlocks || [], x: CX, y: CY, vx: 0, vy: 0 };
    while (this.players.some(q => q.i === p.i)) p.i++;
    this.players.push(p); this.initP(p);
    if (this.phase !== 'lobby') { p.gold = 40 + this.chapter * 60; p.late = 1; for (let i = 0; i < this.chapter * 5 + this.zone * 2; i++) this.queueCard(p, true); if (this.chapter > 0) p.pend.push(this.advPrompt(p)); }
    this.say(`${p.name} 님이 들어왔어요`); this.dirty(); return p;
  }
  leave(pid) {
    const p = this.P(pid); if (!p) return;
    if (this.phase === 'lobby') this.players = this.players.filter(q => q !== p); else { p.on = false; p.in = {}; }
    this.say(`${p.name} 님의 연결이 끊겼어요`); this.dirty(); if (this.phase === 'play') this.checkOver();
  }
  initP(p) {
    const c = CLASSES[p.cls];
    Object.assign(p, { path: null, gold: 30, deck: c.start.map(id => ({ id, lv: 0 })), mods: [], gear: { w: 'w0', a: null, t: null }, arts: [], cons: ['hp'], perm: {}, pend: [], dead: false, tally: { dmg: 0, heal: 0, kills: 0, down: 0 }, priv: 1, face: 0 });
    if (this.asc >= 9) p.deck.push({ id: 'curse', lv: 0 });
    this.calc(p); p.hp = p.mhp; this.resetCombat(p, true);
  }
  resetCombat(p, full) {
    Object.assign(p, { buffs: [], shield: 0, shT: 0, cds: {}, draw: [], hand: [], disc: [], acd: 0, dcd: 0, guard: 0, inv: 1, dash: null, kbx: 0, kby: 0, pushT: 0, fall: 0, doorT: 0, in: p.in || {}, vx: 0, vy: 0, aim: p.aim || 0, busy: 0 });
    if (full) p.mana = Math.min(5, p.mm);
    this.redeal(p);
  }
  redeal(p) { p.draw = shuffle(p.deck.map((_, i) => i)); p.hand = []; p.disc = []; for (let i = 0; i < 4; i++) this.drawTo(p, i); p.priv = 1; }
  drawTo(p, slot) { if (!p.draw.length) { p.draw = shuffle(p.disc); p.disc = []; } p.hand[slot] = p.draw.length ? p.draw.pop() : null; }
  calc(p) {
    const s = { atk: 0, basic: 0, aspd: 0, crit: .05, hp: 0, dr: 0, spd: 0, mregen: 0, mmax: 0, cdr: 0, heal: 0, gold: 0, dodgecd: 0, elem: 0, react: 0, ls: 0, bls: 0, thorns: 0, size: 0, multi: 0, pierce: 0, pIce: 0, pFire: 0, pBolt: 0, homing: 0, siphon: 0, burst: 0, roomheal: 0, rage: 0, summon: 0, buffdur: 0, nofall: 0, noslip: 0, nolava: 0, phoenix: 0 };
    const add = o => { for (const k in o) s[k] = (s[k] || 0) + o[k]; };
    for (const k of ['w', 'a', 't']) if (p.gear[k]) add(GEAR[p.gear[k]].s);
    p.arts.forEach(a => add(ARTS[a].s)); if (p.path) add(PATHS[p.path].stat); add(p.perm);
    const slots = GEAR[p.gear.w].slots; let n = 0; for (const m of p.mods) { if (m.on && ++n > slots) m.on = false; if (m.on) add(MODS[m.id].s); }
    p.s = s; const old = p.mhp; p.mhp = Math.round(CLASSES[p.cls].hp * Math.max(.3, 1 + s.hp)); p.mm = 10 + s.mmax;
    if (old && p.hp > 0) p.hp = clamp(p.hp + Math.max(0, p.mhp - old), 1, p.mhp);
    p.priv = 1;
  }
  bf(p, k) { let v = 0; for (const b of p.buffs) if (b.k === k) v = Math.max(v, b.v); return v; }
  stat(p, k) { return p.s[k] + this.bf(p, k); }
  spd(p) { return CLASSES[p.cls].spd * (1 + this.stat(p, 'spd')) * (p.guard > 0 ? .45 : 1); }
  buff(p, k, v, dur, from) { dur *= 1 + (from?.s.buffdur || 0); const b = p.buffs.find(b => b.k === k && b.v === v); if (b) b.t = Math.max(b.t, dur); else p.buffs.push({ k, v, t: dur }); }
  heal(p, n, from) {
    if (p.dead || !p.on) return; if (from) n *= 1 + from.s.heal; if (this.asc >= 5) n *= .8;
    const a = Math.min(n, p.mhp - p.hp); if (a <= 0) return; p.hp += a; if (from) from.tally.heal += a; if (a >= 1) this.f('n', p.x | 0, p.y - 12 | 0, Math.round(a), 'h');
  }
  shieldUp(p, n) { if (p.dead) return; p.shield = Math.min(Math.max(p.shield, 0) + n, p.mhp); p.shT = 8; this.f('ring', p.x | 0, p.y | 0, 16, '#9fd8ff'); }
  addGold(p, n) { p.gold += Math.max(1, Math.round(n * (1 + p.s.gold) * (this.asc >= 8 ? .8 : 1))); p.priv = 1; }

  // ---------- 명령 (참가자 → 호스트) ----------
  cmd(pid, m) {
    const p = this.P(pid); if (!p || !m || typeof m !== 'object') return;
    const aim = () => { if (Number.isFinite(m.ax) && Number.isFinite(m.ay)) { p.ax = clamp(m.ax, -200, PW + 200); p.ay = clamp(m.ay, -200, PH + 200); p.aim = Math.atan2(p.ay - p.y, p.ax - p.x); } };
    switch (m.t) {
      case 'in': p.in = { mx: clamp(+m.mx || 0, -1, 1), my: clamp(+m.my || 0, -1, 1), fire: !!m.fire }; aim(); break;
      case 'card': aim(); if (!this.freeze) this.useCard(p, m.i | 0); break;
      case 'dodge': aim(); if (!this.freeze) this.dodge(p, +m.mx || 0, +m.my || 0); break;
      case 'item': aim(); if (!this.freeze) this.useItem(p, m.i | 0); break;
      case 'use': this.interact(p); break;
      case 'pend': this.answer(p, m.i | 0, m.id); break;
      case 'vote': this.vote(p, m.i | 0); break;
      case 'buy': this.buy(p, m); break;
      case 'gift': { const q = this.players.find(q => q.i === m.to), n = Math.floor(+m.n); if (q && q !== p && n > 0 && n <= p.gold) { p.gold -= n; q.gold += n; p.priv = q.priv = 1; this.say(`${p.name} → ${q.name}: ${n}골드 송금`); this.dirty(); } break; }
      case 'mod': { const o = p.mods[m.i | 0]; if (o) { const cap = GEAR[p.gear.w].slots; if (!o.on && p.mods.filter(q => q.on).length >= cap) this.to(p, { t: 'toast', text: `무기 슬롯이 ${cap}칸이에요. 먼저 하나를 빼 주세요.` }); else { o.on = !o.on; this.calc(p); } } break; }
      case 'emote': if ((p.emT || 0) < this.time) { p.emT = this.time + .6; this.f('emote', p.i, m.i | 0); } break;
      case 'ping': aim(); this.f('ping', p.ax | 0, p.ay | 0, p.i); break;
      case 'chat': { const s = String(m.text || '').slice(0, 80).trim(); if (s && (p.chT || 0) < this.time) { p.chT = this.time + .4; this.out.push({ t: 'msg', kind: 'chat', i: p.i, name: p.name, text: s }); } break; }
      case 'class': if (this.phase === 'lobby' && CLASSES[m.c]) { p.cls = m.c; p.ready = false; this.initP(p); this.dirty(); } break;
      case 'ready': if (this.phase === 'lobby') { p.ready = !p.ready; this.dirty(); } break;
    }
  }

  // ---------- 매 프레임 ----------
  tick(dt) {
    this.time += dt;
    if (this.phase === 'vote') { if ((this.votes.t -= dt) <= 0) this.endVote(); return; }
    if (this.phase !== 'play') return;
    if (this.freeze > 0) { this.freeze -= dt; return; } this.freeze = 0;
    this.stats.time += dt;
    for (let i = 0; i < this.timers.length; i++) { const t = this.timers[i]; if ((t.t -= dt) <= 0) { this.timers.splice(i--, 1); t.fn(); if (this.phase !== 'play') return; } }
    this.tickWorld(dt); if (this.phase !== 'play' || this.freeze) return;
    for (const p of this.players) if (p.on) this.tickP(p, dt);
    this.tickEnemies(dt); this.tickSummons(dt); this.tickBullets(dt); this.tickZones(dt); this.tickPickups(dt);
    this.checkOver();
  }
  tickP(p, dt) {
    const room = this.room(), inp = p.in;
    if (p.pend[0] && !p.pend[0].t && !room.lock) p.pend[0].t = this.time + 60; // 60초 동안 고르지 않으면 첫 번째로 자동 선택
    if (p.pend[0] && p.pend[0].t < this.time) this.answer(p, 0, p.pend[0].id);
    if (p.dead) { // 유령: 벽을 통과해 돌아다닙니다
      const l = Math.max(1, Math.hypot(inp.mx || 0, inp.my || 0)); p.vx = (inp.mx || 0) / l * 95; p.vy = (inp.my || 0) / l * 95;
      p.x = clamp(p.x + p.vx * dt, 8, PW - 8); p.y = clamp(p.y + p.vy * dt, 8, PH - 8);
      if (inp.fire && (p.booT || 0) < this.time) { p.booT = this.time + 1.2; this.f('boo', p.x | 0, p.y | 0); }
      return;
    }
    p.inv = Math.max(0, p.inv - dt); p.acd -= dt; p.dcd = Math.max(0, p.dcd - dt); p.guard = Math.max(0, p.guard - dt); p.pushT -= dt;
    p.mana = Math.min(p.mm, p.mana + dt * .95 * (1 + p.s.mregen));
    for (const k in p.cds) if ((p.cds[k] -= dt) <= 0) delete p.cds[k];
    for (let i = p.buffs.length - 1; i >= 0; i--) { const b = p.buffs[i]; if (b.k === 'regen') { b.acc = (b.acc || 0) + dt; if (b.acc >= 1) { b.acc -= 1; this.heal(p, b.v); } } if ((b.t -= dt) <= 0) p.buffs.splice(i, 1); }
    if (p.shield > 0 && (p.shT -= dt) <= 0) p.shield = 0;
    unstick(room, p, 5);
    if (p.dash) {
      const d = p.dash, st = Math.min(dt, d.t); moveIn(room, p, d.vx * st, d.vy * st, 5); d.t -= dt; p.inv = Math.max(p.inv, .08);
      if (d.dmg) for (const e of [...this.enemies]) if (!d.hit.has(e.id) && Math.hypot(e.x - p.x, e.y - p.y) < d.r + e.r) { d.hit.add(e.id); this.hit(e, d.dmg, { p, elem: d.elem, kb: d.kb, ang: Math.atan2(e.y - p.y, e.x - p.x) }); }
      if (d.t <= 0) { p.dash = null; p.vx *= .3; p.vy *= .3; }
    } else {
      const slow = this.zones.some(z => z.foe && z.slow && Math.hypot(z.x - p.x, z.y - p.y) < z.r) ? .55 : 1;
      stepPlayer(room, p, inp.mx || 0, inp.my || 0, this.spd(p) * slow, dt, p.s.noslip);
      if (p.kbx || p.kby) { moveIn(room, p, p.kbx * dt, p.kby * dt, 5); const k = Math.exp(-7 * dt); p.kbx *= k; p.kby *= k; if (Math.abs(p.kbx) + Math.abs(p.kby) < 4) p.kbx = p.kby = 0; }
      const pl = this.plat; if (pl && Math.abs(p.x - pl.x) < pl.w / 2 && Math.abs(p.y - pl.y) < pl.h / 2 && tileAt(room.g, p.x, p.y + 4) === 'o') moveIn(room, p, pl.dx * dt, 0, 5);
      this.terrain(p, dt);
    }
    if (inp.fire && p.acd <= 0 && !p.guard && !p.dash) this.basic(p);
  }
  terrain(p, dt) {
    const c = tileAt(this.room().g, p.x, p.y + 4);
    if (c === '.' ) { if (!this.strikes.length || p.safeT < this.time) { p.sx = p.x; p.sy = p.y; } }
    if (c === 'l' && !p.s.nolava) { p.lavT = (p.lavT || 0) - dt; if (p.lavT <= 0) { p.lavT = .5; this.hurt(p, 7 + this.chapter * 2, null, true); this.f('burst', p.x | 0, p.y | 0, '#ff7a3c', 5); } }
    if (c === 'o') {
      const pl = this.plat; if (pl && Math.abs(p.x - pl.x) < pl.w / 2 + 3 && Math.abs(p.y + 4 - pl.y) < pl.h / 2 + 3) { p.fall = 0; return; }
      if ((p.fall += dt) > .16) { p.fall = 0; this.f('fall', p.x | 0, p.y | 0); const friend = p.pushed > this.time; p.x = p.sx ?? CX; p.y = p.sy ?? CY; p.vx = p.vy = p.kbx = p.kby = 0; p.inv = 0; if (!p.s.nofall && !(friend && this.diff !== 'hard')) this.hurt(p, 10 + this.chapter * 2, null, true); p.inv = 1; }
    } else p.fall = 0;
  }
  dodge(p, mx, my) {
    if (p.dead || p.dcd > 0 || this.phase !== 'play') return;
    const l = Math.hypot(mx, my); let a = l > .2 ? Math.atan2(my, mx) : p.aim;
    p.dcd = CLASSES[p.cls].dodgeCd * (1 - Math.min(.5, p.s.dodgecd));
    if (p.cls === 'w') { p.guard = 1.1; this.f('snd', 'guard'); }
    if (p.cls === 'a') { p.dash = { vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, t: .24, hit: new Set() }; p.inv = Math.max(p.inv, .32); this.f('snd', 'dash'); }
    if (p.cls === 'm') { this.f('burst', p.x | 0, p.y | 0, '#c79cff', 10); for (let i = 0; i < 14; i++) moveIn(this.room(), p, Math.cos(a) * 6, Math.sin(a) * 6, 5); p.inv = Math.max(p.inv, .3); this.f('burst', p.x | 0, p.y | 0, '#c79cff', 10); this.f('snd', 'blink'); }
    if (p.cls === 'h') { p.inv = Math.max(p.inv, .35); this.shieldUp(p, 16 + this.chapter * 5); for (const q of this.live()) if (q !== p && Math.hypot(q.x - p.x, q.y - p.y) < 70) this.shieldUp(q, 10 + this.chapter * 3); this.f('snd', 'shield'); }
  }
  useItem(p, i) {
    const c = p.cons[i]; if (!c || p.dead) return; p.cons.splice(i, 1); p.priv = 1;
    if (c === 'hp') this.heal(p, p.mhp * .45); if (c === 'mp') { p.mana = p.mm; p.cds = {}; this.f('ring', p.x | 0, p.y | 0, 18, '#6fb4ff'); }
    if (c === 'bomb') { const d = Math.min(150, Math.hypot(p.ax - p.x, p.ay - p.y)); this.strikes.push({ id: this.id(), x: p.x + Math.cos(p.aim) * d, y: p.y + Math.sin(p.aim) * d, r: 60, t: .6, dur: .6, dmg: 90 * (1 + this.chapter * .4), p, elem: 'fire' }); }
    this.f('snd', 'use');
  }
  hurt(p, d, src, raw) {
    if (p.dead || !p.on || this.over) return;
    if (this.mg) { if (this.mg.k === 'lava' && p.inv <= 0 && !p.dash && !p.mgOut) { p.mgOut = true; this.f('burst', p.x | 0, p.y | 0, '#ff7a3c', 12); } return; }
    if (!raw) { if (p.inv > 0 || p.dash) return; }
    d *= DIFF[this.diff].dmg * (this.asc >= 2 ? 1.12 : 1);
    if (p.guard > 0 && !raw) { d *= .2; this.f('burst', p.x | 0, p.y | 0, '#ffffff', 4); this.f('snd', 'guard'); if (src && !src.boss && src.hp > 0) this.hit(src, 14 + this.chapter * 8, { p, elem: 'smash', kb: 150, ang: Math.atan2(src.y - p.y, src.x - p.x) }); }
    d *= 1 - Math.min(.75, p.s.dr + this.bf(p, 'dr'));
    if (p.shield > 0) { const a = Math.min(p.shield, d); p.shield -= a; d -= a; }
    if (d > 0) { p.hp -= d; this.f('n', p.x | 0, p.y - 12 | 0, Math.max(1, Math.round(d)), 'p'); this.f('hurt', p.i); }
    if (!raw) p.inv = Math.max(p.inv, .4);
    const th = p.s.thorns + this.bf(p, 'thorns'); if (th && !raw) for (const e of [...this.enemies]) if (Math.hypot(e.x - p.x, e.y - p.y) < 60) this.hit(e, th, { p, elem: 'phys' });
    if (p.hp <= 0) {
      if (p.s.phoenix > 0) { p.arts.splice(p.arts.indexOf('phoenix'), 1); this.calc(p); p.hp = p.mhp * .5; p.inv = 2.5; this.f('ring', p.x | 0, p.y | 0, 40, '#ff9a4c'); this.say(`${p.name} 님의 불사조 깃털이 타올랐어요!`); return; }
      p.hp = 0; p.dead = true; p.dash = null; p.tally.down++; p.buffs = []; this.f('burst', p.x | 0, p.y | 0, '#ffffff', 18); this.f('snd', 'die'); this.say(`${p.name} 님이 쓰러졌어요! 키오스크에서 부활시킬 수 있어요.`); this.dirty();
    }
  }
  revive(p) { p.dead = false; p.hp = p.mhp * .6; this.resetCombat(p); p.inv = 2; p.x = clamp(p.x, 30, PW - 30); p.y = clamp(p.y, 30, PH - 30); this.f('ring', p.x | 0, p.y | 0, 40, '#fff3b0'); this.f('snd', 'revive'); this.dirty(); }
  checkOver() { if (this.phase === 'play' && this.on().length && !this.live().length) this.finish(false); }
  finish(win) {
    if (this.over) return; this.phase = 'over';
    const xp = Math.round(this.stats.rooms * 8 + this.stats.bosses * 45 + this.stats.wave * 8 + (win ? 120 + this.asc * 15 : 0));
    this.over = { win, xp, mode: this.mode, asc: this.asc, stats: { ...this.stats }, star: !!this.starWin, tally: this.players.map(p => ({ i: p.i, name: p.name, cls: p.cls, path: p.path, ...p.tally })) };
    this.f('snd', win ? 'win' : 'lose'); this.dirty();
  }

  // ---------- 저장 / 전송 ----------
  save() {
    const keys = ['mode', 'diff', 'asc', 'chapter', 'zone', 'zoneType', 'revives', 'shards', 'stats', 'code', 'secretZone'], o = {};
    keys.forEach(k => o[k] = this[k]);
    o.players = this.players.map(p => { const q = {}; for (const k of ['pid', 'i', 'name', 'cls', 'path', 'gold', 'deck', 'mods', 'gear', 'arts', 'cons', 'perm', 'pend', 'dead', 'hp', 'unlocks', 'tally']) q[k] = p[k]; return q; });
    return JSON.stringify(o);
  }
  static load(json) {
    const o = JSON.parse(json), g = new Game(); const { players, ...rest } = o; Object.assign(g, rest);
    g.players = players.map(q => { const p = { ...q, on: false, vx: 0, vy: 0, x: CX, y: CY }; p.pend.forEach(e => delete e.t); g.calc(p); p.hp = q.hp; g.resetCombat(p, true); return p; });
    g.phase = 'play'; g.enterZone(g.zoneType); return g;
  }
  // 가끔 바뀌는 공용 상태
  state() {
    const r = this.room();
    return { t: 'st', v: this.sv, phase: this.phase, mode: this.mode, diff: this.diff, asc: this.asc, chapter: this.chapter, zone: this.zone, ztype: this.zoneType, cur: this.cur, revives: this.revives, shards: this.shards.length, wave: this.stats.wave,
      room: { g: r.g, lock: !!r.lock, kind: r.kind }, rooms: this.rooms.map((q, i) => ({ x: q.gx, y: q.gy, k: q.seen ? q.kind : '?', d: q.done, s: q.seen, n: Object.entries(q.doors).map(([d]) => d).join('') , hid: q.kind === 'secret' && !q.open })), votes: this.votes && { opts: this.votes.opts, by: this.votes.by }, over: this.over,
      ps: this.players.map(p => ({ i: p.i, name: p.name, cls: p.cls, path: p.path, on: p.on, dead: p.dead, ready: p.ready, wait: p.pend.length > 0, voice: p.voice || null })) };
  }
  priv(p) { return { t: 'me', i: p.i, cls: p.cls, path: p.path, gold: p.gold, deck: p.deck, hand: p.hand, mods: p.mods, slots: GEAR[p.gear.w].slots, gear: p.gear, arts: p.arts, cons: p.cons, pend: p.pend[0] || null, kiosk: p.kiosk || null, mm: p.mm, spd: this.spd(p), noslip: p.s.noslip, s: p.s, mhp: p.mhp, base: CLASSES[p.cls].spd }; }
  // 자주 보내는 화면 상태. 짧은 배열로 압축합니다.
  snap() {
    const R = Math.round, s = { t: 's', n: R(this.time * 1000), p: [], e: [], b: [], z: [], u: [], m: [], r: [] };
    for (const p of this.players) if (p.on) s.p.push([p.i, R(p.x * 10) / 10, R(p.y * 10) / 10, R((p.aim || 0) * 100) / 100, Math.ceil(p.hp), p.mhp, R(p.shield || 0), (p.dead ? 1 : 0) | (p.guard > 0 ? 2 : 0) | (p.dash ? 4 : 0) | (this.bf(p, 'stealth') ? 8 : 0) | (p.inv > .5 ? 16 : 0) | (p.buffs?.length ? 32 : 0) | (p.mgOut ? 64 : 0), Math.floor(p.mana * 10), R(p.dcd * 10), R(this.spd(p)), p.kbx || p.kby || p.dash ? 1 : 0, p.mgS || 0]);
    for (const e of this.enemies) s.e.push([e.id, e.k, R(e.x), R(e.y), R(e.hp / e.mhp * 100), (e.st.ice > 0 ? 1 : 0) | (e.st.burn > 0 ? 2 : 0) | (e.st.mark > 0 ? 4 : 0) | (e.st.freeze > 0 ? 8 : 0) | (e.elite ? 16 : 0) | (e.wind ? 32 : 0) | (e.vx < 0 ? 64 : 0) | (e.st.vuln > 0 ? 128 : 0)]);
    for (const b of this.bullets) s.b.push(b.id, b.spr, R(b.x), R(b.y), R(Math.atan2(b.vy, b.vx) * 10));
    for (const z of this.zones) s.z.push([z.id, z.look, R(z.x), R(z.y), R(z.r), R(z.t * 10)]);
    for (const k of this.strikes) s.z.push([k.id, k.line ? 'line' : k.foe ? 'warn' : 'aim', R(k.x), R(k.y), R(k.r), R((1 - k.t / k.dur) * 100), k.line ? R(k.ang * 100) : 0, k.line || 0]);
    for (const t of this.traps) s.z.push([t.id, 'trap', R(t.x), R(t.y), 7, 0]);
    for (const u of this.pickups) s.u.push([u.id, u.k, R(u.x), R(u.y)]);
    for (const m of this.summons) s.m.push([m.id, m.kind, R(m.x), R(m.y)]);
    for (const q of this.props) s.r.push([q.id, q.k, R(q.x), R(q.y), q.st || 0, q.lb || '']);
    if (this.plat) s.pl = [R(this.plat.x), R(this.plat.y), this.plat.w, this.plat.h];
    if (this.mg) s.mg = [this.mg.k, Math.max(0, Math.ceil(this.mg.t)), this.mg.wait > 0 ? 1 : 0];
    if (this.hint) s.h = this.hint;
    const boss = this.enemies.find(e => e.boss); if (boss) s.bo = [boss.k, R(boss.hp / boss.mhp * 1000)];
    s.fx = this.fx; this.fx = []; return s;
  }
  cdsOf(p) { const o = {}; for (const k in p.cds) o[k] = Math.round(p.cds[k] * 10) / 10; return o; }
}
for (const M of [World, Combat, AI]) for (const k of Object.getOwnPropertyNames(M.prototype)) if (k !== 'constructor') Game.prototype[k] = M.prototype[k];
