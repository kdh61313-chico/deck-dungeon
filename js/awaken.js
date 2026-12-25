// 각성: 싸우는 방식 자체를 바꾸는 힘. 같은 것을 다시 고르면 단계가 오르고, 짝이 맞으면 공명합니다
import { AWK, RESO, CARDS, ELEM, TAU } from './data.js';
import { PW, PH, rnd, pick, shuffle, clamp } from './map.js';
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export class Awaken {
  A(p, k) { return p?.aw?.[k] || 0; }
  R(p, k) { const r = RESO[k]; return !!(p?.aw && p.aw[r.a] && p.aw[r.b]); }
  awD(p, m = 1) { return (13 + this.chapter * 12) * m; }
  queueAw(p, title = '각성') {
    const own = Object.keys(p.aw).filter(k => p.aw[k] < 3), fresh = Object.keys(AWK).filter(k => !p.aw[k]), mate = fresh.filter(k => Object.values(RESO).some(r => (r.a === k && p.aw[r.b]) || (r.b === k && p.aw[r.a])));
    const L = shuffle([...fresh, ...mate, ...own, ...own]).filter((k, i, a) => a.indexOf(k) === i).slice(0, 3); if (L.length) p.pend.push({ id: this.id(), kind: 'aw', title, text: Object.keys(p.aw).length ? '같은 힘을 다시 고르면 단계가 올라요. 짝이 맞으면 공명해요.' : '이번 판의 싸우는 방식을 정해요.', opts: L.map(k => ({ w: k, lv: (p.aw[k] || 0) + 1 })) }); p.priv = 1;
  }
  addAw(p, k) {
    const had = Object.keys(RESO).filter(r => this.R(p, r)); p.aw[k] = Math.min(3, (p.aw[k] || 0) + 1); this.calc(p); this.f('awake', p.i, k, p.aw[k]); this.f('snd', 'win'); this.inc(p, 'aw');
    for (const r in RESO) if (!had.includes(r) && this.R(p, r)) { this.inc(p, 'reso'); this.after(.6, () => this.f('reso', p.i, r)); this.say(`${p.name} 님의 공명: ${RESO[r].name}! ${RESO[r].desc}`); }
  }
  awStat(p, add) { const g = this.A(p, 'giant'); if (g) add({ size: .15 + g * .15, atk: .08 + g * .07, hp: .1 + g * .12, spd: -.06 }); const d = this.A(p, 'dash'); if (d) add({ spd: .08 + d * .07 }); }
  tickAw(p, dt) {
    if (!p.aw || p.dead || p.held != null) return; const T = p.awT ||= {}, on = this.room().active && this.enemies.length, every = (k, s) => { if ((T[k] = (T[k] ?? s * .5) - dt) > 0) return false; T[k] = s; return true; };
    let l = this.A(p, 'orbit'); if (l && on) { const n = 1 + l, big = this.R(p, 'blade'), R0 = big ? 52 : 38, r = big ? 15 : 9; T.h ||= {}; for (let i = 0; i < n; i++) { const a = this.time * 3.4 + i / n * TAU, x = p.x + Math.cos(a) * R0, y = p.y - 2 + Math.sin(a) * R0 * .8; for (const e of [...this.enemies]) if (Math.hypot(e.x - x, e.y - y) < r + e.r && (T.h[e.id] || 0) < this.time) { T.h[e.id] = this.time + .38; this.hit(e, this.awD(p, (big ? 1.25 : .62) * (.85 + l * .15)), { p, elem: 'phys', aw: 1, kb: 45, ang: a }); } } }
    l = this.A(p, 'trail'); if (l && on && Math.hypot(p.vx, p.vy) > 30 && every('trail', .16)) { const hot = this.R(p, 'whirl'); this.zones.push({ id: this.id(), look: 'lava', x: p.x, y: p.y + 4, r: 12 + l * 3, t: 1 + l * .5, dur: 1 + l * .5, tick: .4, acc: .2, dmg: this.awD(p, (.3 + l * .1) * (hot ? 1.5 : 1)), elem: 'fire', p, aw: 1 }); }
    l = this.A(p, 'meteor'); if (l && on && every('meteor', 4.2 - l * .8)) { for (let i = 0; i < l; i++) this.after(.01 + i * .16, () => { const e = pick(this.enemies); if (e) this.strikes.push({ id: this.id(), x: e.x, y: e.y, r: 34 + l * 4, t: .45, dur: .45, dmg: this.awD(p, 1.5), p, elem: this.R(p, 'wrath') ? 'bolt' : 'fire', aw: 1, chain: this.R(p, 'wrath') }); }); }
    l = this.A(p, 'charge'); if (l) { if (p.in.fire) T.c = Math.max(0, (T.c || 0) - dt * .2); else T.c = Math.min(1, (T.c || 0) + dt / (1.5 - l * .2)); if (T.c >= 1 && !p.chg) { p.chg = 1; this.f('ring', p.x | 0, p.y | 0, 16, '#ffd84a'); } }
    l = this.A(p, 'dash'); if (l && on && Math.hypot(p.vx, p.vy) > 60) for (const e of [...this.enemies]) if (D(e, p) < 13 + e.r && ((T.d ||= {})[e.id] || 0) < this.time) { T.d[e.id] = this.time + .6; this.hit(e, this.awD(p, .9 + l * .35), { p, elem: 'smash', aw: 1, kb: 170, ang: Math.atan2(e.y - p.y, e.x - p.x) }); if (this.R(p, 'comet')) p.chg = 1; p.inv = Math.max(p.inv, .25); }
    if (p.cmb && (T.cb = (T.cb || 0) - dt) <= 0) { p.cmb = 0; }
  }
  awBasic(p, dmg) { // 기본 공격 피해 배율
    let m = 1; const c = this.A(p, 'charge'); if (c && p.chg && !p.chgU) { p.chgU = 1; p.awT.c = 0; this.f('txt', p.x | 0, p.y - 24 | 0, '일격!', 'smash'); this.after(.4, () => { p.chg = 0; p.chgU = 0; }); const x = p.x + Math.cos(p.aim) * 34, y = p.y + Math.sin(p.aim) * 34; this.nova(p, { r: 40 + c * 10, dmg: this.awD(p, 2 + c), elem: 'smash', kb: 150, nf: 1, aw: 1 }, x, y); } return m;
  }
  awHit(e, d, p, o) {
    const l = this.A(p, 'storm'); if (l && o.basic && (p.stC = (p.stC || 0) + 1) >= 7 - l) { p.stC = 0; let from = p; const seen = new Set(); for (let i = 0; i < 2 + l * 2; i++) { const q = i ? this.near(from.x, from.y, 120, seen) : e; if (!q) break; seen.add(q.id); this.f('bolt', from.x | 0, from.y | 0, q.x | 0, q.y | 0); const pos = { x: q.x, y: q.y }; if (q.hp > 0) this.hit(q, this.awD(p, .95), { p, elem: 'bolt', aw: 1 }); from = pos; } this.f('snd', 'zap'); }
  }
  awKill(e, p, o) {
    let l = this.A(p, 'spirit'); if (l && !o.sp) { const n = 1 + l + (this.R(p, 'greed') ? 2 : 0); for (let i = 0; i < n; i++) this.bullets.length < 200 && this.bullets.push({ id: this.id(), x: e.x, y: e.y, vx: Math.cos(i / n * TAU) * 190, vy: Math.sin(i / n * TAU) * 190, r: 5, t: 1.3, dmg: this.awD(p, .8), spr: 'orb', p, elem: 'arc', pierce: 0, hits: new Map([[e.id, 1e9]]), homing: 1, kb: 20, sp: 1, aw: 1, steal: this.R(p, 'greed') ? 1 : 0 }); }
    l = this.A(p, 'combo'); if (l) { p.cmb = Math.min(8 + l * 4, (p.cmb || 0) + 1); (p.awT ||= {}).cb = 5; }
  }
  awCard(p, d, c, ax, ay) {
    const echo = (txt, cd) => { this.f('txt', p.x | 0, p.y - 26 | 0, txt, 'arc'); this.after(.22, () => !p.dead && cd.fx.forEach(e => this.cast(p, cd, c.lv, e))); };
    let l = this.A(p, 'twin'); if (l && (p.twC = (p.twC || 0) + 1) >= 5 - l) { p.twC = 0; echo('한 번 더!', d); }
    l = this.A(p, 'dice'); if (l && !d.ult && Math.random() < (.15 + l * .13) * (this.R(p, 'jackpot') ? 1.8 : 1)) { const k = pick(Object.keys(CARDS).filter(k => !CARDS[k].ult && !CARDS[k].curse && k !== d.id)); echo(`주사위: ${CARDS[k].name}!`, CARDS[k]); }
    l = this.A(p, 'vortex'); if (l) this.zones.push({ id: this.id(), look: this.R(p, 'whirl') ? 'lava' : 'time', x: ax, y: ay, r: 42 + l * 12, t: 1.1 + l * .3, dur: 1.1 + l * .3, tick: .35, acc: 0, dmg: this.awD(p, .22 + l * .08), pull: 1, elem: this.R(p, 'whirl') ? 'fire' : 'wind', p, aw: 1 });
  }
  awDodge(p, x, y) {
    const l = this.A(p, 'clone'); if (l) { const ice = this.R(p, 'mirror'); this.summons.push({ id: this.id(), kind: 'clone', x, y, t: .7, cd: 9, dmg: 0, p, a: 0 }); for (const e of this.enemies) if (Math.hypot(e.x - x, e.y - y) < 130) { e.tp = { x, y, on: 1, buffs: [], dead: false, fake: 1, vx: 0, vy: 0 }; e.tpT = this.time + .7; } this.after(.65, () => this.nova(p, { r: 46 + l * 12, dmg: this.awD(p, 1.5 + l * .6), elem: ice ? 'ice' : 'arc', freeze: ice ? 1.6 : 0, kb: 110, nf: 1, aw: 1 }, x, y)); }
  }
  awHurt(p) {
    const l = this.A(p, 'frost'); if (l && (p.frT || 0) < this.time) { p.frT = this.time + 5 - l; this.nova(p, { r: 60 + l * 16, dmg: this.awD(p, 1.1), elem: 'ice', freeze: .9 + l * .4, nf: 1, aw: 1 }); this.shieldUp(p, 6 + l * 6 + this.chapter * 5); }
    if (p.cmb && !(this.R(p, 'fury') && p.hp < p.mhp * .6)) p.cmb = Math.floor(p.cmb / 2);
  }
  awCoin(p) { const l = this.A(p, 'midas'), e = l && this.near(p.x, p.y, 220); if (e) for (let i = 0; i < l; i++) this.shoot(p, Math.atan2(e.y - p.y, e.x - p.x) + (i - (l - 1) / 2) * .25, { speed: 260, life: .9, dmg: this.awD(p, 1.1), r: 5, spr: 'cardp', elem: 'holy', homing: 1, pierce: 1 }); }
}
