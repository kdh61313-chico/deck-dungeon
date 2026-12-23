// 구역 진행, 방 전환, 키오스크, 이벤트, 퍼즐, 미니게임
import { CLASSES, PATHS, CARDS, MODS, GEAR, ARTS, CONS, ENEMIES, CHAPTERS, ZONES, EVENTS, PRICE, DIFF, kioskPrice, gearName } from './data.js';
import { T, W, H, PW, PH, CX, CY, DIRS, OPP, tileAt, doorSpot, sideOf, buildZone, buildRoom, rnd, ri, pick, shuffle, clamp } from './map.js';
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export class World {
  start(mode, diff, asc) {
    Object.assign(this, { mode, diff, asc: asc | 0, phase: 'play', chapter: 0, zone: 0, revives: 0, shards: [], over: null, starWin: false, endT: 0, stats: { rooms: 0, bosses: 0, time: 0, wave: 0 }, secretZone: ri(3) });
    for (const p of this.players) { p.ready = false; p.gold = 0; this.initP(p); }
    if (mode === 'endless') for (const p of this.players) { p.gold = 80; this.queueCard(p); this.queueCard(p); }
    this.enterZone(mode === 'endless' ? 'endless' : 'battle');
  }
  toLobby() { this.phase = 'lobby'; this.over = null; this.clearEnts(); this.rooms = []; this.players = this.players.filter(p => p.on); for (const p of this.players) { p.ready = false; this.initP(p); } this.dirty(); }
  enterZone(type) {
    this.zoneType = type; this.votes = null; this.phase = 'play';
    const hz = CHAPTERS[this.chapter].hz;
    if (type === 'endless') this.rooms = [{ gx: 0, gy: 0, doors: {}, kind: 'arena', done: true, g: buildRoom([], 'fight', hz) }];
    else this.rooms = buildZone(type, hz, type !== 'boss' && this.zone === this.secretZone && !this.shards.includes(this.chapter), 3 + (this.chapter ? 1 : 0));
    for (const p of this.players) { this.rollKiosk(p); if (!p.dead) this.heal(p, p.mhp * .25); p.priv = 1; }
    this.autosave = this.save(); this.enterRoom(0, null);
    this.f('zone', this.chapter, type === 'boss' ? '보스의 방으로 가는 길' : type === 'endless' ? '무한 모드' : ZONES[type][0]);
  }
  enterRoom(i, from) {
    this.clearEnts(); this.cur = i; const r = this.room(); r.seen = true; r.lock = false; this.hint = ''; this.freeze = .25;
    const [sx, sy] = from ? doorSpot(from) : [CX, CY + 40];
    this.players.forEach((p, k) => { const o = (k - 1.5) * 13; p.x = sx + (from === 'n' || from === 's' || !from ? o : 0); p.y = sy + (from === 'e' || from === 'w' ? o : 0); Object.assign(p, { vx: 0, vy: 0, dash: null, kbx: 0, kby: 0, sx, sy, inv: 1, doorT: 0, fall: 0, mgOut: false, mgS: 0 }); });
    const prop = (k, x, y, o = {}) => { const q = { id: this.id(), k, x, y, ...o }; this.props.push(q); return q; };
    this.prop = prop;
    if (r.kind === 'start' || r.kind === 'arena') prop('kiosk', CX, CY - 30, { lb: '키오스크' });
    if (r.kind === 'arena') prop('portal', CX + 90, CY, { lb: '다음 웨이브' });
    if (r.kind === 'event') { r.ev ||= pick(Object.keys(EVENTS)); prop('altar', CX, CY - 24, { lb: EVENTS[r.ev].name }); r.done = true; }
    if (r.kind === 'mini' && !r.done) prop('flag', CX, CY - 24, { lb: '미니게임 시작' });
    if (r.kind === 'puzzle' && !r.done) this.setupPuzzle(r);
    if (r.kind === 'secret') { r.done = true; if (!r.taken) prop('shard', CX, CY, { lb: '별의 조각' }); }
    if (r.done && (r.kind === 'exit' || r.kind === 'boss')) this.openPortal();
    if (!r.done && ['fight', 'elite', 'exit', 'boss'].includes(r.kind)) this.beginFight(r);
    if (this.chapter === 2 && r.g.includes('o') && r.kind !== 'boss') { // 움직이는 발판
      const i = r.g.indexOf('o'), y = Math.floor(i / W); let a = i % W, b = a; while (r.g[y * W + b + 1] === 'o') b++;
      this.plat = { x: (a + 1) * T, y: y * T + 8, w: 34, h: 26, a: a * T + 6, b: Math.max(a * T + 40, b * T + 10), dx: 26 }; if (!r.bag) this.pickups.push({ id: this.id(), k: 'bag', x: (a + b + 1) / 2 * T, y: y * T + 8, still: 1 });
    }
    this.dirty();
  }
  beginFight(r) {
    r.lock = true; r.active = true; this.wv = 0; this.hzT = 4; this.spawnT = .7;
    if (r.kind === 'boss') { this.waves = 1; this.f('boss', CHAPTERS[this.chapter].boss); }
    else this.waves = r.kind === 'arena' ? 2 : r.kind === 'elite' ? 2 : 3;
  }
  spot(min = 95) {
    const g = this.room().g; let best = null;
    for (let i = 0; i < 60; i++) { const x = rnd(PW - 40, 40), y = rnd(PH - 40, 40), c = tileAt(g, x, y); if (c !== '.' && c !== 'i') continue; if (tileAt(g, x - 8, y - 8) === '#' || tileAt(g, x + 8, y + 8) === '#' || tileAt(g, x + 8, y - 8) === '#' || tileAt(g, x - 8, y + 8) === '#') continue; best = [x, y]; if (this.live().every(p => Math.hypot(p.x - x, p.y - y) > min)) break; }
    return best || [CX, CY];
  }
  spawnWave(r) {
    const n = Math.max(1, this.on().length), ch = CHAPTERS[this.chapter];
    if (r.kind === 'boss' || (r.kind === 'arena' && this.stats.wave % 5 === 0 && this.wv === 0)) { this.spawn(ch.boss, CX, CY - 50, .1); return; }
    let pts = (6 + this.zone * 1.2 + this.chapter * .6 + (r.kind === 'arena' ? Math.min(8, this.stats.wave * .5) : 0)) * (.62 + .38 * n);
    if ((r.kind === 'elite' && this.wv === 0) || (this.asc >= 4 && r.kind === 'exit' && this.wv === 0)) { const k = pick(ch.foes.filter(k => ENEMIES[k].cost >= 2)); const [x, y] = this.spot(110); this.spawn(k, x, y, .8, true); pts *= .6; }
    const kinds = shuffle([...ch.foes]).slice(0, 3); let cap = 26;
    while (pts > 0 && cap--) { const k = pick(kinds.filter(k => ENEMIES[k].cost <= pts + 1).concat(pts < 2 ? [ch.foes.find(k => ENEMIES[k].cost <= 2)] : [])) || ch.foes[0]; pts -= ENEMIES[k].cost; const [x, y] = this.spot(); this.spawn(k, x, y, .8 + rnd(.5)); }
  }
  spawn(k, x, y, delay = 0, elite) {
    const d = ENEMIES[k], n = Math.max(1, this.on().length);
    let hp = d.hp * DIFF[this.diff].hp * (this.asc >= 1 ? 1.12 : 1) * (1 + this.zone * .1) * (1 + this.stats.wave * .06 + this.stats.wave ** 2 * .006);
    hp *= d.boss ? (.45 + .55 * n) * (this.asc >= 6 ? 1.2 : 1) : (.8 + .2 * n); if (elite) hp *= 4.2;
    const mk = () => { this.enemies.push({ id: this.id(), k, x, y, vx: 0, vy: 0, kx: 0, ky: 0, hp, mhp: hp, r: d.r + (elite ? 3 : 0), dmg: d.dmg * (elite ? 1.25 : 1) * (1 + this.stats.wave * .035), boss: d.boss, elite, cd: rnd(1.8, .8), st: {}, t: 0, s: 0 }); this.f('burst', x | 0, y | 0, '#ffffff', 8); };
    if (delay) { this.pendSpawn = (this.pendSpawn || 0) + 1; this.f('spawn', x | 0, y | 0, Math.round(delay * 100)); this.after(delay, () => { this.pendSpawn--; mk(); }); } else mk();
  }
  tickWorld(dt) {
    const r = this.room(); if (this.endT > 0 && (this.endT -= dt) <= 0) return this.finish(true);
    if (r.active) {
      if (this.spawnT > 0) { if ((this.spawnT -= dt) <= 0) { this.pendSpawn = 0; this.spawnWave(r); this.wv++; } }
      else if (!this.enemies.length && !this.pendSpawn) { if (this.wv < this.waves) this.spawnT = .8; else this.clearRoom(r); }
      if (this.enemies.length && (this.hzT -= dt) <= 0) { // 챕터별 지형 위험
        this.hzT = rnd(5, 3); const p = pick(this.live()); if (p && this.chapter < 2) this.strikes.push({ id: this.id(), x: p.x + rnd(40, -40), y: p.y + rnd(40, -40), r: this.chapter ? 28 : 20, t: 1.1, dur: 1.1, dmg: 9 + this.chapter * 4, foe: 1, elem: this.chapter ? 'fire' : 'ice' });
      }
    }
    const pl = this.plat; if (pl) { pl.x += pl.dx * dt; if (pl.x > pl.b) pl.dx = -26; if (pl.x < pl.a) pl.dx = 26; }
    if (this.pz) this.tickPuzzle(dt); if (this.mg) this.tickMini(dt);
    if (!r.lock && !this.mg) for (const p of this.live()) {
      const c = tileAt(r.g, p.x, p.y), near = p.x < 14 || p.y < 14 || p.x > PW - 14 || p.y > PH - 14;
      if (c === 'd' && near) {
        if (this.waiting()) { this.hint = '모두 선택을 마치면 이동할 수 있어요'; continue; }
        if ((p.doorT += dt) > .12) { const d = sideOf(p.x, p.y), to = r.doors[d]; if (to != null) { this.enterRoom(to, OPP[d]); return; } }
      } else p.doorT = 0;
    }
    if (this.hint?.startsWith('모두') && !this.waiting()) this.hint = '';
  }
  waiting() { return this.on().some(p => p.pend.length); }
  openPortal() { this.prop('portal', CX, CY, { lb: this.zoneType === 'boss' ? '다음 챕터' : '다음 구역' }); }
  clearRoom(r) {
    r.active = false; r.lock = false; r.done = true; this.stats.rooms++; this.bullets = []; this.strikes = this.strikes.filter(s => !s.foe); this.zones = this.zones.filter(z => !z.foe); this.pickups.forEach(u => { if (!u.still) u.pull = 1; });
    const boss = r.kind === 'boss' || (r.kind === 'arena' && this.stats.wave % 5 === 0), g = boss ? 70 + this.chapter * 25 : (this.zoneType === 'battle' ? 14 : 9) + this.chapter * 5;
    for (const p of this.on()) { this.addGold(p, g); if (p.s.roomheal) this.heal(p, p.s.roomheal); if (!boss) this.queueCard(p); if (r.kind === 'elite' || boss) this.queueArt(p); }
    this.f('clear', boss ? 1 : 0);
    if (r.kind === 'arena') { this.prop('portal', CX + 90, CY, { lb: '다음 웨이브' }); const w = this.stats.wave; if (w % 5 === 0) this.bossReward(); if (w % 2 === 0) this.on().forEach(p => this.rollKiosk(p)); if (w % 5 === 0) { this.chapter = (this.chapter + 1) % 4; r.g = buildRoom([], 'fight', CHAPTERS[this.chapter].hz); for (const p of this.players) { p.x = CX + (p.i - 1.5) * 14; p.y = CY + 30; } } }
    else if (boss) { this.bossReward(); if (this.chapter === 3 || (this.chapter === 2 && this.shards.length < 3)) { this.starWin = this.chapter === 3; this.endT = 3; r.lock = true; } else this.openPortal(); }
    else if (r.kind === 'exit') this.openPortal();
    this.dirty();
  }
  bossReward() {
    this.stats.bosses++;
    for (const p of this.on()) { if (!p.path) p.pend.unshift(this.advPrompt(p)); else if (!p.deck.some(c => c.id === PATHS[p.path].ult)) { p.deck.push({ id: PATHS[p.path].ult, lv: 0 }); this.redeal(p); this.to(p, { t: 'toast', text: `궁극 카드 획득: ${CARDS[PATHS[p.path].ult].name}` }); } p.priv = 1; }
  }
  // ---------- 선택 창 ----------
  advPrompt(p) { return { id: this.id(), kind: 'adv', title: '전직할 갈래를 고르세요', opts: CLASSES[p.cls].paths.filter(k => !PATHS[k].lock || p.unlocks.includes('path:' + k)).map(k => ({ path: k })) }; }
  poolCards(p) { const own = Object.values(CARDS).filter(c => !c.ult && !c.curse && ((c.own === p.cls && (!c.lock || p.unlocks.includes('card:' + c.id))) || c.own === p.path)).map(c => c.id); return p.path ? own.concat(PATHS[p.path].cards) : own; }
  queueCard(p, quiet) {
    const pool = shuffle(this.poolCards(p)), opts = []; for (const id of pool) { if (opts.length >= 3) break; if (!opts.some(o => o.c === id)) opts.push({ c: id, lv: Math.random() < this.chapter * .16 ? 1 : 0 }); }
    if (Math.random() < .42) opts[2] = { m: pick(Object.keys(MODS).filter(k => !MODS[k].lock || p.unlocks.includes('mod:' + k))) };
    p.pend.push({ id: this.id(), kind: 'card', title: quiet ? '합류 보상' : '카드 보상', opts, skip: '받지 않고 10골드' }); p.priv = 1;
  }
  queueArt(p) { const pool = shuffle(Object.keys(ARTS).filter(a => !p.arts.includes(a))).slice(0, 3); if (pool.length) p.pend.push({ id: this.id(), kind: 'art', title: '아티팩트 보상', opts: pool.map(a => ({ a })) }); p.priv = 1; }
  gainArt(p) { const a = pick(Object.keys(ARTS).filter(a => !p.arts.includes(a))); if (a) { p.arts.push(a); this.calc(p); this.to(p, { t: 'toast', text: `아티팩트 획득: ${ARTS[a].name} (${ARTS[a].desc})` }); } }
  upRandom(p) { const c = pick(p.deck.filter(c => c.lv < 2 && c.id !== 'curse')); if (c) { c.lv++; p.priv = 1; this.to(p, { t: 'toast', text: `${CARDS[c.id].name} +${c.lv} 강화!` }); } }
  answer(p, i, id) {
    const q = p.pend[0]; if (!q || q.id !== id) return;
    if (i < 0 ? !q.skip : !q.opts[i]) return; p.pend.shift(); p.priv = 1; const o = q.opts[i];
    if (i < 0) this.addGold(p, 10);
    else if (o.c) { p.deck.push({ id: o.c, lv: o.lv || 0 }); this.redeal(p); }
    else if (o.m) { p.mods.push({ id: o.m, on: p.mods.filter(m => m.on).length < GEAR[p.gear.w].slots }); this.calc(p); }
    else if (o.a) { p.arts.push(o.a); this.calc(p); }
    else if (o.path) { p.path = o.path; p.deck.push({ id: PATHS[o.path].cards[0], lv: 0 }); this.calc(p); this.redeal(p); this.say(`${p.name} 님이 ${PATHS[o.path].name}(으)로 전직했어요!`); this.f('ring', p.x | 0, p.y | 0, 50, '#ffe95c'); this.f('snd', 'win'); }
    else if (o.op) this.eventOp(p, o.op, q);
    this.dirty();
  }
  eventOp(p, op) {
    const toast = text => this.to(p, { t: 'toast', text });
    if (op === 'blood') { p.hp = Math.max(1, p.hp - p.mhp * .3); this.gainArt(p); } if (op === 'curse') { this.addGold(p, 90); p.deck.push({ id: 'curse', lv: 0 }); this.redeal(p); } if (op === 'g15') this.addGold(p, 15);
    if (op === 'heal') this.heal(p, p.mhp * .5); if (op === 'up') this.upRandom(p);
    if (op === 'bet') { if (p.gold < 30) toast('돈이 모자라요.'); else if (Math.random() < .5) { p.gold += 60; toast('앞면! 90골드를 땄어요.'); } else { p.gold -= 30; toast('뒷면… 30골드를 잃었어요.'); } }
    if (op === 'thp') { p.perm.hp = (p.perm.hp || 0) + .1; this.calc(p); } if (op === 'tatk') { p.perm.atk = (p.perm.atk || 0) + .06; this.calc(p); }
    if (op === 'rm') { const st = CLASSES[p.cls].start, k = p.deck.findIndex(c => c.id === 'curse'), j = k >= 0 ? k : p.deck.findIndex(c => st.includes(c.id)); if (j >= 0 && p.deck.length > 4) { toast(`${CARDS[p.deck[j].id].name} 카드를 맡겼어요.`); p.deck.splice(j, 1); this.redeal(p); } else toast('맡길 카드가 없어요.'); }
    if (op === 'up2') { if (p.gold < 40) toast('돈이 모자라요.'); else { p.gold -= 40; this.upRandom(p); this.upRandom(p); } }
  }
  // ---------- 상호작용 ----------
  interact(p) {
    if (this.phase !== 'play' || this.freeze) return;
    const r = this.room(), q = this.props.filter(q => q.k !== 'plate' && D(q, p) < 34).sort((a, b) => D(a, p) - D(b, p))[0]; if (!q) return;
    if (q.k === 'kiosk') { if (r.done) this.to(p, { t: 'kiosk' }); return; }
    if (p.dead) return;
    if (q.k === 'altar') { r.used ||= []; if (r.used.includes(p.pid)) return this.to(p, { t: 'toast', text: '이미 선택했어요.' }); r.used.push(p.pid); const e = EVENTS[r.ev]; p.pend.push({ id: this.id(), kind: 'event', title: e.name, text: e.text, opts: e.opts.map(([text, op]) => ({ text, op })) }); p.priv = 1; this.dirty(); }
    if (q.k === 'portal') { if (this.waiting()) return this.to(p, { t: 'toast', text: '아직 보상을 고르는 친구가 있어요.' }); this.nextStep(); }
    if (q.k === 'flag') { this.props.splice(this.props.indexOf(q), 1); this.startMini(); }
    if (q.k === 'shard') { this.props.splice(this.props.indexOf(q), 1); r.taken = true; if (!this.shards.includes(this.chapter)) this.shards.push(this.chapter); this.say(`별의 조각을 찾았어요! (${this.shards.length}/3)`); this.on().forEach(o => this.addGold(o, 25)); this.f('clear', 1); this.dirty(); }
  }
  nextStep() {
    const r = this.room();
    if (this.mode === 'endless') { this.stats.wave++; this.props = this.props.filter(q => q.k !== 'portal'); r.done = false; this.beginFight(r); const w = this.stats.wave; this.f('zone', this.chapter, `웨이브 ${w}`); this.dirty(); return; }
    if (this.zoneType === 'boss') { this.chapter++; this.zone = 0; this.secretZone = ri(3); if (this.chapter === 3) { this.zone = 3; this.enterZone('boss'); return; } }
    else if (++this.zone >= 3) { this.enterZone('boss'); return; }
    this.phase = 'vote'; let opts = shuffle(['battle', 'elite', 'event', 'puzzle', 'mini']).slice(0, 3); if (this.asc >= 4 && !opts.includes('elite')) opts[0] = 'elite';
    this.votes = { opts, by: {}, t: 20 }; this.dirty();
  }
  vote(p, i) { if (this.phase !== 'vote' || !this.votes.opts[i]) return; this.votes.by[p.i] = i; this.dirty(); if (this.on().every(q => this.votes.by[q.i] != null)) this.votes.t = Math.min(this.votes.t, .8); }
  endVote() { const c = this.votes.opts.map((_, i) => Object.values(this.votes.by).filter(v => v === i).length), m = Math.max(...c); this.enterZone(this.votes.opts[pick(c.map((v, i) => v === m ? i : -1).filter(i => i >= 0))]); }
  // ---------- 키오스크 ----------
  rollKiosk(p) {
    const has = [p.gear.w, p.gear.a, p.gear.t], w = { c: this.chapter === 0 ? 5 : 2, r: 2 + this.chapter, e: this.chapter * 1.5 + .2 }, gear = [], pool = Object.keys(GEAR).filter(g => !GEAR[g].base && !has.includes(g));
    for (const s of ['w', 'a', 't']) { const c = pool.filter(g => GEAR[g].slot === s); let t = rnd(c.reduce((a, g) => a + w[GEAR[g].rar], 0)); gear.push(c.find(g => (t -= w[GEAR[g].rar]) <= 0) || c[0]); }
    p.kiosk = { arts: shuffle(Object.keys(ARTS).filter(a => !p.arts.includes(a))).slice(0, 3), gear, rm: p.kiosk?.rm || 0, last: null }; p.priv = 1;
  }
  buy(p, m) {
    if (this.phase !== 'play') return; const near = this.props.some(q => q.k === 'kiosk' && D(q, p) < 60); if (!near || !this.room().done) return;
    const k = p.kiosk, i = m.i | 0, no = text => this.to(p, { t: 'toast', text }), pay = n => { n = kioskPrice(n, this.asc); if (p.gold < n) { no(`돈이 모자라요. ${n - p.gold}골드가 더 필요해요.`); return false; } p.gold -= n; p.priv = 1; this.f('snd', 'buy'); return true; };
    if (m.a === 'rev') { const q = this.players.find(q => q.i === i); if (q?.dead && q.on && pay(PRICE.revive(this.revives))) { this.revives++; this.revive(q); this.say(q === p ? `${p.name} 님이 자기 돈으로 부활했어요!` : `${p.name} 님이 ${q.name} 님을 부활시켰어요!`); } return; }
    if (p.dead) return no('유령은 부활만 살 수 있어요.');
    if (m.a === 'art' && k.arts[i] && pay(PRICE.art)) { p.arts.push(k.arts[i]); k.arts[i] = null; this.calc(p); }
    if (m.a === 'gear' && k.gear[i] && pay(GEAR[k.gear[i]].price)) { const g = k.gear[i]; p.gear[GEAR[g].slot] = g; k.gear[i] = null; if (GEAR[g].slot === 'w') { let n = p.mods.filter(q => q.on).length; for (const q of p.mods) if (!q.on && n < GEAR[g].slots) { q.on = true; n++; } } this.calc(p); }
    if (m.a === 'con' && CONS[m.k]) { if (p.cons.length >= 2) return no('소모품은 2개까지 들 수 있어요.'); if (pay(CONS[m.k].price)) p.cons.push(m.k); }
    if (m.a === 'up') { const c = p.deck[i]; if (c && c.lv < 2 && !CARDS[c.id].curse && pay(PRICE.up(c.lv))) c.lv++; }
    if (m.a === 'rm') { if (p.deck.length <= 4) return no('카드는 최소 4장이 필요해요.'); if (p.deck[i] && pay(PRICE.rm(k.rm))) { k.rm++; p.deck.splice(i, 1); this.redeal(p); } }
    if (m.a === 'gacha' && pay(PRICE.gacha)) {
      const x = Math.random(); let t;
      if (x < .3) t = '꽝! 휴지가 나왔어요.'; else if (x < .5) { this.heal(p, 30); t = '사탕! 체력을 30 회복했어요.'; } else if (x < .68) { p.gold += 40; t = '40골드가 나왔어요!'; } else if (x < .8) { if (p.cons.length < 2) p.cons.push(pick(Object.keys(CONS))); else p.gold += 25; t = '소모품이 나왔어요!'; } else if (x < .92) { this.upRandom(p); t = '무작위 카드가 강화됐어요!'; } else if (x < .985) { this.gainArt(p); t = '대박! 아티팩트가 나왔어요!'; } else { p.gold += 250; t = '잭팟!!! 250골드!'; this.say(`${p.name} 님이 뽑기에서 잭팟을 터뜨렸어요!`); }
      k.last = t; no(t);
    }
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
  solvePuzzle(r) { this.pz = null; r.done = true; this.props = []; this.hint = ''; this.stats.rooms++; for (const p of this.on()) { this.addGold(p, 35); this.queueCard(p); if (Math.random() < .5) this.queueArt(p); } this.f('clear', 1); this.dirty(); }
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
    this.strikes = []; this.zones = []; this.pickups = []; const r = this.room(); r.lock = false; r.done = true; this.stats.rooms++;
    for (const p of this.on()) { p.mgOut = false; this.addGold(p, win.includes(p) ? 45 : 15); this.queueCard(p); }
    this.say(win.length ? `미니게임 승자: ${win.map(p => p.name).join(', ')}` : '아쉽지만 이번에는 승자가 없어요.'); this.f('clear', 1); this.dirty();
  }
}
