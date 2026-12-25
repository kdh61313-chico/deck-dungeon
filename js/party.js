// 파티 재미 요소: 합동 필살기, 엘리트 특성, 전투에 이용하는 물건, 방마다 바뀌는 도전 과제
import { CARDS, AFF, CHAL, TAU } from './data.js';
import { PW, PH, CX, CY, rnd, ri, pick, shuffle, clamp } from './map.js';
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export class Party {
  // ---------- 합동 필살기 ----------
  charge(n) { if (this.phase === 'play' && !this.uc) this.ug = Math.min(100, (this.ug || 0) + n / (.62 + .38 * Math.max(1, this.on().length))); }
  callUlt(p) {
    if (this.phase !== 'play' || p.dead || !p.on || this.freeze > 0) return; if (this.ug < 100) return this.to(p, { t: 'toast', text: `합동 필살기 게이지가 ${Math.floor(this.ug)}%예요. 적을 공격하면 차요.` }); if (!this.room().active || !this.enemies.length) return this.to(p, { t: 'toast', text: '싸우는 중에 쓸 수 있어요.' });
    if (!this.uc) { this.uc = { t: 3, who: [] }; this.f('snd', 'roar'); if (this.live().length > 1) this.say(`${p.name} 님이 합동 필살기를 외쳤어요!`); } if (this.uc.who.includes(p.i)) return; this.uc.who.push(p.i); this.f('ring', p.x | 0, p.y | 0, 34, '#ffd84a');
  }
  tickParty(dt) {
    const u = this.uc, r = this.room(); if (u) { const L = this.live(); if (!r.active) this.uc = null; else if ((u.t -= dt) <= 0 || L.every(p => u.who.includes(p.i))) this.blast(L.filter(p => u.who.includes(p.i)), L.length); }
    for (const o of [...this.objs]) if (o.k === 'totem') { const p = this.live().find(p => D(p, o) < 15); if (p) this.bless(o, p); }
    const c = this.ch; if (c && !c.s && r.active) { if (c.k === 'time') { c.v += dt; if (c.v > c.n) this.failCh(); } }
  }
  blast(who, n) {
    this.uc = null; if (!who.length) return; const all = who.length === n && n > 1, m = .85 + .15 * who.length + (all ? .35 : 0); this.ug = 0; this.f('ult', who.reduce((a, p) => a | 1 << p.i, 0), all ? 1 : 0); this.freeze = 1.15; this.bullets = this.bullets.filter(b => !b.foe);
    for (const p of this.live()) p.inv = Math.max(p.inv, 2.4); who.forEach((p, i) => { this.inc(p, 'ult'); this.after(.05 + i * .4, () => this.finale(p, m)); });
  }
  finale(p, m) {
    if (!p.on) return; const dmg = (62 + this.chapter * 62) * m, foes = () => this.enemies.filter(e => e.hp > 0), aim = () => { const L = foes(); return L.find(e => e.boss && Math.random() < .75) || pick(L) || { x: CX, y: CY }; }, boom = (q, r, d, elem, o) => this.nova(p, { r, dmg: d, elem, kb: 60, nf: 1, ...o }, clamp(q.x, 20, PW - 20), clamp(q.y, 20, PH - 20)), rep = (n, gap, fn) => { for (let i = 0; i < n; i++) this.after(.01 + i * gap, () => fn(i)); };
    this.f('txt', p.x | 0, p.y - 30 | 0, { w: '대지 가르기!', a: '화살비!', m: '삼원소 폭풍!', h: '여명의 축복!', t: '그림자 난무!', e: '총공격!' }[p.cls], { w: 'smash', a: 'phys', m: 'arc', h: 'holy', t: 'phys', e: 'bolt' }[p.cls]);
    if (p.cls === 'w') rep(3, .22, i => boom(i ? aim() : p, 92 + i * 14, dmg, 'smash')); else if (p.cls === 'a') rep(12, .07, () => { const q = aim(); this.strikes.push({ id: this.id(), x: clamp(q.x + rnd(18, -18), 16, PW - 16), y: clamp(q.y + rnd(18, -18), 16, PH - 16), r: 34, t: .22, dur: .22, dmg: dmg * .42, p, elem: 'wind' }); });
    else if (p.cls === 'm') rep(3, .24, i => boom(aim(), 96, dmg * 1.05, ['ice', 'bolt', 'fire'][i])); else if (p.cls === 'h') { boom(aim(), 130, dmg * 1.3, 'holy'); for (const q of this.live()) { this.heal(q, q.mhp * .35, p); this.shieldUp(q, 25 + this.chapter * 10); } this.f('snd', 'heal'); }
    else if (p.cls === 't') rep(11, .07, i => { const q = aim(); this.f('slash', q.x | 0, q.y | 0, Math.round(rnd(TAU) * 100), 32, 240, 'phys'); this.f('snd', 'slash'); if (q.hp > 0) this.hit(q, dmg * .52, { p, elem: i % 4 ? 'phys' : 'wind' }); }); else rep(6, .13, i => { const q = aim(), a = Math.atan2(q.y - p.y, q.x - p.x); this.f('beam', p.x | 0, p.y | 0, Math.round(a * 100), Math.min(400, Math.hypot(q.x - p.x, q.y - p.y)) | 0, 6); boom(q, 48, dmg * .62, i % 2 ? 'fire' : 'bolt'); });
  }
  // ---------- 엘리트 특성 ----------
  affixes() { const n = this.chapter > 1 || (this.diff === 'hard' && this.chapter > 0) || this.asc >= 4 ? 2 : 1; return shuffle(Object.keys(AFF)).slice(0, n); }
  tickAff(e, dt, t) {
    const has = k => e.af.includes(k), every = (k, s, first = s) => { const c = e.ac ||= {}; if ((c[k] = (c[k] ?? first) - dt) > 0) return false; c[k] = s; return true; };
    if (has('iron') && every('iron', 7, 3)) { e.shieldT = this.time + 2.6; this.f('ring', e.x | 0, e.y | 0, 26, '#8fc8ff'); this.f('snd', 'shield'); } if (has('storm') && every('storm', 4.2, 2)) for (const p of this.live()) this.warn(p.x, p.y, 24, 1, e.dmg * .8, { elem: 'bolt' });
    if (has('blaze') && every('blaze', .55, .5)) this.zones.push({ id: this.id(), look: 'lava', x: e.x, y: e.y, r: 11, t: 2, dur: 2, tick: .4, acc: 0, dmg: e.dmg * .45, foe: 1 }); if (has('call') && (e.calls || 0) < 3 && every('call', 6, 3.5)) { e.calls = (e.calls || 0) + 1; for (const s of [-1, 1]) this.spawn('mini', clamp(e.x + s * 24, 24, PW - 24), clamp(e.y + 8, 24, PH - 24), .6); this.f('snd', 'roar'); }
  }
  // ---------- 전투에 이용하는 물건 ----------
  placeObjs() {
    const L = Array.from({ length: 2 + ri(2) }, () => Math.random() < .68 ? 'keg' : 'jar'); if (Math.random() < .24) L.push('totem');
    for (const k of L) for (let i = 0; i < 8; i++) { const [x, y] = this.spot(70); if (this.objs.some(o => Math.hypot(o.x - x, o.y - y) < 60)) continue; this.objs.push({ id: this.id(), k, x: Math.round(x), y: Math.round(y), r: 7 }); break; }
  }
  bump(x, y, r, p) { for (const o of [...this.objs]) if (o.k !== 'totem' && Math.hypot(o.x - x, o.y - y) < r + o.r) this.burstObj(o, p); }
  burstObj(o, p) {
    const i = this.objs.indexOf(o); if (i < 0) return; this.objs.splice(i, 1); const keg = o.k === 'keg', who = p?.s ? p : null; this.f('burst', o.x, o.y, keg ? '#c8603a' : '#9fe6ff', 12);
    this.after(.1, () => { const n = this.enemies.length; this.nova(who, keg ? { r: 62, dmg: 48 + this.chapter * 42, elem: 'fire', kb: 130, nf: 1 } : { r: 66, dmg: 14 + this.chapter * 12, elem: 'ice', freeze: 2, nf: 1 }, o.x, o.y); this.f('snd', keg ? 'boom' : 'shatter'); if (keg) for (const q of this.live()) if (D(q, o) < 46) { this.hurt(q, 9 + this.chapter * 3, null); const a = Math.atan2(q.y - o.y, q.x - o.x); q.kbx = Math.cos(a) * 130; q.kby = Math.sin(a) * 130; } const k = n - this.enemies.length; if (k > 0) { this.count('keg', k); if (who) this.inc(who, 'keg', k); } });
  }
  bless(o, p) { this.objs.splice(this.objs.indexOf(o), 1); const [k, v, name] = pick([['atk', .3, '힘의 기운!'], ['aspd', .35, '빠른 손놀림!'], ['crit', .25, '날카로운 눈!'], ['spd', .25, '바람 같은 발!']]); for (const q of this.live()) { this.buff(q, k, v, 12); q.mana = Math.min(q.mm, q.mana + 3); q.priv = 1; this.f('ring', q.x | 0, q.y | 0, 24, '#ffe08a'); } this.f('txt', p.x | 0, p.y - 26 | 0, name, 'holy'); this.f('snd', 'buff'); }
  // ---------- 방 도전 과제 ----------
  pickChal(r) {
    this.ch = null; if (this.goal || r.kind !== 'fight' || this.zone < 1 || Math.random() > .55) return; const el = new Set(this.on().flatMap(p => p.deck.flatMap(c => { const d = CARDS[c.id]; return d.from ? d.from.map(k => CARDS[k].elem) : [d.elem]; }))), ok = { time: 1, clean: 1, cards: 1, react: (el.has('ice') && (el.has('smash') || el.has('bolt'))) || (el.has('fire') && el.has('wind')), keg: this.objs.filter(o => o.k === 'keg').length > 1 }, n = this.on().length;
    const k = pick(Object.keys(CHAL).filter(k => ok[k])), N = { time: 8 + this.waves * 6 + this.chapter * 2 + (r.type === 'elite' ? 12 : 0) + (n < 2 ? 8 : 0), clean: 2 + n, cards: 8 + n * 9, react: 3 + n, keg: 2 }[k]; this.ch = { k, v: 0, n: N, s: 0 };
  }
  count(k, n = 1) { const c = this.ch; if (!c || c.s || c.k !== k || !this.room().active) return; c.v += n; if (k === 'clean') { if (c.v > c.n) this.failCh(); } else if (c.v >= c.n) this.winCh(); }
  failCh() { if (this.ch && !this.ch.s) { this.ch.s = -1; this.f('snd', 'no'); } }
  winCh() { const c = this.ch; if (!c || c.s) return; c.s = 1; for (const p of this.on()) { this.addGold(p, 18 + this.chapter * 7); this.inc(p, 'chal'); } this.addGem(1); this.charge(18); this.f('chal'); this.f('snd', 'win'); }
  endCh() { const c = this.ch; if (c && !c.s) { if (c.k === 'time' || c.k === 'clean') this.winCh(); else c.s = -1; } }
}
