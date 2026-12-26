// 방마다 다른 목표: 점령, 버티기, 둥지 파괴, 수레 호위, 현상범, 도둑 추격
import { CHAPTERS, ENEMIES, GOALS } from './data.js';
import { PW, PH, CX, CY, rnd, ri, pick, shuffle, clamp } from './map.js';
const SPOTS = [[CX - 150, CY], [CX + 150, CY], [CX, CY - 78], [CX, CY + 78], [CX, CY]];

export class Goals {
  goalFor(type) {
    if (type === 'elite') return 'kill'; const last = this.goals || []; if (this.chapter === 0 && this.zone < 1) return 'kill';
    const L = shuffle(Object.keys(GOALS).filter(k => !last.slice(-3).includes(k) && (k !== 'thief' || type !== 'curse'))); return type === 'gold' && L.includes('thief') && Math.random() < .6 ? 'thief' : L[0];
  }
  startGoal(r) {
    const k = r.goal, n = Math.max(1, this.on().length); this.goal = null; if (r.kind !== 'fight' || !k || k === 'kill') return; (this.goals ||= []).push(k); const g = this.goal = { k, v: 0, n: 1, s: 0, x: CX, y: CY, r: 0, sp: 1, t: 0 };
    if (k === 'hold') { g.n = 3; g.r = 40; g.at = shuffle([...SPOTS]).slice(0, 3); [g.x, g.y] = g.at[0]; } if (k === 'horde') g.n = 22 + this.chapter * 2; if (k === 'cart') { g.x = 52; g.y = CY; g.r = 52; g.n = 100; }
    if (k === 'nest') { g.n = 3; for (const [x, y] of shuffle(SPOTS.slice(0, 4)).slice(0, 3)) this.spawn('nest', x, y, .5); } if (k === 'thief') { g.n = 2 + n; g.t = 24; for (let i = 0; i < g.n; i++) this.spawn('thief', ...this.spot(90), .5 + i * .15); }
    if (k === 'bounty') { const f = pick(CHAPTERS[this.chapter].foes.filter(k => ENEMIES[k].cost >= 2)); this.spawn(f, CX, 70, .8, 'cap'); }
  }
  crowd(r) { // 목표 방에서 계속 밀려오는 적: 한 번에 나오는 양은 많고 하나하나는 약함
    const g = this.goal, n = Math.max(1, this.on().length), ch = CHAPTERS[this.chapter], horde = g.k === 'horde', small = ch.foes.filter(k => ENEMIES[k].cost <= (horde ? 2 : 3)); const base = { hold: 5, cart: 5, nest: 3, bounty: 5, thief: 2, horde: 11 }[g.k], cap = Math.min(30, Math.round((base + this.chapter + this.dep() * .6) * (.6 + .4 * n)));
    const live = this.enemies.filter(e => e.k !== 'nest' && e.k !== 'thief' && !e.cap).length + (this.pendSpawn || 0); if (live >= cap) return; let c = Math.min(cap - live, horde ? 6 : 3); g.kinds ||= shuffle([...small]).slice(0, 3); while (c--) { const [x, y] = this.spot(horde ? 80 : 95); this.spawn(pick(g.kinds), x, y, .55 + rnd(.3), 'weak'); }
  }
  tickGoal(dt, r) {
    const g = this.goal, L = this.live(); if (!L.length) return;
    if (g.s) { if ((g.e -= dt) <= 0) { g.e = .07; const e = this.enemies.find(e => !e.nem); if (!e && this.enemies.length) return; if (e) { this.f('burst', e.x | 0, e.y | 0, '#ffe08a', 10); this.kill(e, L[0], { aw: 1 }); } else if (!this.pendSpawn) this.clearRoom(r); } return; }
    if ((g.sp -= dt) <= 0) { g.sp = g.k === 'horde' ? .8 : 1.5; this.crowd(r); }
    const near = L.filter(p => Math.hypot(p.x - g.x, p.y - g.y) < g.r).length;
    if (g.k === 'hold') { if (near) g.v += dt * (.16 + .05 * near) * (this.on().length < 2 ? 1.15 : 1); const i = Math.floor(g.v); if (g.v >= g.n) this.winGoal(); else if (i !== (g.i || 0)) { g.i = i; this.nova(L[0], { r: 90, dmg: 26 + this.chapter * 20, elem: 'holy', kb: 160, nf: 1 }, g.x, g.y); [g.x, g.y] = g.at[i]; this.f('ring', g.x, g.y, 60, '#ffe08a'); this.f('txt', g.x, g.y - 20, '다음 수호석!', 'holy'); } }
    else if (g.k === 'horde') { g.v += dt; if (g.v >= g.n) this.winGoal(); }
    else if (g.k === 'cart') { if (near) { g.x += dt * (20 + near * 4); g.v = (g.x - 52) / (PW - 104) * 100; } if (g.v >= 100) { for (const p of this.on()) this.addGold(p, 18 + this.chapter * 6); this.winGoal(); } }
    else if (g.k === 'nest') { if (!this.pendSpawn || g.up) { const c = this.enemies.filter(e => e.k === 'nest').length; if (c) g.up = 1; if (g.up) { g.v = 3 - c; if (!c) this.winGoal(); } } }
    else if (g.k === 'bounty') { const e = this.enemies.find(e => e.cap); if (e) { g.up = 1; g.v = 1 - e.hp / e.mhp; } else if (g.up) this.winGoal(); }
    else if (g.k === 'thief') { g.t -= dt; const c = this.enemies.filter(e => e.k === 'thief').length; if (c) g.up = 1; if (g.up) { g.v = g.n - c; if (!c) this.winGoal(); else if (g.t <= 0) { for (const e of this.enemies.filter(e => e.k === 'thief')) { this.f('burst', e.x | 0, e.y | 0, '#c0b8d8', 12); this.enemies.splice(this.enemies.indexOf(e), 1); } this.say(`도둑 ${c}마리가 달아났어요.`); this.winGoal(); } } }
  }
  winGoal() { const g = this.goal; g.s = 1; g.v = Math.min(g.n, g.v); g.e = .35; this.bullets = this.bullets.filter(b => !b.foe); this.strikes = this.strikes.filter(s => !s.foe); this.f('goal', g.k); this.f('snd', 'win'); this.charge(6); for (const p of this.on()) this.inc(p, 'goal'); }
  snapGoal() { const g = this.goal, R = Math.round; return [g.k, R(g.v * 100) / 100, g.n, g.s, R(g.x), R(g.y), g.r, g.k === 'thief' ? Math.max(0, Math.ceil(g.t)) : 0]; }
}
