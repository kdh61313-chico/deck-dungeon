// 공격, 카드 효과, 속성 연계, 탄, 장판, 소환수
import { CLASSES, CARDS, ELEM, TAU, UPMUL, UPCD } from './data.js';
import { T, W, PW, PH, CX, CY, tileAt, solid, moveIn, losClear, rnd, ri, pick, clamp } from './map.js';
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), ANG = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const dAng = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return Math.abs(d); };

export class Combat {
  near(x, y, r, not) { let b = null, bd = r; for (const e of this.enemies) { if (e.hp <= 0 || not?.has(e.id)) continue; const d = Math.hypot(e.x - x, e.y - y) - e.r; if (d < bd) { bd = d; b = e; } } return b; }
  basic(p, again) {
    const b = CLASSES[p.cls].basic, sz = 1 + p.s.size; if (!again) { p.acd = b.cd / (1 + this.stat(p, 'aspd')); this.f('atk', p.i, Math.round(p.acd * 100)); if (p.chg) this.awBasic(p); if (Math.random() < p.s.pEcho) this.after(.09, () => !p.dead && this.basic(p, 1)); if (p.s.storm && (p.stN = (p.stN || 0) + 1) % 4 === 0) { const e = this.near(p.x, p.y, 170); if (e) { this.f('bolt', e.x | 0, e.y - 90 | 0, e.x | 0, e.y | 0); this.f('snd', 'zap'); this.hit(e, 20 + this.chapter * 14, { p, elem: 'bolt' }); } } } const el = p.s.chaos ? pick(['ice', 'fire', 'bolt', 'holy', 'wind', 'smash']) : b.elem;
    if (p.buffs.some(b => b.k === 'stealth')) p.buffs = p.buffs.filter(b => b.k !== 'stealth');
    if (b.type === 'slash') this.slash(p, { range: b.range * sz + p.s.pierce * 5, arc: Math.min(TAU, b.arc + p.s.multi * .5 + p.s.homing * .4), dmg: b.dmg, kb: b.kb, basic: 1, elem: el });
    else { const n = 1 + p.s.multi; for (let i = 0; i < n; i++) this.shoot(p, p.aim + (i - (n - 1) / 2) * .16, { ...b, elem: el, r: b.r * sz, pierce: p.s.pierce, homing: p.s.homing, basic: 1, kb: 25 }); this.f('snd', p.cls === 'a' ? 'bow' : p.cls === 'e' ? 'gun' : 'orb'); }
  }
  shoot(p, a, o) { if (this.bullets.length > 260) return; this.bullets.push({ id: this.id(), x: p.x + Math.cos(a) * 8, y: p.y + Math.sin(a) * 8, vx: Math.cos(a) * o.speed, vy: Math.sin(a) * o.speed, r: o.r, t: o.life, dmg: o.dmg, spr: o.spr, p, elem: o.elem || 'phys', pierce: o.pierce || 0, aw: o.aw, hits: new Map(), boom: o.boom, rehit: o.rehit, homing: o.homing, kb: o.kb || 30, basic: o.basic, freeze: o.freeze, steal: o.steal }); }
  slash(p, o) {
    this.f('slash', p.x | 0, p.y | 0, Math.round(p.aim * 100), Math.round(o.range), Math.round(o.arc * 100), o.elem || 'phys'); this.f('snd', 'slash');
    const inside = e => { const d = D(e, p); return d < o.range + (e.r || 6) && (d < 14 || dAng(ANG(p, e), p.aim) < o.arc / 2 + .15); };
    for (const e of [...this.enemies]) if (inside(e)) this.hit(e, o.dmg, { ...o, p, ang: ANG(p, e) });
    for (const q of [...this.objs]) if (q.k !== 'totem' && inside(q)) this.burstObj(q, p); this.friendly(p, inside, o.dmg, p.aim, o.kb); this.crack(p.x + Math.cos(p.aim) * o.range, p.y + Math.sin(p.aim) * o.range);
  }
  nova(p, o, x = p.x, y = p.y) {
    this.f('nova', x | 0, y | 0, Math.min(400, o.r), o.elem || 'phys'); this.f('snd', 'nova');
    for (const e of [...this.enemies]) if (Math.hypot(e.x - x, e.y - y) < o.r + e.r) this.hit(e, o.dmg, { ...o, p, ang: Math.atan2(e.y - y, e.x - x) });
    this.bump(x, y, o.r * .92, p); if (o.r < 200 && !o.nf) this.friendly(p, q => Math.hypot(q.x - x, q.y - y) < o.r, o.dmg, null, o.kb || 60, x, y);
    for (let a = 0; a < TAU; a += .3) this.crack(x + Math.cos(a) * o.r, y + Math.sin(a) * o.r);
  }
  // 아군 공격: 밀려나기만 하고, 어려움에서는 피해의 일부도 받습니다.
  friendly(p, test, dmg, ang, kb = 60, x, y) {
    const sumo = this.mg?.k === 'sumo'; if (this.mg && (!sumo || this.mg.wait > 0)) return;
    for (const q of this.live()) {
      if (q === p || q.pushT > 0 || !test(q)) continue; q.pushT = sumo ? .25 : .6; if (q.inv > 0 && !sumo) continue;
      const a = ang ?? Math.atan2(q.y - y, q.x - x), k = (sumo ? 230 : clamp(kb, 40, 170)) * (this.mu('bounce') && !sumo ? 1.8 : 1); q.kbx = Math.cos(a) * k; q.kby = Math.sin(a) * k; q.pushed = this.time + 1.5;
      if (this.diff === 'hard' && !this.mg) this.hurt(q, Math.min(12, dmg * .15), null);
    }
  }
  crack(x, y) {
    const r = this.room(); if (!r.crack || r.cracked || tileAt(r.g, clamp(x, 1, PW - 1), clamp(y, 1, PH - 1)) !== 'c') return;
    r.cracked = true; r.g = r.g.replaceAll('c', 'd'); this.prop('gate', CX, PH - 12, { d: 's', type: 'secret', lb: '숨겨진 방' }); this.f('burst', clamp(x, 8, PW - 8) | 0, clamp(y, 8, PH - 8) | 0, '#c0b090', 20); this.f('snd', 'boom'); this.say('금이 간 벽이 무너지고 숨겨진 길이 나타났어요!'); this.dirty();
  }
  hit(e, d, o = {}) {
    if (e.hp <= 0 || e.hid) return; const p = o.p, el = o.elem || 'phys'; let crit = false, react = '';
    if (p?.s) {
      d *= 1 + this.stat(p, 'atk') + p.s.rage * (1 - p.hp / p.mhp) + (p.s.rich ? Math.min(.5, p.gold / 100 * .05) : 0); if (this.mu('glassy')) d *= 1.6; if (o.basic) d *= Math.max(.3, 1 + p.s.basic); if (el !== 'phys' && el !== 'smash') d *= 1 + this.stat(p, 'elem');
      if (Math.random() < this.stat(p, 'crit')) { d *= 1.8; crit = true; }
    }
    if (o.exec && e.hp < e.mhp * .35) d *= o.exec; if (o.steal && p?.s) { p.gold += o.steal; p.priv = 1; this.f('n', e.x | 0, e.y - e.r - 14 | 0, o.steal, 'g'); }
    if (e.st.vuln > 0) d *= 1 + e.vulnV; if (e.shieldT > this.time) d *= .4;
    const rx = 1 + (p?.s ? p.s.react : 0);
    if (!o.noReact) { // 속성 연계
      if (el === 'smash' && (e.st.ice > 0 || e.st.freeze > 0)) { react = '파쇄'; e.st.ice = e.st.freeze = 0; d *= 1 + rx; this.f('burst', e.x | 0, e.y | 0, '#7fe0ff', 14); this.f('snd', 'shatter'); }
      else if (el === 'wind' && e.st.burn > 0) { react = '확산'; e.st.burn = 0; this.f('nova', e.x | 0, e.y | 0, 70, 'fire'); for (const q of [...this.enemies]) if (q !== e && D(q, e) < 75) { q.st.burn = 3; q.burnP = p; this.hit(q, 16 * rx, { p, elem: 'fire', noReact: 1 }); } d += 12 * rx; }
      else if (el === 'bolt' && e.st.ice > 0) { react = '감전'; e.st.ice = 0; d += 10 * rx; let from = e; const seen = new Set([e.id]); for (let i = 0; i < 4; i++) { const q = this.near(from.x, from.y, 110, seen); if (!q) break; seen.add(q.id); this.f('bolt', from.x | 0, from.y | 0, q.x | 0, q.y | 0); this.hit(q, 18 * rx, { p, elem: 'bolt', noReact: 1 }); from = q; } }
    }
    if (p && e.st.mark > 0 && el !== 'holy' && (p.markT || 0) < this.time && p.hp > 0) { p.markT = this.time + .5; this.heal(p, 2 + this.chapter); react ||= '낙인'; }
    if (el === 'ice') e.st.ice = 4; if (el === 'fire') { e.st.burn = 3; e.burnP = p; } if (el === 'holy') e.st.mark = 5;
    if (o.freeze) { if (e.boss || e.elite) e.st.slow = o.freeze * 1.2; else e.st.freeze = o.freeze; } if (o.root) e.st[e.boss ? 'slow' : 'root'] = o.root; if (o.vuln) { e.st.vuln = o.vdur; e.vulnV = o.vuln; }
    if (o.kb && !e.boss && e.k !== 'nest') { const k = o.kb * (e.elite ? .35 : 1) * (e.k === 'golem' || e.k === 'statue' || e.k === 'turtle' ? .4 : 1) * (this.mu('bounce') ? 3 : 1); e.kx += Math.cos(o.ang || 0) * k; e.ky += Math.sin(o.ang || 0) * k; }
    this.charge(Math.min(d, e.hp) / e.mhp * (e.boss ? 85 : e.elite ? 12 : 1.6) + (react && react !== '낙인' ? .9 : 0)); if (react && react !== '낙인') { this.count('react'); this.bingo('react', 1); }
    e.hp -= d; e.flash = 1; this.f('n', e.x + rnd(6, -6) | 0, e.y - e.r - 4 | 0, Math.max(1, Math.round(d)), crit ? 'c' : el); if (react) this.f('txt', e.x | 0, e.y - e.r - 16 | 0, react, el);
    if (p?.s) {
      p.tally.dmg += d; const ls = this.stat(p, 'ls') + (o.basic ? p.s.bls : 0) + (o.ls || 0); if (ls && p.hp > 0) p.hp = Math.min(p.mhp, p.hp + d * ls);
      if (o.basic) { if (p.s.siphon) p.mana = Math.min(p.mm, p.mana + p.s.siphon); if (Math.random() < p.s.pIce) e.st.ice = 4; if (Math.random() < p.s.pFire) { e.st.burn = 3; e.burnP = p; } if (Math.random() < p.s.pBolt) { const q = this.near(e.x, e.y, 100, new Set([e.id])); if (q) { this.f('bolt', e.x | 0, e.y | 0, q.x | 0, q.y | 0); this.hit(q, d * .6, { p: null, elem: 'bolt' }); } if (e.hp > 0) this.hit(e, 6, { elem: 'bolt' }); } }
    }
    if (p?.s && !o.aw) this.awHit(e, d, p, o); if (e.hp <= 0) this.kill(e, p, o);
  }
  kill(e, p, o) {
    const i = this.enemies.indexOf(e); if (i < 0) return; this.enemies.splice(i, 1); if (p?.s) this.awKill(e, p, o || {}); if (p?.tally) p.tally.kills++; this.bingo('kill', 1); if (e.nem) this.nemDead();
    this.f('die', e.x | 0, e.y | 0, e.k); const ps = p?.s, boom = (elem, d) => this.after(.02, () => this.nova(p, { r: 50, dmg: d + this.chapter * 10, elem, noReact: 1, nf: 1 }, e.x, e.y)); if (ps) { if (ps.chill && (e.st.ice > 0 || e.st.freeze > 0)) boom('ice', 18); if (ps.blaze && e.st.burn > 0) boom('fire', 18); if (ps.frenzy) this.buff(p, 'aspd', ps.frenzy, 4); if (ps.bgold && o.basic) p.gold += ps.bgold; } if (this.cu('bombs') && !e.boss) this.warn(e.x, e.y, 26, .7, 9 + this.chapter * 4); if (this.mu('bombs') && !e.boss && this.live()[0]) { const q = p?.s ? p : this.live()[0]; this.after(.05, () => this.nova(q, { r: 44, dmg: 20 + this.chapter * 12, elem: 'fire', nf: 1 }, e.x, e.y)); } const n = e.boss ? 14 : e.k === 'mimic' ? 10 : e.k === 'thief' ? 9 : e.cap || e.nem ? 10 : e.elite ? 8 : Math.random() < .55 ? 1 : 0;
    for (let k = 0; k < n; k++) this.pickups.push({ id: this.id(), k: 'coin', x: e.x, y: e.y, vx: rnd(60, -60), vy: rnd(60, -60) });
    if (Math.random() < (e.boss ? 1 : e.elite ? .8 : .055)) this.pickups.push({ id: this.id(), k: 'heart', x: e.x, y: e.y, vx: rnd(40, -40), vy: rnd(40, -40) });
    if (p?.s?.burst && o.basic) this.after(.01, () => this.nova(p, { r: 42, dmg: 18, elem: 'fire' }, e.x, e.y));
    if (e.af?.includes('split')) for (const s of [-1, 1]) this.spawn(e.k, clamp(e.x + s * 12, 24, PW - 24), e.y, .35); if (e.duel) for (const q of this.on()) this.addGold(q, 60);
    if (e.k === 'slime') for (let k = 0; k < 2; k++) this.spawn('mini', clamp(e.x + (k ? 9 : -9), 24, PW - 24), e.y);
    if (e.boss) { for (const q of [...this.enemies]) this.kill(q, null, {}); this.bullets = this.bullets.filter(b => !b.foe); this.strikes = []; this.zones = this.zones.filter(z => !z.foe); this.f('snd', 'boom'); this.freeze = .3; }
  }
  // ---------- 카드 ----------
  useCard(p, slot) {
    const di = p.hand[slot]; if (di == null || p.dead || this.phase !== 'play' || this.mg || p.dash || p.carry != null || p.held != null || p.fly) return; const c = p.deck[di], d = CARDS[c.id];
    if (p.cds[c.id] > 0 || (p.mana < d.cost && !this.A(p, 'blood'))) return; if (p.mana < d.cost) { p.hp = Math.max(1, p.hp - (d.cost - p.mana) * p.mhp * (.055 - this.A(p, 'blood') * .012)); this.f('burst', p.x | 0, p.y | 0, '#ff4a5e', 10); } p.mana = Math.max(0, p.mana - d.cost); p.cds[c.id] = d.cd * UPCD[c.lv] * (1 - Math.min(.5, p.s.cdr));
    p.disc.push(di); this.drawTo(p, slot); p.priv = 1; this.f('cast', p.i, c.id);
    d.fx.forEach(e => this.cast(p, d, c.lv, e)); this.inc(p, 'cards'); this.count('cards'); if (p.aw) { const l = Math.min(170, Math.hypot(p.ax - p.x, p.ay - p.y) || 1); this.awCard(p, d, c, clamp(p.x + Math.cos(p.aim) * l, 18, PW - 18), clamp(p.y + Math.sin(p.aim) * l, 18, PH - 18)); }
    if (p.s.echo && !d.ult && Math.random() < p.s.echo) { this.f('txt', p.x | 0, p.y - 24 | 0, '메아리!', 'arc'); this.after(.3, () => d.fx.forEach(e => !p.dead && this.cast(p, d, c.lv, e))); }
    if (p.s.confetti) for (let i = 0; i < p.s.confetti; i++) this.shoot(p, rnd(6.28), { speed: 220, life: .5, dmg: 9 + this.chapter * 6, r: 4, spr: 'cardp', elem: pick(['fire', 'ice', 'bolt']) });
  }
  cast(p, card, lv, fx) {
    const m = UPMUL[lv], e = { elem: card.elem, ...fx }; if (e.dmg) e.dmg *= m * [1, 1, 1.2, 1.35][this.A(p, 'blood')]; if (e.f === 'heal' || e.f === 'shield') e.amt *= m; if (e.heal) e.heal *= m;
    const go = () => {
      if (p.dead) return;
      const dist = Math.min(170, Math.hypot(p.ax - p.x, p.ay - p.y) || 1), ax = clamp(p.x + Math.cos(p.aim) * dist, 18, PW - 18), ay = clamp(p.y + Math.sin(p.aim) * dist, 18, PH - 18), who = e.who === 'party' ? this.live() : [p];
      switch (e.f) {
        case 'slash': this.slash(p, e); break;
        case 'nova': this.nova(p, e); break;
        case 'proj': for (let i = 0; i < e.n; i++) this.shoot(p, p.aim + (e.off || 0) + (e.ring ? i / e.n * TAU : e.n > 1 ? (i / (e.n - 1) - .5) * e.spread : 0), e); this.f('snd', 'orb'); break;
        case 'dash': { const len = e.aim ? Math.min(e.dist, dist) : e.dist, t = Math.max(.08, len / 520); p.dash = { vx: Math.cos(p.aim) * len / t, vy: Math.sin(p.aim) * len / t, t, dmg: e.dmg, r: e.r, elem: e.elem, kb: e.kb, hit: new Set() }; p.inv = Math.max(p.inv, t + .15); this.f('snd', 'dash'); break; }
        case 'chain': { const seen = new Set(); let from = p; for (let i = 0; i < e.n; i++) { let q = i ? this.near(from.x, from.y, e.range, seen) : this.near(ax, ay, 60) || this.near(p.x, p.y, 190); if (!q && e.again) { seen.clear(); q = this.near(from.x, from.y, e.range, seen); } if (!q) break; seen.add(q.id); this.f(e.elem === 'bolt' ? 'bolt' : 'link', from.x | 0, from.y | 0, q.x | 0, q.y | 0); const pos = { x: q.x, y: q.y }; this.hit(q, e.dmg, { p, elem: e.elem, ang: ANG(from, q), kb: 30 }); from = pos; } this.f('snd', 'zap'); break; }
        case 'strike': for (let i = 0; i < (e.n || 1); i++) this.after(.001 + i * (e.gap || 0), () => { let x = ax, y = ay; const q = e.seek && this.enemies.length ? pick(this.enemies) : null; if (q) { x = q.x; y = q.y; } else if (e.scatter && i) { x += rnd(e.scatter, -e.scatter); y += rnd(e.scatter, -e.scatter); } this.strikes.push({ id: this.id(), x, y, r: e.r, t: e.delay, dur: e.delay, dmg: e.dmg, p, elem: e.elem }); }); break;
        case 'zone': this.zones.push({ id: this.id(), x: e.at === 'aim' ? ax : p.x, y: e.at === 'aim' ? ay : p.y, r: e.r, t: e.dur, dur: e.dur, tick: e.tick, acc: 0, dmg: e.dmg, heal: e.heal, slow: e.slow, pull: e.pull, wall: e.wall, look: e.look, elem: e.elem, p }); this.f('snd', 'nova'); break;
        case 'trap': for (let i = 0; i < e.n; i++) { const a = p.aim + (e.n > 1 ? i / e.n * TAU : 0), d = e.n > 1 ? rnd(28, 14) * Math.sqrt(e.n) * .75 : 0; if (this.traps.length > 24) this.traps.shift(); this.traps.push({ id: this.id(), x: clamp((e.n > 1 ? ax : p.x) + Math.cos(a) * d, 20, PW - 20), y: clamp((e.n > 1 ? ay : p.y) + Math.sin(a) * d, 20, PH - 20), arm: .4, t: 25, e, p }); } this.f('snd', 'use'); break;
        case 'heal': if (e.who === 'lowest') { const q = this.live().sort((a, b) => a.hp / a.mhp - b.hp / b.mhp)[0]; if (q) { this.heal(q, e.amt, p); this.f('ring', q.x | 0, q.y | 0, 18, '#a8f0b0'); } } else for (const q of who) this.heal(q, e.amt, p); this.f('snd', 'heal'); break;
        case 'shield': for (const q of who) this.shieldUp(q, e.amt); this.f('snd', 'shield'); break;
        case 'buff': for (const q of who) { this.buff(q, e.k, e.v, e.dur, p); this.f('ring', q.x | 0, q.y | 0, 14, ELEM[e.elem][1]); q.priv = 1; } this.f('snd', 'buff'); break;
        case 'taunt': this.f('nova', p.x | 0, p.y | 0, e.r, 'smash'); for (const q of this.enemies) if (D(q, p) < e.r) { q.tp = p; q.tpT = this.time + e.dur; } this.f('snd', 'roar'); break;
        case 'mana': for (const q of who) q.mana = Math.min(q.mm, q.mana + e.amt); break;
        case 'cdcut': for (const q of this.live()) { for (const k in q.cds) if (q !== p || k !== 'chr2') q.cds[k] -= e.amt; this.f('ring', q.x | 0, q.y | 0, 18, '#c79cff'); } this.f('snd', 'buff'); break;
        case 'pain': p.hp = Math.max(1, p.hp - e.amt); break;
        case 'summon': for (let i = 0; i < e.n; i++) this.summons.push({ id: this.id(), kind: e.kind, x: p.x + rnd(16, -16), y: p.y + rnd(16, -16), t: e.dur, cd: .5, dmg: e.dmg * (1 + p.s.summon), p, a: rnd(6) }); { const own = this.summons.filter(s => s.p === p); if (own.length > 6) this.summons.splice(this.summons.indexOf(own[0]), 1); } this.f('snd', 'buff'); break;
        case 'feast': for (const s of this.summons) if (s.p === p) { s.t += e.amt; this.nova(p, { r: 60, dmg: 32 * m, elem: 'arc' }, s.x, s.y); } break;
      }
    };
    const n = e.burst || 1; for (let i = 0; i < n; i++) { const t = (e.delay && e.f !== 'strike' ? e.delay : 0) + i * (e.gap || 0); if (t > 0) this.after(t, go); else go(); }
  }
  // ---------- 매 프레임 처리 ----------
  tickBullets(dt) {
    const room = this.room(), walls = this.zones.filter(z => z.wall), slows = this.zones.filter(z => z.slow && !z.foe);
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i]; if (!b) continue; let dead = false, k = 1; // 보스가 죽으면 목록이 비워질 수 있음
      if (b.foe) { for (const z of slows) if (Math.hypot(z.x - b.x, z.y - b.y) < z.r) k = 1 - z.slow; for (const z of walls) if (Math.hypot(z.x - b.x, z.y - b.y) < z.r) dead = true; }
      if (b.homing) { const q = b.foe ? this.target(b) : this.near(b.x, b.y, 90, b.hits); if (q) { const s = Math.hypot(b.vx, b.vy), a = Math.atan2(b.vy, b.vx); let da = Math.atan2(q.y - b.y, q.x - b.x) - a; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; const na = a + clamp(da, -(b.foe ? 1.1 : 5) * dt, (b.foe ? 1.1 : 5) * dt); b.vx = Math.cos(na) * s; b.vy = Math.sin(na) * s; } }
      b.x += b.vx * dt * k; b.y += b.vy * dt * k; b.t -= dt * k;
      const end = () => { if (b.boom) { this.f('nova', b.x | 0, b.y | 0, b.boom, b.elem); this.f('snd', 'boom'); for (const e of [...this.enemies]) if (!b.hits.has(e.id) && Math.hypot(e.x - b.x, e.y - b.y) < b.boom + e.r) this.hit(e, b.dmg, { p: b.p, elem: b.elem, kb: 60, ang: Math.atan2(e.y - b.y, e.x - b.x) }); } dead = true; };
      if (!dead) { const o = this.objs.find(o => o.k !== 'totem' && Math.hypot(o.x - b.x, o.y - b.y) < b.r + o.r); if (o) { this.burstObj(o, b.foe ? null : b.p); if (!(b.pierce > 0)) end(); } }
      if (!dead && (b.t <= 0 || solid(room, b.x, b.y))) { if (!b.foe) this.crack(b.x + b.vx * dt, b.y + b.vy * dt); end(); }
      if (!dead && b.foe) { for (const p of this.live()) if (Math.hypot(p.x - b.x, p.y - b.y) < b.r + 5 && !(p.dash || p.inv > 0)) { this.hurt(p, b.dmg, b.src); if (b.slow) this.buff(p, 'spd', -.3, 1); dead = true; break; } }
      else if (!dead) {
        for (const e of [...this.enemies]) {
          const last = b.hits.get(e.id); if (last != null && !(b.rehit && this.time - last > b.rehit)) continue; if (Math.hypot(e.x - b.x, e.y - b.y) > b.r + e.r) continue;
          b.hits.set(e.id, this.time); this.hit(e, b.dmg, { p: b.p, elem: b.elem, aw: b.aw, sp: b.sp, kb: b.kb, ang: Math.atan2(b.vy, b.vx), basic: b.basic, freeze: b.freeze, steal: b.steal }); if (b.boom) { end(); break; } if (b.pierce-- <= 0) { dead = true; break; }
        }
        if (!dead && b.p.s) this.friendly(b.p, q => Math.hypot(q.x - b.x, q.y - b.y) < b.r + 5, b.dmg, Math.atan2(b.vy, b.vx), b.kb);
      }
      if (dead) { const k = this.bullets.indexOf(b); if (k >= 0) this.bullets.splice(k, 1); }
    }
  }
  tickZones(dt) {
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i]; if (!z) continue; z.acc += dt; if (z.look === 'sumo') continue; if (z.pull) for (const e of this.enemies) if (!e.boss && Math.hypot(e.x - z.x, e.y - z.y) < z.r + 30) { const a = Math.atan2(z.y - e.y, z.x - e.x); moveIn(this.room(), e, Math.cos(a) * 95 * dt, Math.sin(a) * 95 * dt, 5); }
      if (z.acc >= z.tick) { z.acc -= z.tick; if (z.foe) { for (const p of this.live()) if (Math.hypot(p.x - z.x, p.y - z.y) < z.r && z.dmg) this.hurt(p, z.dmg, null); } else { if (z.dmg) for (const e of [...this.enemies]) if (Math.hypot(e.x - z.x, e.y - z.y) < z.r + e.r) this.hit(e, z.dmg, { p: z.p, elem: z.elem, aw: z.aw }); if (z.heal) for (const p of this.live()) if (Math.hypot(p.x - z.x, p.y - z.y) < z.r) this.heal(p, z.heal, z.p); } }
      if ((z.t -= dt) <= 0) { const k = this.zones.indexOf(z); if (k >= 0) this.zones.splice(k, 1); }
    }
    for (const s of [...this.strikes]) {
      if ((s.t -= dt) > 0) continue; const k = this.strikes.indexOf(s); if (k < 0) continue; this.strikes.splice(k, 1);
      if (s.line) { if (!s.dmg) continue; // 돌진 예고선은 피해 없음
        this.f('beam', s.x | 0, s.y | 0, Math.round(s.ang * 100), s.line, s.r); for (const p of this.live()) { const dx = p.x - s.x, dy = p.y - s.y, u = dx * Math.cos(s.ang) + dy * Math.sin(s.ang), v = Math.abs(-dx * Math.sin(s.ang) + dy * Math.cos(s.ang)); if (u > -6 && u < s.line && v < s.r + 4) this.hurt(p, s.dmg, null); } this.f('snd', 'zap'); continue; }
      if (s.foe) { this.bump(s.x, s.y, s.r); this.f('nova', s.x | 0, s.y | 0, s.r, s.elem || 'smash'); this.f('snd', 'boom'); for (const p of this.live()) if (Math.hypot(p.x - s.x, p.y - s.y) < s.r + 3) this.hurt(p, s.dmg, null); if (s.pool) this.zones.push({ id: this.id(), look: this.bi === 5 ? 'poison' : 'lava', x: s.x, y: s.y, r: s.r * .8, t: 5, dur: 5, tick: .5, acc: 0, dmg: s.dmg * .4, foe: 1 }); }
      else { this.nova(s.p, { r: s.r, dmg: s.dmg, elem: s.elem, kb: 70, aw: s.aw }, s.x, s.y); if (s.chain) { let f = s; const seen = new Set(); for (let i = 0; i < 4; i++) { const q = this.near(f.x, f.y, 130, seen); if (!q) break; seen.add(q.id); this.f('bolt', f.x | 0, f.y | 0, q.x | 0, q.y | 0); f = { x: q.x, y: q.y }; this.hit(q, s.dmg * .6, { p: s.p, elem: 'bolt', aw: 1 }); } } }
    }
    for (let i = this.traps.length - 1; i >= 0; i--) { const t = this.traps[i]; t.arm -= dt; t.t -= dt; if (t.arm <= 0 && this.enemies.some(e => D(e, t) < e.r + 10)) { this.traps.splice(i, 1); this.nova(t.p, { ...t.e, f: 0, kb: 0 }, t.x, t.y); } else if (t.t <= 0) this.traps.splice(i, 1); }
  }
  tickPickups(dt) {
    const ps = this.live();
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const u = this.pickups[i]; let q = null, bd = u.pull ? 999 : u.still ? 14 : 34; for (const p of ps) { if (p.mgOut) continue; const d = D(p, u); if (d < bd) { bd = d; q = p; } }
      if (u.life && (u.life -= dt) <= 0) { this.pickups.splice(i, 1); continue; }
      if (u.vx) { moveIn(this.room(), u, u.vx * dt, u.vy * dt, 3); u.vx *= Math.exp(-5 * dt); u.vy *= Math.exp(-5 * dt); }
      if (!q) continue; if (bd > 11) { if (!u.still) { const a = ANG(u, q), s = u.pull ? 260 : 130; u.x += Math.cos(a) * s * dt; u.y += Math.sin(a) * s * dt; } continue; }
      this.pickups.splice(i, 1); this.f('snd', u.k === 'heart' ? 'heal' : 'pick'); if (u.k === 'coin') { this.addGold(q, 4 + this.chapter * 2); this.inc(q, 'coins'); this.awCoin(q); } if (u.k === 'heart') this.heal(q, 14 + this.chapter * 4); if (u.k === 'mcoin') q.mgS++; if (u.k === 'bag') { this.addGold(q, 30); this.f('n', q.x | 0, q.y - 14 | 0, 30, 'g'); }
    }
  }
  tickSummons(dt) {
    for (let i = this.summons.length - 1; i >= 0; i--) {
      const s = this.summons[i], p = s.p; s.cd -= dt; s.a += dt * 1.6; if ((s.t -= dt) <= 0 || !p.on) { this.f('burst', s.x | 0, s.y | 0, '#c79cff', 6); this.summons.splice(i, 1); continue; }
      const mel = { golem: [78, 1, 18, 80], clone: [130, .45, 14, 20], mech: [70, 1.1, 40, 200] }[s.kind], e = this.near(s.x, s.y, mel ? 170 : 190);
      if (s.kind === 'turret') { if (e && s.cd <= 0) { s.cd = .42; const a = ANG(s, e); this.bullets.push({ id: this.id(), x: s.x + Math.cos(a) * 8, y: s.y + Math.sin(a) * 8, vx: Math.cos(a) * 320, vy: Math.sin(a) * 320, r: 4, t: .8, dmg: s.dmg, spr: 'bolt2', p, elem: 'phys', pierce: 0, hits: new Map(), kb: 20 }); this.f('snd', 'gun'); } continue; }
      if (mel) { const g = e || p, d = D(g, s); if (d > (e ? e.r + 10 : 28)) moveIn(this.room(), s, Math.cos(ANG(s, g)) * mel[0] * dt, Math.sin(ANG(s, g)) * mel[0] * dt, 6); if (e && d < e.r + 18 && s.cd <= 0) { s.cd = mel[1]; if (s.kind === 'mech') this.nova(p, { r: 46, dmg: s.dmg, elem: 'smash', kb: mel[3], nf: 1 }, e.x, e.y); else this.hit(e, s.dmg, { p, elem: s.kind === 'clone' ? 'phys' : 'smash', kb: mel[3], ang: ANG(s, e) }); this.f('burst', e.x | 0, e.y | 0, '#ffb45c', 6); if (!e.boss) { e.tp = null; } } }
      else { const big = s.kind === 'dragon', R = big ? 34 : 24, k = 1 - Math.exp(-4 * dt); s.x += (p.x + Math.cos(s.a + s.id) * R - s.x) * k; s.y += (p.y - 8 + Math.sin(s.a + s.id) * R * .7 - s.y) * k; if (e && s.cd <= 0) { s.cd = big ? 1.1 : .75; const a = ANG(s, e); this.bullets.push({ id: this.id(), x: s.x, y: s.y, vx: Math.cos(a) * 230, vy: Math.sin(a) * 230, r: big ? 8 : 4, t: 1, dmg: s.dmg, spr: big ? 'fire' : 'orb', p, elem: big ? 'fire' : 'arc', pierce: 0, hits: new Map(), boom: big ? 44 : 0, kb: 20 }); } }
    }
  }
}
