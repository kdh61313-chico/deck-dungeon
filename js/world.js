// 방 진행, 문 고르기, 키오스크, 대장간, 도박장, 이벤트, 퍼즐, 미니게임
import { CLASSES, PATHS, CARDS, MODS, GEAR, ARTS, CONS, ENEMIES, CHAPTERS, ROOMS, STEPS, LONG, TWIST, GOALS, CURSES, MUTS, EVENTS, PRICE, DIFF, SETS, setOf, canFuse, kioskPrice } from './data.js';
import { T, W, H, PW, PH, CX, CY, TOWN, tileAt, doorSpot, buildRoom, rnd, ri, pick, shuffle, clamp } from './map.js';
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const GATE = { n: [CX, 12], w: [12, CY], e: [PW - 12, CY], s: [CX, PH - 12] };
const CALM = ['shop', 'forge', 'event', 'casino', 'rest', 'puzzle', 'mini'], WAR = ['card', 'gold', 'mod', 'elite', 'curse', 'awak'];

export class World {
  start(mode, diff, asc, o = {}) {
    this.steps = o.long ? LONG : STEPS; this.goals = []; this.tw = ''; Object.assign(this, { mode, diff, asc: asc | 0, phase: 'play', chapter: 0, zone: 0, path: [], trail: [], curses: [], mut: (o.mut || []).filter(k => MUTS[k]), day: o.day || '', gem: 0, ug: 0, revives: 0, shards: [], over: null, won: false, endT: 0, stats: { rooms: 0, bosses: 0, time: 0, wave: 0 }, secretStep: 2 + ri(this.steps - 3), seenEv: [] }); this.bio = [o.bi0 ?? pick([0, 5]), 1, 2, 3]; this.pickBoss();
    if (this.mu('curse')) { this.addCurse(); this.addCurse(); }
    for (const p of this.players) {
      p.ready = false; this.initP(p); p.gold = 40; p.cnt = {};
      if (this.mu('gift')) this.gainArt(p); if (this.mu('fuse')) { const c = shuffle(this.poolCards(p)).slice(0, 2); p.deck.push({ id: c.join('+'), lv: 0 }); this.redeal(p); }
    }
    this.nem = this.fixNem(o.nem); if (mode !== 'endless') this.newBing(); else this.bing = null;
    for (const p of this.players) this.queueAw(p, '첫 각성'); if (mode !== 'endless') this.newTwist();
    if (mode === 'endless') { for (const p of this.players) { p.gold = 80; this.queueCard(p); this.queueCard(p); } this.goRoom('arena', { stay: 1 }); } else this.goRoom('start', { stay: 1 });
  }
  pickBoss() { this.boss = pick(CHAPTERS[this.bi].bosses); }
  cu(k) { return this.curses.includes(k); }
  mu(k) { return this.tw === k || this.mut.includes(k); }
  newTwist() { this.nemSeen = 0; this.nemUp = 0; this.nemIn = 0; this.nemAt = 2 + ri(this.steps - 4); this.tw = pick(TWIST.filter(k => k !== this.tw && !this.mut.includes(k) && (k !== 'glassy' || this.on().length > 1))); for (const p of this.players) p.priv = 1; }
  inc(p, k, n = 1) { p.cnt ||= {}; p.cnt[k] = (p.cnt[k] || 0) + n; this.bingo(k, n, p); }
  addCurse() { const k = pick(Object.keys(CURSES).filter(k => !this.cu(k))); if (!k) return; this.curses.push(k); this.say(`저주에 걸렸어요: ${CURSES[k].name} (${CURSES[k].desc}). 대신 돈과 룬석이 25% 늘어나요!`); this.dirty(); return k; }
  addGem(n) { this.gem += n * (this.mode !== 'endless' && this.steps < LONG ? 1.6 : 1) * (1 + .25 * this.curses.length) * (1 + .25 * this.chapter); this.dirty(); }
  priceMul(p) { return (this.asc >= 3 ? 1.2 : 1) * (this.cu('tax') ? 1.3 : 1) * (this.mu('sale') ? .5 : 1) * (1 - Math.min(.5, p.s.deal)) * (p.pet === 'bot' ? .95 : 1); }
  revMul(p) { return this.priceMul(p) * (this.on().some(q => q.pet === 'boo') ? .85 : 1); }
  // ---------- 마을 (대기실) ----------
  toLobby() { this.phase = 'lobby'; this.over = null; this.curses = []; this.mut = []; this.tw = ''; this.goal = null; this.mode = 'story'; this.players = this.players.filter(p => p.on); for (const p of this.players) { p.ready = false; this.initP(p); } this.enterTown(); }
  enterTown() {
    this.clearEnts(); this.chapter = 4; this.rooms = [{ g: buildRoom([], 'town', 'i'), kind: 'town', done: true, lock: true, doors: {}, exits: [] }]; this.cur = 0; this.hint = '';
    for (const [k, x, y, lb] of TOWN) this.prop(k, x, y, { lb });
    this.players.forEach(p => this.placeTown(p)); this.dirty();
  }
  placeTown(p) { Object.assign(p, { x: CX + (p.i - 1.5) * 22, y: CY + 34, vx: 0, vy: 0, dash: null, fly: null, held: null, carry: null, kbx: 0, kby: 0, inv: 0 }); }
  prop(k, x, y, o = {}) { const q = { id: this.id(), k, x, y, ...o }; this.props.push(q); return q; }
  // ---------- 방 ----------
  // o.stay: 단계를 올리지 않음(시작, 이어하기), o.exits: 숨겨진 방에서 원래 문을 이어받음
  goRoom(type, o = {}) {
    if (!o.stay) { if (type === 'deep' || type === 'void' || type === 'side') { (this.trail ||= []).push({ boss: this.boss, path: this.path }); this.chapter++; this.bio ||= [0, 1, 2, 3]; if (type === 'side') this.bio[1] = 6; this.newTwist(); this.zone = 0; this.path = []; this.secretStep = 2 + ri(this.steps - 3); this.pickBoss(); } else if (type !== 'secret') this.zone++; }
    if (type === 'deep' || type === 'side') type = 'start'; if (type === 'void') type = 'boss';
    this.rtype = type; this.phase = 'play'; for (const p of this.on()) { p.priv = 1; if (type === 'start' && !p.dead) this.heal(p, p.mhp * .35); }
    if (type === 'shop' || type === 'start' || type === 'camp' || type === 'arena') for (const p of this.players) this.rollKiosk(p);
    if (!o.quiet) this.autosave = this.save();
    const kind = ROOMS[type]?.fight ? 'fight' : { event: 'event', mini: 'mini', puzzle: 'puzzle', boss: 'boss', secret: 'secret', arena: 'arena' }[type] || 'start', hz = CHAPTERS[this.bi].hz;
    const exits = o.exits || (type === 'arena' ? [] : this.makeExits(type)), crack = kind === 'fight' && this.zone === this.secretStep && !this.shards.includes(this.chapter) && this.mode !== 'endless';
    this.room1 = { type, kind, exits, goal: kind === 'fight' ? o.goal || this.goalFor(type) : '', done: kind !== 'fight' && kind !== 'boss' && kind !== 'mini' && kind !== 'puzzle', g: buildRoom(exits.map(e => e[0]), type === 'arena' ? 'fight' : kind, hz, crack && 's'), crack: crack ? 's' : null, doors: {} };
    this.rooms = [this.room1]; this.cur = 0; if (type !== 'secret' && type !== 'arena') this.path.push(type); this.enterRoom(this.room1);
    if (type !== 'arena') this.f('zone', this.bi, type === 'start' ? '모험의 시작' : ROOMS[type].name, type, this.goal?.k || (kind === 'fight' ? 'kill' : ''));
  }
  // 다음에 고를 문 3개. 쉬는 방 다음에는 전투만, 전투 다음에는 둘을 섞습니다
  makeExits(type) {
    const z = this.zone; if (type === 'boss') return this.chapter < 2 ? [['w', 'home'], ['n', 'deep'], ...(this.chapter ? [] : [['e', 'side']])] : this.chapter === 2 && this.shards.length >= 3 ? [['w', 'home'], ['n', 'void']] : [];
    if (z === this.steps) return [['n', 'camp']]; if (z > this.steps) return [['n', 'boss']];
    const calmNow = CALM.includes(type) || type === 'start', used = this.path.slice(-4), war = shuffle(WAR.filter(k => (k !== type || Math.random() < .3) && (k !== 'elite' || z > 1) && (k !== 'curse' || (z > 2 && this.curses.length < 6)))), calm = shuffle(CALM.filter(k => !used.includes(k)));
    let o = calmNow ? war.slice(0, 3) : [war[0], calm[0], Math.random() < .5 ? calm[1] : war[1]]; if (!calmNow && z % 4 === 0 && z < this.steps - 1 && !o.includes('shop')) o[1] = 'shop'; if (this.asc >= 4 && z > 1 && !o.includes('elite')) o[0] = 'elite';
    o = shuffle([...new Set(o.filter(Boolean))]); if (z % 3 === 2 && !o.includes('awak') && type !== 'awak') o[ri(o.length)] = 'awak'; const seen = [], goal = k => { if (!ROOMS[k].fight) return ''; let g = this.goalFor(k); for (let i = 0; i < 8 && seen.includes(g) && g !== 'kill'; i++) g = this.goalFor(k); seen.push(g); return g; }; return ['w', 'n', 'e'].map((d, i) => o[i] && [d, o[i], goal(o[i])]).filter(Boolean);
  }
  openGates(r) {
    r.lock = false; for (const [d, type, goal] of r.exits) this.prop('gate', ...GATE[d], { d, type, goal, lb: type === 'side' ? CHAPTERS[6].name : type === 'deep' ? CHAPTERS[this.chapter + 1].name : ROOMS[type].name });
    if (r.exits.length && this.players.some(p => p.on && p.dead) && !this.props.some(q => q.k === 'kiosk')) { this.prop('kiosk', CX, CY - 24, { st: 1, lb: '긴급 출동 키오스크' }); this.f('burst', CX, CY - 24, '#38d0b0', 20); this.f('snd', 'buy'); }
    this.goT = 0; this.dirty();
  }
  enterRoom(r) {
    this.clearEnts(); r.lock = !r.done; this.hint = ''; this.freeze = .25; const [sx, sy] = r.kind === 'arena' ? [CX, CY + 40] : [CX, PH - 34];
    this.players.forEach((p, k) => { p.x = sx + (k - 1.5) * 15; p.y = sy; Object.assign(p, { vx: 0, vy: 0, dash: null, fly: null, held: null, carry: null, kbx: 0, kby: 0, sx, sy, inv: 1, fall: 0, mgOut: false, mgS: 0 }); });
    const t = r.type, prop = (...a) => this.prop(...a), K = (x = CX, y = CY - 30) => prop('kiosk', x, y, { lb: '키오스크' });
    if (t === 'start' || t === 'shop' || t === 'arena') K(); if (t === 'camp') { K(CX - 70); prop('fire', CX + 70, CY - 20, { lb: '모닥불' }); }
    if (t === 'shop') { prop('clerk', CX + 44, CY - 26, { lb: '점원' }); prop('crate2', CX - 46, CY - 30); }
    if (t === 'arena') prop('portal', CX + 90, CY, { lb: '다음 웨이브' }); if (t === 'forge') prop('anvil', CX, CY - 16, { lb: '대장간' }); if (t === 'rest') prop('fire', CX, CY - 10, { lb: '모닥불' });
    if (t === 'casino') { prop('slot', CX - 100, CY - 26, { lb: '슬롯머신 25G' }); prop('dice', CX, CY + 6, { lb: '주사위 내기 30G' }); prop('race', CX + 104, CY + 44, { lb: '슬라임 경주 25G' }); for (let i = 0; i < 3; i++) prop('racer', CX + 60, 62 + i * 22, { st: i }); }
    if (t === 'event') { const pool = Object.keys(EVENTS).filter(k => (!EVENTS[k].lock || this.on().some(p => p.unlocks.includes('event:' + k))) && !this.seenEv.includes(k)); r.ev = pick(pool.length ? pool : Object.keys(EVENTS).filter(k => !EVENTS[k].lock)); this.seenEv.push(r.ev); prop('altar', CX, CY - 24, { lb: EVENTS[r.ev].name }); }
    if (t === 'mini') { r.lock = false; prop('flag', CX, CY - 24, { lb: '미니게임 시작' }); } if (t === 'puzzle') this.setupPuzzle(r); if (t === 'secret') { prop('shard', CX, CY - 10, { lb: '별의 조각' }); }
    if (r.kind === 'fight') this.placeObjs(); if (r.kind === 'fight' || r.kind === 'boss') this.beginFight(r); else if (r.done && t !== 'arena') this.openGates(r);
    if (this.chapter === 2 && r.g.includes('o') && r.kind !== 'boss') { // 움직이는 발판
      const i = r.g.indexOf('o'), y = Math.floor(i / W); let a = i % W, b = a; while (r.g[y * W + b + 1] === 'o') b++;
      this.plat = { x: (a + 1) * T, y: y * T + 8, w: 34, h: 26, a: a * T + 6, b: Math.max(a * T + 40, b * T + 10), dx: 26 }; this.pickups.push({ id: this.id(), k: 'bag', x: (a + b + 1) / 2 * T, y: y * T + 8, still: 1 });
    }
    this.dirty();
  }
  beginFight(r) {
    r.lock = true; r.active = true; this.wv = 0; this.hzT = 4; this.spawnT = .7; for (const p of this.live()) if (p.s.ward) this.shieldUp(p, p.s.ward);
    if (r.kind === 'boss') { this.waves = 1; this.f('boss', this.boss); } else this.waves = r.kind === 'arena' ? 2 : (r.type === 'elite' ? 1 : 2) + (this.chapter > 0 ? 1 : 0) + (this.steps > STEPS ? 1 : 0);
    if (r.kind === 'arena') { this.objs = []; this.placeObjs(); } this.startGoal(r); this.tryNem(r); if (!this.goal) this.pickChal(r); if (r.type === 'curse' && !r.cursed) { r.cursed = 1; this.addCurse(); }
  }
  spot(min = 95) {
    const g = this.room().g; let best = null;
    for (let i = 0; i < 60; i++) { const x = rnd(PW - 40, 40), y = rnd(PH - 40, 40), c = tileAt(g, x, y); if (c !== '.' && c !== 'i') continue; if (tileAt(g, x - 8, y - 8) === '#' || tileAt(g, x + 8, y + 8) === '#' || tileAt(g, x + 8, y - 8) === '#' || tileAt(g, x - 8, y + 8) === '#') continue; best = [x, y]; if (this.live().every(p => Math.hypot(p.x - x, p.y - y) > min)) break; }
    return best || [CX, CY];
  }
  dep() { return Math.min(3, this.zone / this.steps * 3); }
  spawnWave(r) {
    const n = Math.max(1, this.on().length), ch = CHAPTERS[this.bi], w = this.stats.wave;
    if (r.kind === 'boss' || (r.kind === 'arena' && w % 5 === 0 && this.wv === 0)) { this.spawn(r.kind === 'boss' ? this.boss : pick(ch.bosses), CX, CY - 50, .1); return; }
    let pts = (6 + this.dep() * 1.4 + this.chapter * 1.6 + (r.kind === 'arena' ? Math.min(8, w * .5) : 0)) * (.62 + .38 * n) * (this.cu('swarm') ? 1.3 : 1) * (this.mu('giant') ? .7 : 1);
    if (this.wv === 0 && (r.type === 'elite' || this.mu('elites'))) { const k = pick(ch.foes.filter(k => ENEMIES[k].cost >= 2)), [x, y] = this.spot(110); this.spawn(k, x, y, .8, true); pts *= .6; }
    if (r.type !== 'elite' && r.kind === 'fight' && this.wv === 1 && this.zone > 2 && Math.random() < .12) { const k = pick(ch.foes.filter(k => ENEMIES[k].cost >= 2)), [x, y] = this.spot(110); this.spawn(k, x, y, 1, 'raid'); pts *= .65; this.say(`${ENEMIES[k].name} 엘리트가 난입했어요!`); this.f('snd', 'roar'); }
    if (r.type === 'gold' && this.wv === 1) { const [x, y] = this.spot(80); this.spawn('mimic', x, y, .8); }
    const kinds = shuffle([...ch.foes]).slice(0, 3), cheap = ch.foes.filter(k => ENEMIES[k].cost <= 2); let cap = 26;
    while (pts > 0 && cap--) { const k = pick(kinds.filter(k => ENEMIES[k].cost <= pts + 1).concat(pts < 2 ? [pick(cheap)] : [])) || pick(cheap) || ch.foes[0]; pts -= ENEMIES[k].cost; const [x, y] = this.spot(); this.spawn(k, x, y, .8 + rnd(.5)); }
  }
  spawn(k, x, y, delay = 0, elite) {
    const nem = elite === 'nem', d = ENEMIES[k], n = Math.max(1, this.on().length), w = this.stats.wave, G = this.mu('giant') && !d.boss;
    let hp = d.hp * DIFF[this.diff].hp * (this.asc >= 1 ? 1.12 : 1) * (1 + this.dep() * .1) * (1 + w * .06 + w ** 2 * .006) * (this.cu('tough') ? 1.2 : 1) * (G ? 1.7 : 1);
    hp *= (d.boss ? this.mode === 'endless' ? [.92, 1.25, 1.45, 1.35] : [1.15, 1.8, 2.3, 2.3] : this.mode === 'endless' ? [1, 1.45, 1.95, 1.9] : [1.05, 1.6, 2.2, 2.2])[this.chapter] ?? 1; hp *= d.boss ? (n < 2 ? .66 : .45 + .55 * n) * (this.asc >= 6 ? 1.2 : 1) : n < 2 ? .88 : .75 + .25 * n; const af = nem ? [...this.nem.af] : elite && elite !== 'weak' ? this.affixes() : null, duel = elite && this.room().duel; if (duel && af.length < 2) af.push(pick(['swift', 'storm', 'vamp', 'blaze'].filter(k => k !== af[0]))); const cap = elite === 'cap', weak = elite === 'weak'; if (weak) { elite = false; hp *= .6; } if (elite) hp *= nem ? 95 / d.hp * (4.4 + this.nem.lv * .35) : elite === 'raid' ? 2.6 : cap ? 4.6 : 4; elite = !!elite; if (af?.includes('split')) hp *= .8;
    const mk = () => { this.enemies.push({ id: this.id(), k, x, y, vx: 0, vy: 0, kx: 0, ky: 0, hp, mhp: hp, r: d.r + (elite ? 3 : 0) + (G ? 2 : 0), dmg: d.dmg * (elite ? 1.25 : 1) * (1 + w * .035), boss: d.boss, elite, cap, nem, ...(af ? { af, duel } : {}), cd: rnd(1.8, .8), st: {}, t: 0, s: 0 }); this.f('burst', x | 0, y | 0, '#ffffff', 8); };
    if (delay) { this.pendSpawn = (this.pendSpawn || 0) + 1; this.f('spawn', x | 0, y | 0, Math.round(delay * 100)); this.after(delay, () => { this.pendSpawn = Math.max(0, this.pendSpawn - 1); mk(); }); } else mk();
  }
  tickWorld(dt) {
    const r = this.room(); if (this.endT > 0 && (this.endT -= dt) <= 0) return this.finish(true);
    this.tickBing(dt); if (r.active) { this.tickNem(dt, r);
      if (this.goal) this.tickGoal(dt, r); else if (this.spawnT > 0) { if ((this.spawnT -= dt) <= 0) { this.spawnWave(r); this.wv++; } }
      else if (!this.enemies.length && !this.pendSpawn) { if (this.wv < this.waves) this.spawnT = .8; else this.clearRoom(r); }
      if (this.enemies.length && (this.hzT -= dt) <= 0) { // 챕터별 지형 위험
        this.hzT = rnd(5, 3); const p = pick(this.live()); if (p && this.bi === 6) this.beam(0, p.y + rnd(30, -30), 0, PW, 10, 1.3, 11 + this.chapter * 3); else if (p && this.chapter < 2) this.strikes.push({ id: this.id(), x: p.x + rnd(40, -40), y: p.y + rnd(40, -40), r: this.chapter ? 28 : 20, t: 1.1, dur: 1.1, dmg: 9 + this.chapter * 4, foe: 1, elem: ['ice', 'fire', 'holy', 'arc', 'ice', 'wind'][this.bi], pool: this.bi === 5 });
      }
    }
    const pl = this.plat; if (pl) { pl.x += pl.dx * dt; if (pl.x > pl.b) pl.dx = -26; if (pl.x < pl.a) pl.dx = 26; }
    if (this.pz) this.tickPuzzle(dt); if (this.mg) this.tickMini(dt); if (this.dg || this.rc) this.tickCasino(dt); this.tickGates(dt, r);
  }
  // 살아 있는 모두가 한 문 앞에 모이면 이동. 절반을 넘으면 4초를 세고 이동합니다
  tickGates(dt, r) {
    const gs = this.props.filter(q => q.k === 'gate'); if (!gs.length || r.lock || this.mg || this.rc?.run) return;
    const ps = this.live(); let best = null; for (const q of gs) { const [x, y] = doorSpot(q.d); q.st = ps.filter(p => Math.hypot(p.x - x, p.y - y) < 40).length; if (q.st && (!best || q.st > best.st)) best = q; }
    const H0 = this.hint, own = this.hint?.startsWith('🚪'); if (!best) { this.goT = 0; if (own) this.hint = ''; return; }
    if (this.waiting()) { if (!H0 || own) this.hint = '🚪 친구가 보상을 고르고 있어요'; this.goT = 0; return; }
    const all = best.st === ps.length, most = best.st * 2 > ps.length, left = 4 - this.goT; this.goT = all || most ? (this.goT || 0) + dt : 0;
    if (!H0 || own) this.hint = all ? '' : most ? `🚪 ${ROOMS[best.type].name}(으)로 ${Math.ceil(left)}초 뒤 이동해요` : `🚪 같은 문 앞에 모이세요 (${best.st}/${ps.length})`;
    if ((all && this.goT > .4) || this.goT > 4) { this.goT = 0; this.leaveBy(best.type, r, best.goal); }
  }
  leaveBy(type, r, goal) { if (type === 'home') { this.home = 1; return this.finish(!!this.won); } this.goRoom(type, type === 'secret' ? { exits: r.exits } : { goal }); }
  waiting() { return this.on().some(p => p.pend.length); }
  clearRoom(r) {
    this.endCh(); this.goal = null; this.uc = null; r.active = false; r.lock = false; r.done = true; this.stats.rooms++; this.bullets = []; this.strikes = this.strikes.filter(s => !s.foe); this.zones = this.zones.filter(z => !z.foe); this.pickups.forEach(u => { if (!u.still) u.pull = 1; });
    const boss = r.kind === 'boss' || (r.kind === 'arena' && this.stats.wave % 5 === 0), t = r.type, g = boss ? 70 + this.chapter * 25 : (t === 'gold' ? 34 : 13) + this.chapter * 5; this.addGem(boss ? 10 : t === 'elite' ? 3 : t === 'curse' ? 4 : 1.5);
    for (const p of this.on()) {
      this.addGold(p, g + p.s.roomgold); if (p.s.roomheal) this.heal(p, p.s.roomheal); this.heal(p, p.mhp * .05); this.inc(p, 'rooms'); if (t === 'elite') this.inc(p, 'elite'); if (t === 'curse') this.inc(p, 'curse'); if (boss) { this.inc(p, 'boss'); this.inc(p, 'b_' + this.boss); }
      if (t === 'mod') this.queueMod(p); if (t === 'awak') this.queueAw(p); else if (!boss) this.queueCard(p, { up: t === 'curse' || t === 'card' }); if (t === 'card') this.queueCard(p); if (t === 'elite' || t === 'curse' || boss) this.queueArt(p);
    }
    this.f('clear', boss ? 1 : 0);
    if (r.kind === 'arena') { this.prop('portal', CX + 90, CY, { lb: '다음 웨이브' }); const w = this.stats.wave; if (w % 5 === 0) this.bossReward(); if (w % 2 === 0) this.on().forEach(p => this.rollKiosk(p)); if (w % 5 === 0) { this.chapter = (this.chapter + 1) % 4; this.bio = [pick([0, 5]), pick([1, 6]), 2, 3]; r.g = buildRoom([], 'fight', CHAPTERS[this.bi].hz); for (const p of this.players) { p.x = CX + (p.i - 1.5) * 14; p.y = CY + 30; } } }
    else if (boss) { this.bossReward(); if (this.chapter >= 2) this.won = true; if (this.chapter === 3) this.star = true; if (r.exits.length) this.openGates(r); else { this.endT = 3; r.lock = true; } }
    else this.openGates(r);
    this.dirty();
  }
  bossReward() {
    this.stats.bosses++; if (this.bi > 4) this.on().forEach(p => this.inc(p, 'alt'));
    for (const p of this.on()) { this.queueAw(p, '보스의 힘: 각성'); if (!p.path) p.pend.unshift(this.advPrompt(p)); else if (!p.deck.some(c => c.id === PATHS[p.path].ult)) { p.deck.push({ id: PATHS[p.path].ult, lv: 0 }); this.redeal(p); this.to(p, { t: 'toast', text: `궁극 카드 획득: ${CARDS[PATHS[p.path].ult].name}` }); } p.priv = 1; }
  }
  // ---------- 선택 창 ----------
  has(p, k, id, o) { return !o.lock || p.unlocks.includes(k + ':' + id); }
  advPrompt(p) { return { id: this.id(), kind: 'adv', title: '전직할 갈래를 고르세요', opts: CLASSES[p.cls].paths.filter(k => this.has(p, 'path', k, PATHS[k])).map(k => ({ path: k })) }; }
  poolCards(p) { const own = Object.values(CARDS).filter(c => !c.ult && !c.curse && ((c.own === p.cls && this.has(p, 'card', c.id, c)) || c.own === p.path)).map(c => c.id); return p.path ? own.concat(PATHS[p.path].cards) : own; }
  queueCard(p, o = {}) {
    const pool = shuffle(this.poolCards(p)), opts = []; for (const id of pool) { if (opts.length >= 3) break; if (!opts.some(o => o.c === id)) opts.push({ c: id, lv: Math.random() < this.chapter * .16 + (o.up ? .35 : 0) + this.curses.length * .05 ? 1 : 0 }); }
    if (!o.late && Math.random() < .28) opts[2] = { m: this.rollMod(p) }; p.pend.push({ id: this.id(), kind: 'card', title: o.late ? '합류 보상' : '카드 보상', opts, skip: '받지 않고 10골드' }); p.priv = 1;
  }
  rollMod(p, not = []) { return pick(Object.keys(MODS).filter(k => this.has(p, 'mod', k, MODS[k]) && !not.includes(k))); }
  queueMod(p) { const m = []; for (let i = 0; i < 3; i++) m.push(this.rollMod(p, m)); p.pend.push({ id: this.id(), kind: 'card', title: '무기 개조', opts: m.map(m => ({ m })), skip: '받지 않고 10골드' }); p.priv = 1; }
  artPool(p) { const a = Object.keys(ARTS).filter(a => !p.arts.includes(a) && this.has(p, 'art', a, ARTS[a])), hot = a.filter(k => { const s = setOf(k); return s && SETS[s].arts.some(q => p.arts.includes(q)); }); return shuffle(a.concat(hot, hot)).filter((v, i, l) => l.indexOf(v) === i); } // 모으던 세트가 조금 더 잘 나옴
  queueArt(p) { const pool = this.artPool(p).slice(0, 3); if (pool.length) p.pend.push({ id: this.id(), kind: 'art', title: '아티팩트 보상', opts: pool.map(a => ({ a })) }); p.priv = 1; }
  addArt(p, a) { p.arts.push(a); this.calc(p); const s = setOf(a), n = s && SETS[s].arts.filter(q => p.arts.includes(q)).length; if (n >= 2) { this.say(`${p.name} 님의 ${SETS[s].name} 세트 (${n}/3): ${SETS[s][n === 3 ? 'three' : 'two'][0]}`); this.f('ring', p.x | 0, p.y | 0, 40, SETS[s].col); if (n === 3) this.inc(p, 'set'); } }
  gainArt(p) { const a = this.artPool(p)[0]; if (a) { this.addArt(p, a); this.to(p, { t: 'toast', text: `아티팩트 획득: ${ARTS[a].name} (${ARTS[a].desc})` }); } }
  upRandom(p) { const c = pick(p.deck.filter(c => c.lv < 2 && c.id !== 'curse')); if (c) { c.lv++; p.priv = 1; this.to(p, { t: 'toast', text: `${CARDS[c.id].name} +${c.lv} 강화!` }); } }
  fuse(p, i, j) { const a = p.deck[i], b = p.deck[j]; if (!a || !b || i === j || !canFuse(a.id, b.id) || p.deck.length <= 4) return false; const id = a.id + '+' + b.id; p.deck = p.deck.filter(c => c !== a && c !== b); p.deck.push({ id, lv: Math.max(a.lv, b.lv) }); this.redeal(p); this.inc(p, 'fuse'); this.say(`${p.name} 님이 융합 카드를 만들었어요: ${CARDS[id].name}!`); this.f('ring', p.x | 0, p.y | 0, 60, '#ff9a4a'); this.f('snd', 'win'); return true; }
  answer(p, i, id) {
    const q = p.pend[0]; if (!q || q.id !== id) return;
    if (i < 0 ? !q.skip : !q.opts[i]) return; p.pend.shift(); p.priv = 1; const o = q.opts[i];
    if (i < 0) this.addGold(p, 10);
    else if (o.c) { p.deck.push({ id: o.c, lv: o.lv || 0 }); this.redeal(p); }
    else if (o.m) { p.mods.push({ id: o.m, on: p.mods.filter(m => m.on).length < GEAR[p.gear.w].slots }); this.calc(p); }
    else if (o.a) this.addArt(p, o.a);
    else if (o.w) this.addAw(p, o.w);
    else if (o.path) { p.path = o.path; p.deck.push({ id: PATHS[o.path].cards[0], lv: 0 }); this.calc(p); this.redeal(p); this.say(`${p.name} 님이 ${PATHS[o.path].name}(으)로 전직했어요!`); this.f('ring', p.x | 0, p.y | 0, 50, '#ffe95c'); this.f('snd', 'win'); }
    else if (o.op) this.eventOp(p, o.op, q);
    this.dirty();
  }
  eventOp(p, op) {
    const toast = text => this.to(p, { t: 'toast', text }), r = this.room(), perm = (q, k, v) => { q.perm[k] = (q.perm[k] || 0) + v; this.calc(q); };
    if (op === 'blood') { p.hp = Math.max(1, p.hp - p.mhp * .3); this.gainArt(p); } if (op === 'curse') { this.addGold(p, 90); p.deck.push({ id: 'curse', lv: 0 }); this.redeal(p); } if (op === 'g15') this.addGold(p, 15); if (op === 'g12') this.addGold(p, 12); if (op === 'g25') this.addGold(p, 25);
    if (op === 'heal') this.heal(p, p.mhp * .5); if (op === 'heal40') this.heal(p, p.mhp * .4); if (op === 'up') this.upRandom(p);
    if (op === 'bet') { if (p.gold < 30) toast('돈이 모자라요.'); else if (Math.random() < .5 + p.s.luck) { p.gold += 60; toast('앞면! 90골드를 땄어요.'); this.inc(p, 'bet'); } else { p.gold -= 30; toast('뒷면… 30골드를 잃었어요.'); } }
    if (op === 'thp') perm(p, 'hp', .1); if (op === 'tatk') perm(p, 'atk', .06);
    if (op === 'rm') { const st = CLASSES[p.cls].start, k = p.deck.findIndex(c => c.id === 'curse'), j = k >= 0 ? k : p.deck.findIndex(c => st.includes(c.id)); if (j >= 0 && p.deck.length > 4) { toast(`${CARDS[p.deck[j].id].name} 카드를 맡겼어요.`); p.deck.splice(j, 1); this.redeal(p); } else toast('맡길 카드가 없어요.'); }
    if (op === 'up2') { if (p.gold < 40) toast('돈이 모자라요.'); else { p.gold -= 40; this.upRandom(p); this.upRandom(p); } }
    if (op === 'greedy') { perm(p, 'hp', .16); for (const q of this.live()) if (q !== p) q.hp = Math.max(1, q.hp - q.mhp * .2); if (this.live().length > 1) { this.say(`${p.name} 님이 물약을 혼자 다 마셨어요!`); this.inc(p, 'betray'); } } if (op === 'share') { for (const q of this.live()) perm(q, 'hp', .04); this.say(`${p.name} 님이 물약을 나눠 줬어요.`); }
    if (op === 'terms') { this.addCurse(); this.addGold(p, 80); } if (op === 'angry' && !r.active) { r.done = false; r.type = 'elite'; this.props = this.props.filter(q => q.k !== 'gate' && q.k !== 'altar'); this.say('점원: "고객님, 상담실로 모시겠습니다."'); this.beginFight(r); }
    if (op === 'wire') { if (Math.random() < .5 + p.s.luck * .5) { toast('딸깍! 상자가 열렸어요.'); this.gainArt(p); } else { p.hp = Math.max(1, p.hp - p.mhp * .35); this.f('nova', CX, CY - 24, 60, 'fire'); this.f('snd', 'boom'); toast('펑! 다른 선이었어요.'); } }
    if (op === 'ug40') { this.ug = Math.min(100, this.ug + 40); this.say(`${p.name} 님 덕분에 합동 필살기 게이지가 찼어요`); } if (op === 'fullug') { if (p.gold < 40) toast('돈이 모자라요.'); else { p.gold -= 40; this.ug = 100; this.say(`${p.name} 님이 합동 필살기 게이지를 가득 채웠어요!`); } }
    if (op === 'capsule') { if (p.gold < 20) toast('돈이 모자라요.'); else { p.gold -= 20; const q = Math.random() - p.s.luck * .3; if (q < .25) this.gainArt(p); else if (q < .5) { p.gold += 70; toast('금색 캡슐! 70골드를 얻었어요.'); } else if (q < .8) this.upRandom(p); else toast('꽝! 할아버지가 눈을 피해요.'); } }
    if (op === 'swap') { const L = p.deck.filter(c => c.id !== 'curse' && !CARDS[c.id].ult && !CARDS[c.id].from), a = pick(L), b = a && pick(this.poolCards(p).filter(k => k !== a.id)); if (b) { toast(`${CARDS[a.id].name} → ${CARDS[b].name} +${Math.min(2, a.lv + 1)}`); a.lv = Math.min(2, a.lv + 1); a.id = b; this.redeal(p); } }
    if (op === 'duel' && !r.active) { r.done = false; r.type = 'elite'; r.duel = 1; this.props = this.props.filter(q => q.k !== 'gate' && q.k !== 'altar'); this.say('결투 상대가 나타났어요!'); this.beginFight(r); }
    if (op === 'blend') { const c = shuffle(p.deck.map((c, i) => i).filter(i => CARDS[p.deck[i].id] && canFuse(p.deck[i].id, 'x!'))), i = c[0], j = c.find(k => k !== i && p.deck[k].id !== p.deck[i]?.id); if (j == null || !this.fuse(p, i, j)) toast('믹서기가 고장 났어요.'); }
    if (op === 'nest') { this.addGem(4); if (Math.random() < .5) { p.hp = Math.max(1, p.hp - p.mhp * .25); toast('어미가 깨어나 쪼였어요!'); } else toast('들키지 않았어요.'); }
    if (op === 'dup') { const c = pick(p.deck.filter(c => c.id !== 'curse' && !CARDS[c.id].ult)); if (c) { p.deck.push({ ...c }); this.redeal(p); toast(`${CARDS[c.id].name} 카드가 한 장 더 생겼어요.`); } } if (op === 'shatter') { p.deck.push({ id: 'curse', lv: 0 }); this.redeal(p); this.gainArt(p); }
    if (op === 'trust' || op === 'betray') { (r.grp ||= {})[p.i] = op; if (this.live().every(q => r.grp[q.i])) this.scaleEnd(r); }
    if (op === 'rest') this.heal(p, p.mhp * .5); if (op === 'cleanse' && this.curses.length) { const k = this.curses.pop(); this.say(`${p.name} 님이 저주를 풀었어요: ${CURSES[k].name}`); }
    if (op.startsWith('race')) { const i = +op[4]; if (p.gold < 25) toast('돈이 모자라요.'); else { p.gold -= 25; this.rc ||= { t: 6, bets: {}, pos: [0, 0, 0] }; this.rc.bets[p.i] = i; this.say(`${p.name} 님이 ${['빨강', '파랑', '초록'][i]} 슬라임에게 25골드를 걸었어요`); if (this.live().every(q => this.rc.bets[q.i] != null)) this.rc.t = Math.min(this.rc.t, 1); } }
  }
  scaleEnd(r) {
    const ps = this.live(); let bad = ps.filter(p => r.grp[p.i] === 'betray'), clerk = ps.length < 2 && Math.random() < .5; const n = bad.length + (clerk ? 1 : 0); r.grp = null;
    if (!n) { this.say('모두가 서로를 믿었어요! 각자 50골드!'); ps.forEach(p => this.addGold(p, 50)); this.f('clear', 0); }
    else if (n === 1) { if (clerk) { this.say('점원이 배신하고 도망갔어요!'); return; } const p = bad[0]; this.addGold(p, ps.length > 1 ? 130 : 80); if (ps.length > 1) this.inc(p, 'betray'); this.say(`${p.name} 님 혼자 배신했어요! 돈을 몽땅 챙겼어요!`); this.f('snd', 'boo'); }
    else { this.say(`배신자가 ${n}명! 저울이 폭발했어요!`); ps.forEach(p => p.hp = Math.max(1, p.hp - p.mhp * .3)); this.f('nova', CX, CY - 24, 120, 'fire'); this.f('snd', 'boom'); }
  }
  ask(p, title, text, opts) { p.pend.push({ id: this.id(), kind: 'event', title, text, opts: opts.map(([text, op]) => ({ text, op })) }); p.priv = 1; this.dirty(); }
  // ---------- 상호작용 ----------
  interact(p) {
    if (this.phase === 'lobby') { const q = this.props.filter(q => q.lb && D(q, p) < 52).sort((a, b) => D(a, p) - D(b, p))[0]; if (q) this.to(p, { t: 'town', k: q.k }); return; }
    if (this.phase !== 'play' || this.freeze) return;
    const r = this.room(), q = this.props.filter(q => !['plate', 'gate', 'racer', 'crate2'].includes(q.k) && D(q, p) < 36).sort((a, b) => D(a, p) - D(b, p))[0]; if (!q) return; const toast = text => this.to(p, { t: 'toast', text });
    if (q.k === 'kiosk') { if (r.done) this.to(p, { t: 'kiosk', mini: q.st ? 1 : 0 }); return; }
    if (p.dead) return; const once = () => { r.used ||= []; if (r.used.includes(p.pid)) { toast('이미 이용했어요.'); return false; } r.used.push(p.pid); return true; };
    if (q.k === 'clerk') toast(pick(['"저희는 던전에서도 환불이 안 됩니다."', '"본사에서 천공 신전점 오픈 준비 중이에요!"', '"부활은 할부가 안 돼요, 고객님."', '"사장님은 신전 꼭대기에 계세요. 화나시면 무서워요."', '"별의 조각이요? 금이 간 벽 너머에 재고가 있대요."', '"제 월급은 룬석으로 받아요…"']));
    if (q.k === 'altar') { const e = EVENTS[r.ev]; if (e.group) { if (r.used) return toast('이미 이용했어요.'); r.used = this.live().map(q => q.pid); for (const o of this.live()) this.ask(o, e.name, e.text, e.opts); } else if (once()) this.ask(p, e.name, e.text, e.opts); }
    if (q.k === 'fire' && once()) this.ask(p, '모닥불', '따뜻하다. 무엇을 할까?', [['쉰다 (체력 50% 회복)', 'rest'], ['단련한다 (공격력 +6%)', 'tatk'], ...(this.curses.length ? [[`저주를 태운다 (${CURSES[this.curses.at(-1)].name})`, 'cleanse']] : []), ['짐을 줄인다 (시작 카드 1장 제거)', 'rm']]);
    if (q.k === 'anvil') this.to(p, { t: 'forge' });
    if (q.k === 'slot') { if (p.gold < 25) return toast('돈이 모자라요.'); p.gold -= 25; toast(this.gacha(p)); p.priv = 1; q.st = (q.st || 0) + 1; this.f('snd', 'buy'); this.f('burst', q.x | 0, q.y - 20 | 0, '#ffc53c', 10); this.dirty(); }
    if (q.k === 'dice') { this.dg ||= { t: 8, in: [] }; if (this.dg.in.includes(p.i)) return toast('이미 참가했어요.'); if (p.gold < 30) return toast('돈이 모자라요.'); p.gold -= 30; p.priv = 1; this.dg.in.push(p.i); this.say(`${p.name} 님이 주사위 내기에 30골드를 걸었어요!`); if (this.live().every(o => this.dg.in.includes(o.i))) this.dg.t = Math.min(1.2, this.dg.t); }
    if (q.k === 'race') { if (this.rc?.run) return; if (this.rc?.bets[p.i] != null) return toast('이미 걸었어요.'); this.ask(p, '슬라임 경주', '25골드를 걸고 맞히면 75골드!', [['빨강 슬라임', 'race0'], ['파랑 슬라임', 'race1'], ['초록 슬라임', 'race2'], ['구경만 한다', 'none']]); }
    if (q.k === 'portal') { if (this.waiting()) return toast('아직 보상을 고르는 친구가 있어요.'); const w = ++this.stats.wave; this.props = this.props.filter(q => q.k !== 'portal'); r.done = false; this.boss = pick(CHAPTERS[this.bi].bosses); this.beginFight(r); this.f('zone', this.chapter, `웨이브 ${w}`); this.dirty(); }
    if (q.k === 'flag') { this.props.splice(this.props.indexOf(q), 1); this.startMini(); }
    if (q.k === 'shard') { this.props.splice(this.props.indexOf(q), 1); if (!this.shards.includes(this.chapter)) this.shards.push(this.chapter); this.say(`별의 조각을 찾았어요! (${this.shards.length}/3)`); this.addGem(5); this.on().forEach(o => { this.addGold(o, 25); this.inc(o, 'shard'); }); this.f('clear', 1); this.dirty(); }
  }
  // ---------- 도박장 ----------
  tickCasino(dt) {
    const g = this.dg, c = this.rc;
    if (g && (g.t -= dt) <= 0) {
      this.dg = null; const ps = this.live().filter(p => g.in.includes(p.i)), roll = p => { const n = 2 + ri(6) + ri(6) + (p?.s.luck ? 1 : 0); if (p) this.f('txt', p.x | 0, p.y - 26 | 0, '🎲 ' + n, 'bolt'); return n; }; if (ps.length) {
        const R = ps.map(p => [roll(p), p]), dealer = ps.length < 2 ? roll() : 0, m = Math.max(dealer, ...R.map(r => r[0])), win = R.filter(r => r[0] === m).map(r => r[1]), pot = 30 * (ps.length + (dealer ? 1 : 0)); this.f('snd', 'pick');
        if (dealer) { this.f('txt', CX, CY - 24, '🎲 ' + dealer, 'fire'); if (win.length && dealer < m) { win[0].gold += pot; this.inc(win[0], 'bet'); this.say(`${win[0].name} 님이 점원을 이겼어요! +${pot}골드`); } else if (win.length) { win[0].gold += 30; this.say('비겼어요. 돈을 돌려받았어요.'); } else this.say('점원이 이겼어요. "또 오세요, 고객님!"'); }
        else { for (const p of win) { p.gold += Math.floor(pot / win.length); this.inc(p, 'bet'); } this.say(`주사위 승자: ${win.map(p => p.name).join(', ')} (${Math.floor(pot / win.length)}골드)`); } ps.forEach(p => p.priv = 1); }
    }
    if (c) {
      const rs = this.props.filter(q => q.k === 'racer'); if (!c.run) { if ((c.t -= dt) <= 0) { c.run = 1; c.v = [0, 1, 2].map(() => rnd(1.1, .9)); this.f('snd', 'roar'); this.hint = '슬라임 경주 시작!'; } return; }
      rs.forEach((q, i) => { c.pos[i] += dt * 32 * c.v[i] * rnd(1.9, .1); q.x = CX + 60 + Math.min(150, c.pos[i]); }); const w = c.pos.findIndex(v => v >= 150);
      if (w >= 0) { this.rc = null; this.hint = ''; const nm = ['빨강', '파랑', '초록'][w], ok = this.on().filter(p => c.bets[p.i] === w); ok.forEach(p => { p.gold += 75; p.priv = 1; this.inc(p, 'bet'); }); this.say(`${nm} 슬라임 우승! ${ok.length ? ok.map(p => p.name).join(', ') + ' 님이 75골드를 땄어요!' : '아무도 못 맞혔어요.'}`); this.f('clear', 0); this.after(2, () => rs.forEach(q => q.x = CX + 60)); }
    }
  }
  gacha(p) {
    const x = Math.random() + p.s.luck;
    if (x < .3) return '꽝! 휴지가 나왔어요.'; if (x < .5) { this.heal(p, 30); return '사탕! 체력을 30 회복했어요.'; } if (x < .68) { p.gold += 40; return '40골드가 나왔어요!'; } if (x < .8) { if (p.cons.length < 2) p.cons.push(pick(Object.keys(CONS))); else p.gold += 25; return '소모품이 나왔어요!'; }
    if (x < .92) { this.upRandom(p); return '무작위 카드가 강화됐어요!'; } if (x < .985) { this.gainArt(p); return '대박! 아티팩트가 나왔어요!'; } p.gold += 250; this.inc(p, 'jackpot'); this.say(`${p.name} 님이 뽑기에서 잭팟을 터뜨렸어요!`); return '잭팟!!! 250골드!';
  }
  // ---------- 대장간: 한 번은 무료, 그다음부터 유료 ----------
  forge(p, m) {
    const r = this.room(), q = this.props.find(q => q.k === 'anvil'); if (!q || D(q, p) > 60 || p.dead) return; const n = (r.fg ||= {})[p.i] || 0, cost = n ? kioskPrice(35 + n * 20, this.priceMul(p)) : 0; if (p.gold < cost) return this.to(p, { t: 'toast', text: '돈이 모자라요.' });
    let ok = false; if (m.a === 'up') { const c = p.deck[m.i | 0]; if (c && c.lv < 2 && !CARDS[c.id].curse) { c.lv++; ok = true; this.f('snd', 'buy'); } } if (m.a === 'fuse') ok = this.fuse(p, m.i | 0, m.j | 0); if (ok) { p.gold -= cost; r.fg[p.i] = n + 1; } p.priv = 1; this.dirty();
  }
  // ---------- 키오스크 ----------
  rollKiosk(p) {
    const has = [p.gear.w, p.gear.a, p.gear.t], w = { c: this.chapter === 0 ? 5 : 2, r: 2 + this.chapter, e: this.chapter * 1.5 + .2 }, gear = [], pool = Object.keys(GEAR).filter(g => !GEAR[g].base && !has.includes(g) && this.has(p, 'gear', g, GEAR[g]));
    for (const s of ['w', 'a', 't']) { const c = pool.filter(g => GEAR[g].slot === s); let t = rnd(c.reduce((a, g) => a + w[GEAR[g].rar], 0)); gear.push(c.find(g => (t -= w[GEAR[g].rar]) <= 0) || c[0]); }
    p.kiosk = { arts: this.artPool(p).slice(0, 3), gear, rm: p.kiosk?.rm || 0, last: null }; p.priv = 1;
  }
  buy(p, m) {
    if (this.phase !== 'play') return; const near = this.props.find(q => q.k === 'kiosk' && D(q, p) < 60); if (!near || !this.room().done) return;
    const k = p.kiosk, i = m.i | 0, no = text => this.to(p, { t: 'toast', text }), pay = (n, mul = this.priceMul(p)) => { n = kioskPrice(n, mul); if (p.gold < n) { no(`돈이 모자라요. ${n - p.gold}골드가 더 필요해요.`); return false; } p.gold -= n; p.priv = 1; this.inc(p, 'spent', n); this.f('snd', 'buy'); return true; };
    if (m.a === 'rev') { const q = this.players.find(q => q.i === i); if (q?.dead && q.on && pay(PRICE.revive(this.revives), this.revMul(p))) { this.revives++; this.revive(q); if (q !== p) this.inc(p, 'revive'); this.say(q === p ? `${p.name} 님이 자기 돈으로 부활했어요!` : `${p.name} 님이 ${q.name} 님을 부활시켰어요!`); } return; }
    if (p.dead) return no('유령은 부활만 살 수 있어요.'); if (near.st) return;
    if (m.a === 'art' && k.arts[i] && pay(PRICE.art)) { const a = k.arts[i]; k.arts[i] = null; this.addArt(p, a); }
    if (m.a === 'gear' && k.gear[i] && pay(GEAR[k.gear[i]].price)) { const g = k.gear[i]; p.gear[GEAR[g].slot] = g; k.gear[i] = null; if (GEAR[g].slot === 'w') { let n = p.mods.filter(q => q.on).length; for (const q of p.mods) if (!q.on && n < GEAR[g].slots) { q.on = true; n++; } } this.calc(p); }
    if (m.a === 'con' && CONS[m.k]) { if (p.cons.length >= 2) return no('소모품은 2개까지 들 수 있어요.'); if (pay(CONS[m.k].price)) p.cons.push(m.k); }
    if (m.a === 'up') { const c = p.deck[i]; if (c && c.lv < 2 && !CARDS[c.id].curse && pay(PRICE.up(c.lv))) c.lv++; }
    if (m.a === 'rm') { if (p.deck.length <= 4) return no('카드는 최소 4장이 필요해요.'); if (p.deck[i] && pay(PRICE.rm(k.rm))) { k.rm++; p.deck.splice(i, 1); this.redeal(p); } }
    if (m.a === 'gacha' && pay(PRICE.gacha)) { k.last = this.gacha(p); no(k.last); }
    p.priv = 1; this.dirty();
  }
  // ---------- 협동 퍼즐 ----------
  setupPuzzle(r) {
    r.lock = false; const n = this.live().length, multi = n >= 2 && Math.random() < .65; this.pz = { k: multi ? 'hold' : 'seq', round: 0, t: 0, show: 4.5, step: 0, order: [0, 1, 2, 3] };
    if (multi) this.placePlates(Math.min(4, n)); else { [[-70, -50], [70, -50], [-70, 50], [70, 50]].forEach(([x, y]) => this.prop('plate', CX + x, CY + y)); shuffle(this.pz.order); }
    this.hint = multi ? '모든 발판을 동시에 밟고 버티세요 (0/3)' : '숫자 순서를 외워서 밟으세요';
  }
  placePlates(n) { this.props = this.props.filter(q => q.k !== 'plate'); const a = rnd(6.28); for (let i = 0; i < n; i++) this.prop('plate', CX + Math.cos(a + i * 6.28 / n) * rnd(190, 90), CY + Math.sin(a + i * 6.28 / n) * rnd(110, 55)); }
  tickPuzzle(dt) {
    const z = this.pz, r = this.room(), pl = this.props.filter(q => q.k === 'plate'); if (r.kind !== 'puzzle' || r.done) { this.pz = null; return; }
    const on = pl.map(q => this.live().some(p => D(p, q) < 15));
    if (z.k === 'hold') {
      const need = Math.min(4, Math.max(1, this.live().length)); if (pl.length > need) { this.placePlates(need); return; }
      pl.forEach((q, i) => q.st = on[i] ? 1 : 0); z.t = on.every(Boolean) ? z.t + dt : 0;
      if (z.t > .9) { z.t = 0; if (++z.round >= 3) return this.solvePuzzle(r); this.hint = `모든 발판을 동시에 밟고 버티세요 (${z.round}/3)`; this.placePlates(need); this.f('snd', 'buy'); }
    } else {
      z.show -= dt; pl.forEach((q, i) => { q.lb = z.show > 0 ? String(z.order.indexOf(i) + 1) : ''; q.st = z.order.indexOf(i) < z.step ? 1 : 0; });
      if (z.show <= 0) on.forEach((o, i) => { if (o && !z.prev?.[i]) { const k = z.order.indexOf(i); if (k === z.step) { z.step++; this.f('snd', 'pick'); if (z.step >= 4) this.solvePuzzle(r); } else if (k > z.step) { z.step = 0; z.show = 2.6; shuffle(z.order); this.f('snd', 'no'); } } });
      z.prev = on;
    }
  }
  solvePuzzle(r) { this.pz = null; r.done = true; this.props = []; this.openGates(r); this.on().forEach(p => this.inc(p, 'puzzle')); this.hint = ''; this.stats.rooms++; this.addGem(2); for (const p of this.on()) { this.addGold(p, 25); if (Math.random() < .5) this.queueArt(p); else this.queueCard(p, { up: 1 }); } this.f('clear', 1); this.dirty(); }
  // ---------- 미니게임 (피해 없음) ----------
  startMini() {
    const ps = this.live(), k = pick(ps.length > 1 ? ['coin', 'sumo', 'lava'] : ['coin', 'lava']); this.room().lock = true;
    this.mg = { k, t: k === 'coin' ? 20 : 30, wait: 2.5, n: ps.map(p => p.pid), sp: 0, R: 100 };
    this.hint = { coin: '동전을 가장 많이 모으세요!', sumo: '공격으로 친구를 원 밖으로 밀어내세요!', lava: '떨어지는 용암을 끝까지 피하세요!' }[k];
    ps.forEach((p, i) => { p.mgOut = false; p.mgS = 0; p.x = CX + Math.cos(i * 6.28 / ps.length) * 55; p.y = CY + Math.sin(i * 6.28 / ps.length) * 55; }); this.dirty();
  }
  tickMini(dt) {
    const m = this.mg; if (m.wait > 0) { m.wait -= dt; return; } m.t -= dt; const ps = this.live().filter(p => m.n.includes(p.pid)), inn = ps.filter(p => !p.mgOut);
    if (m.k === 'coin' && (m.sp -= dt) <= 0) { m.sp = .3 / Math.max(1, ps.length * .6); const [x, y] = this.spot(0); this.pickups.push({ id: this.id(), k: 'mcoin', x, y, still: 1, life: 6 }); }
    if (m.k === 'lava' && (m.sp -= dt) <= 0) { m.sp = Math.max(.12, .5 - (30 - m.t) * .016); const p = pick(inn) || { x: CX, y: CY }, a = Math.random() < .45; this.strikes.push({ id: this.id(), x: a ? p.x : rnd(PW - 30, 30), y: a ? p.y : rnd(PH - 30, 30), r: rnd(38, 24), t: 1, dur: 1, dmg: 1, foe: 1, elem: 'fire' }); }
    if (m.k === 'sumo') { m.R = Math.max(38, 100 - (30 - m.t) * 2.4); this.zones = this.zones.filter(z => z.look !== 'sumo'); this.zones.push({ id: 1, look: 'sumo', x: CX, y: CY, r: m.R, t: 1, dur: 1, tick: 9, acc: 0 }); for (const p of inn) if (Math.hypot(p.x - CX, p.y - CY) > m.R + 4) { p.mgOut = true; this.f('fall', p.x | 0, p.y | 0); } }
    const left = ps.filter(p => !p.mgOut); if (m.t <= 0 || (m.k !== 'coin' && left.length <= (ps.length > 1 ? 1 : 0))) this.endMini(ps, left);
  }
  endMini(ps, left) {
    const m = this.mg, solo = ps.length < 2, max = Math.max(...ps.map(p => p.mgS)); this.mg = null; this.hint = '';
    const win = m.k === 'coin' ? (solo ? (max >= 14 ? ps : []) : ps.filter(p => p.mgS === max)) : left;
    this.strikes = []; this.zones = []; this.pickups = []; const r = this.room(); r.lock = false; r.done = true; this.stats.rooms++; this.addGem(1); this.openGates(r);
    for (const p of this.on()) { p.mgOut = false; this.addGold(p, win.includes(p) ? 50 : 18); if (win.includes(p)) this.inc(p, 'mini'); }
    this.say(win.length ? `미니게임 승자: ${win.map(p => p.name).join(', ')}` : '아쉽지만 이번에는 승자가 없어요.'); this.f('clear', 1); this.dirty();
  }
}
