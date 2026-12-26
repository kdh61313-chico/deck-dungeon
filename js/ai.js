// 적과 보스의 행동
import { ENEMIES, TAU, CHAPTERS } from './data.js';
import { T, W, H, PW, PH, CX, CY, tileAt, beltDir, solid, moveIn, losClear, flow, rnd, ri, pick, clamp } from './map.js';
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), ANG = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);

export class AI {
  target(e) {
    if (e.tp && e.tpT > this.time && !e.tp.dead && e.tp.on) return e.tp;
    let ps = this.live(); const vis = ps.filter(p => !p.buffs.some(b => b.k === 'stealth')); if (vis.length) ps = vis;
    let b = null, bd = 1e9; for (const p of ps) { const d = Math.hypot(p.x - e.x, p.y - e.y); if (d < bd) { bd = d; b = p; } } return b;
  }
  fire(e, a, s, o = {}) { if (this.bullets.length < 260) this.bullets.push({ id: this.id(), x: e.x + Math.cos(a) * e.r, y: e.y + Math.sin(a) * e.r, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: o.r || 4, t: o.t || 4, dmg: o.dmg || e.dmg, spr: o.spr || ['eice', 'efire', 'elight', 'estar', 'eice', 'espore', 'ecog'][this.bi], foe: 1, src: e, homing: o.homing, slow: o.slow }); }
  ring(e, n, s, off = 0, o) { for (let i = 0; i < n; i++) this.fire(e, off + i / n * TAU, s, o); }
  warn(x, y, r, t, dmg, o = {}) { this.strikes.push({ id: this.id(), x: clamp(x, 10, PW - 10), y: clamp(y, 10, PH - 10), r, t, dur: t, dmg, foe: 1, elem: ['ice', 'fire', 'holy', 'arc', 'ice', 'wind', 'smash'][this.bi], ...o }); }
  tickEnemies(dt) {
    if (!this.enemies.length) return; const room = this.room();
    if (!((this.flowT -= dt) > 0) || this.flowR !== room) { this.flowT = .25; this.flowR = room; this.fmap = flow(room, this.live()); }
    for (const e of [...this.enemies]) {
      if (e.hp <= 0) continue; const st = e.st;
      if (!e.boss) { // 벽에 끼거나 오래 숨어 있으면 가까운 빈 곳으로 옮겨 방이 안 끝나는 일을 막음
        if (e.hp !== e.lhp) { e.lhp = e.hp; e.lt = this.time; } const inWall = ENEMIES[e.k].ai !== 'fly' && solid(room, e.x, e.y);
        if ((inWall || this.time - e.lt > 25) && e.k !== 'nest') { const [x, y] = this.spot(60); e.x = x; e.y = y; e.lt = this.time; this.f('burst', x | 0, y | 0, '#ffffff', 6); }
      }
      if (st.burn > 0) { e.bt = (e.bt || 0) + dt; if (e.bt > .5) { e.bt = 0; e.hp -= 3 + this.chapter * 2; this.f('n', e.x | 0, e.y - e.r - 4 | 0, 3 + this.chapter * 2, 'fire'); if (e.hp <= 0) { this.kill(e, e.burnP, {}); continue; } } }
      for (const k in st) if (st[k] > 0) st[k] -= dt;
      if (Math.abs(e.kx) + Math.abs(e.ky) > 5) { moveIn(room, e, e.kx * dt, e.ky * dt, Math.min(e.r, 7)); const k = Math.exp(-7 * dt); e.kx *= k; e.ky *= k; } else e.kx = e.ky = 0;
      if (st.freeze > 0) { e.vx = e.vy = 0; continue; }
      let slow = st.ice > 0 ? (e.boss ? .85 : .65) : 1; if (st.slow > 0) slow *= .55; for (const z of this.zones) if (z.slow && !z.foe && D(z, e) < z.r) slow *= e.boss ? .65 : 1 - z.slow;
      const d2 = dt * slow, t = this.target(e); if (!t) continue;
      if (e.boss) { this.tickBoss(e, d2, t); if (e.hp <= 0) continue; } else this.act(e, d2, t);
      if (st.root > 0) { e.vx = e.vy = 0; }
      const sp = (this.asc >= 7 ? 1.1 : 1) * (this.cu('haste') ? 1.15 : 1) * (this.mu('giant') && !e.boss ? .75 : 1) * (this.mu('quick') ? 1.25 : 1) * (e.af?.includes('swift') ? 1.4 : 1); if (e.fly || ENEMIES[e.k].ai === 'fly') { e.x = clamp(e.x + e.vx * d2 * sp, 20, PW - 20); e.y = clamp(e.y + e.vy * d2 * sp, 20, PH - 20); } else if (e.vx || e.vy) e.bump = moveIn(room, e, e.vx * d2 * sp, e.vy * d2 * sp, Math.min(e.r, 7));
      if (!e.fly && ENEMIES[e.k].ai !== 'fly' && !e.hid && tileAt(room.g, e.x, e.y + 4) === 'v') moveIn(room, e, beltDir(e.y) * 34 * dt, 0, Math.min(e.r, 7));
      if (!e.boss) for (const q of this.enemies) if (q !== e && !q.boss) { const dx = e.x - q.x, dy = e.y - q.y, d = Math.hypot(dx, dy), m = (e.r + q.r) * .85; if (d < m && d > .01) moveIn(room, e, dx / d * (m - d) * .3, dy / d * (m - d) * .3, Math.min(e.r, 7)); }
      const ai = ENEMIES[e.k].ai; if (!e.hid && ai !== 'bomb' && ai !== 'slam' && ai !== 'flee') for (const p of this.live()) if (D(p, e) < e.r + 5) this.hurt(p, e.dmg * (e.s === 2 || e.boss ? 1 : .8), e);
    }
  }
  chase(e, t, s) { // 벽과 함정을 돌아가는 길 찾기
    const tx = Math.floor(e.x / T), ty = Math.floor(e.y / T), i = ty * W + tx, c = this.fmap[i];
    let a = ANG(e, t);
    if (c > 2 || !losClear(this.room(), e.x, e.y, t.x, t.y)) { let b = c < 0 ? 999 : c, g = null; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = this.fmap[i + dy * W + dx]; if (n >= 0 && n < b && (!dx || !dy || (this.fmap[i + dx] >= 0 && this.fmap[i + dy * W] >= 0))) { b = n; g = [dx, dy]; } } if (g) a = Math.atan2((ty + g[1]) * T + 8 - e.y, (tx + g[0]) * T + 8 - e.x); }
    e.vx = Math.cos(a) * s; e.vy = Math.sin(a) * s;
  }
  act(e, dt, t) {
    const c = ENEMIES[e.k], d = D(e, t), los = () => losClear(this.room(), e.x, e.y, t.x, t.y), room = this.room(); e.t += dt; e.cd -= dt; e.wind = 0; const S = e.run ? 128 : c.spd;
    switch (e.run ? 'flee' : c.ai) {
      case 'burrow': this.aiBurrow(e, dt, t, S); break; case 'roll': this.aiRoll(e, dt, t, S); break;
      case 'nest': e.vx = e.vy = 0; if (e.cd <= 0) { e.cd = 3.2; e.s = 0; if (this.enemies.length < 22) { this.f('burst', e.x | 0, e.y | 0, '#c88bff', 8); this.spawn(pick(CHAPTERS[this.bi].foes.filter(k => ENEMIES[k].cost <= 2)), clamp(e.x + rnd(20, -20), 24, PW - 24), e.y + 14, .3, 'weak'); } } else if (e.cd < .5) e.wind = 1; break;
      case 'flee': { let a = ANG(t, e) + Math.sin(e.t * 1.7 + e.id) * .7; const x = e.x + Math.cos(a) * 34, y = e.y + Math.sin(a) * 34; if (x < 34 || x > PW - 34 || y < 34 || y > PH - 34 || e.bump) { if (!e.tn || e.tn < this.time) { e.tn = this.time + .7; e.ta = Math.atan2(CY - e.y, CX - e.x) + rnd(1.1, -1.1); } } if (e.tn > this.time) a = e.ta; const k = d < 120 ? 1 : .55; e.vx = Math.cos(a) * S * k; e.vy = Math.sin(a) * S * k; this.edge(e); if (d < 20 && t.gold > 4 && (e.stl || 0) < this.time) { e.stl = this.time + 2; t.gold -= 3; t.priv = 1; this.f('n', t.x | 0, t.y - 16 | 0, -3, 'g'); } break; }
      case 'chase': this.chase(e, t, S * (1 + .3 * Math.sin(e.t * 5))); if (c.trail && e.cd <= 0) { e.cd = 1.4; this.zones.push({ id: this.id(), look: 'lava', x: e.x, y: e.y, r: 11, t: 2.6, dur: 2.6, tick: .4, acc: 0, dmg: e.dmg * .6, foe: 1 }); } break;
      case 'fly': { const a = ANG(e, t) + Math.sin(e.t * 2.6 + e.id) * 1.1; e.vx = Math.cos(a) * S; e.vy = Math.sin(a) * S; if (c.shot && e.cd <= 0 && d < 180) { e.cd = 2.6; this.fire(e, ANG(e, t), c.bs); } break; }
      case 'shoot':
        if (e.s === 1) { e.vx = e.vy = 0; e.wind = 1; if ((e.w -= dt) <= 0) { e.s = 0; const a = ANG(e, t); for (let i = 0; i < c.n; i++) this.fire(e, a + (i - (c.n - 1) / 2) * .22, c.bs, c.web ? { slow: 1 } : {}); this.f('snd', 'ebow'); } }
        else { if (d > 135 || !los()) this.chase(e, t, S); else { const a = ANG(e, t) + (d < 80 ? Math.PI : Math.PI / 2 * (e.id % 2 ? 1 : -1)); e.vx = Math.cos(a) * S * .7; e.vy = Math.sin(a) * S * .7; this.edge(e); } if (e.cd <= 0 && d < 210 && los()) { e.s = 1; e.w = .45; e.cd = 2 + rnd(.8); } } break;
      case 'charge':
        if (e.s === 1) { e.vx = e.vy = 0; e.wind = 1; if ((e.w -= dt) <= 0) { e.s = 2; e.w = .55; } } else if (e.s === 2) { e.vx = Math.cos(e.a) * 235; e.vy = Math.sin(e.a) * 235; this.edge(e); if ((e.w -= dt) <= 0 || e.bump) { e.s = 0; e.cd = 1.8 + rnd(.8); e.bump = false; } }
        else { this.chase(e, t, S); if (e.cd <= 0 && d < 130 && los()) { e.s = 1; e.w = .55; e.a = ANG(e, t); this.strikes.push({ id: this.id(), x: e.x, y: e.y, r: e.r * .8, t: .55, dur: .55, dmg: 0, line: 128, ang: e.a, foe: 1, quiet: 1 }); } } break;
      case 'bomb': if (e.s === 1) { e.vx *= .9; e.vy *= .9; e.wind = 1; if ((e.w -= dt) <= 0) { this.f('nova', e.x | 0, e.y | 0, 38, 'fire'); this.f('snd', 'boom'); for (const p of this.live()) if (D(p, e) < 42) this.hurt(p, e.dmg, null); e.hp = 0; this.kill(e, null, {}); } } else { this.chase(e, t, S); if (d < 26) { e.s = 1; e.w = .6; } } break;
      case 'ring': case 'turret': if (e.s === 1) { e.vx = e.vy = 0; e.wind = 1; if ((e.w -= dt) <= 0) { e.s = 0; this.ring(e, c.n, c.bs, rnd(6)); if (e.elite) this.after(.35, () => e.hp > 0 && this.ring(e, c.n, c.bs, rnd(6))); this.f('snd', 'ebow'); } } else { if (d > 100) this.chase(e, t, S); else e.vx = e.vy = 0; if (e.cd <= 0 && d < 230) { e.s = 1; e.w = .6; e.cd = c.ai === 'turret' ? 3.2 : 3; } } break;
      case 'laser': if (e.s === 1) { e.vx = e.vy = 0; e.wind = 1; if ((e.w -= dt) <= 0) e.s = 0; } else { if (d > 150 || !los()) this.chase(e, t, S); else { const a = ANG(t, e); e.vx = Math.cos(a) * S * .5; e.vy = Math.sin(a) * S * .5; this.edge(e); } if (e.cd <= 0 && d < 240) { e.s = 1; e.w = 1; e.cd = 3.2; const a = ANG(e, t); this.beam(e.x, e.y, a, 320, 6, .95, e.dmg); if (e.elite) for (const q of [-.5, .5]) this.beam(e.x, e.y, a + q, 320, 6, .95, e.dmg); } } break;
      case 'drone': { const a = ANG(e, t); e.fly = 1; const k = d > 50 ? 1 : -.4; e.vx = Math.cos(a) * S * k; e.vy = Math.sin(a) * S * k; if (e.cd <= 0 && d < 90) { e.cd = 2.4; this.warn(t.x + rnd(12, -12), t.y + rnd(12, -12), 26, .85, e.dmg); this.f('snd', 'ebow'); } break; }
      case 'slam': this.chase(e, t, S); if (e.s === 1) { e.vx = e.vy = 0; e.wind = 1; if ((e.w -= dt) <= 0) e.s = 0; } else if (d < 34 && e.cd <= 0) { e.s = 1; e.w = .75; e.cd = 2; this.warn(e.x, e.y, 42, .7, e.dmg); } break;
      case 'priest': if (d < 110) { const a = ANG(t, e); e.vx = Math.cos(a) * S; e.vy = Math.sin(a) * S; this.edge(e); } else if (d > 170) this.chase(e, t, S); else e.vx = e.vy = 0; if (e.cd <= 0) { e.cd = 3.4; const q = this.enemies.filter(q => q !== e && !q.boss && q.hp < q.mhp && D(q, e) < 150)[0]; if (q) { q.hp = Math.min(q.mhp, q.hp + q.mhp * .2); q.shieldT = this.time + 2; this.f('link', e.x | 0, e.y | 0, q.x | 0, q.y | 0); } this.ring(e, c.n, c.bs, rnd(6)); } break;
    }
    if (e.af) this.tickAff(e, dt, t); if (e.elite && (e.ec = (e.ec ?? 4) - dt) <= 0) { e.ec = 5; this.warn(t.x, t.y, 34, .9, e.dmg); this.ring(e, 10, 85, rnd(6)); }
  }
  edge(e) { const c = tileAt(this.room().g, e.x + Math.sign(e.vx) * 10, e.y + Math.sign(e.vy) * 10); if (c === 'o' || c === 'l') e.vx = e.vy = 0; } // 구덩이, 용암 앞에서 멈춤
  // ---------- 보스: 제너레이터로 패턴을 이어 갑니다. yield 값만큼 기다립니다. ----------
  tickBoss(e, dt, t) {
    dt *= this.asc >= 10 ? 1.2 : 1; e.t += dt; if (!e.gen) { e.gen = this[{ frost: 'bFrost', witch: 'bWitch', dragon: 'bDragon', furnace: 'bFurnace', guard: 'bGuard', ceo: 'bCeo', star: 'bStar', queen: 'bQueen', duke: 'bDuke' }[e.k]](e); e.wait = e.t < .2 ? 2.1 : 1.4; }
    const f = e.hp / e.mhp, ph = f > .66 ? 0 : f > .33 ? 1 : 2; if (ph > (e.ph || 0)) { // 단계가 바뀌면 잠시 단단해지고 새 공격을 섞음
      e.ph = ph; e.rage = ph; e.gen = null; e.busy = 0; e.wind = 0; e.vx = e.vy = 0; e.wait = 1.1; e.shieldT = this.time + 1.2; this.f('txt', e.x | 0, e.y - 44 | 0, ph === 1 ? '2단계!' : '마지막 단계!', 'fire'); this.f('snd', 'roar'); this.f('nova', e.x | 0, e.y | 0, 120, 'smash'); this.f('phase', ph); this.ring(e, 18 + ph * 4, 85, 0); this.bullets = this.bullets.filter(b => !b.foe || b.src === e); if (Math.random() < .6) { const [x, y] = this.spot(40); this.pickups.push({ id: this.id(), k: 'heart', x, y }); } return; }
    if ((e.wait -= dt * (1 + .1 * (e.ph || 0))) <= 0) { const r = e.gen.next(); if (r.done) e.gen = null; else e.wait += r.value; }
    if (!e.busy) { const d = D(e, t); if (d > 60) { const a = ANG(e, t), s = ENEMIES[e.k].spd; e.vx = Math.cos(a) * s; e.vy = Math.sin(a) * s; } else e.vx = e.vy = 0; }
    e.fly = 1; // 보스는 지형 효과를 받지 않음
  }
  // 단계별 공격 목록에서 직전과 다른 것을 고름
  pat(e, ...L) { let k; do k = pick(L[Math.min(e.ph || 0, L.length - 1)]); while (k === e.lp && Math.random() < .8); return e.lp = k; }
  *dashAt(e, sp = 260, tm = .6, wt = .6) { const t = this.target(e); if (!t) return; e.busy = 1; e.vx = e.vy = 0; const a = ANG(e, t); this.strikes.push({ id: this.id(), x: e.x, y: e.y, r: 14, t: wt, dur: wt, dmg: 0, line: sp * tm, ang: a, foe: 1 }); yield wt; e.vx = Math.cos(a) * sp; e.vy = Math.sin(a) * sp; yield tm; e.vx = e.vy = 0; e.busy = 0; }
  adds(n) { const f = CHAPTERS[this.bi].foes; if (this.enemies.length < 8) for (let i = 0; i < n; i++) { const [x, y] = this.spot(70); this.spawn(f[ri(3)], x, y, .8); } }
  beam(x, y, a, len, w, t, dmg) { this.strikes.push({ id: this.id(), x, y, r: w, t, dur: t, dmg, line: len, ang: a, foe: 1 }); }
  aimAt(e) { const t = this.target(e); return t ? ANG(e, t) : 0; }
  *bFrost(e) {
    while (true) {
      const k = this.pat(e, [0, 1, 2], [0, 1, 2, 3, 4], [1, 2, 3, 5, 5]);
      if (k === 0) { e.busy = 1; e.vx = e.vy = 0; this.warn(e.x, e.y, 66, .9, e.dmg * 1.3); yield .95; this.ring(e, 16, 85, rnd(6)); if (e.rage) { yield .4; this.ring(e, 16, 85, rnd(6)); } e.busy = 0; }
      if (k === 1) { for (let i = 0; i < (e.rage ? 3 : 2); i++) { yield* this.dashAt(e); this.ring(e, 8, 80, 0); yield .25; } }
      if (k === 2) for (let i = 0; i < 4; i++) { for (const p of this.live()) this.warn(p.x + rnd(24, -24), p.y + rnd(24, -24), 24, .9, e.dmg); for (let j = 0; j < 2; j++) this.warn(rnd(PW - 40, 40), rnd(PH - 40, 40), 24, .9, e.dmg); yield .5; }
      if (k === 3) for (let i = 0; i < 3; i++) { const a = this.aimAt(e); for (let j = -2; j <= 2; j++) this.fire(e, a + j * .2, 135, { slow: 1 }); yield .55; }
      if (k === 4) { this.adds(2); yield .8; }
      if (k === 5) { e.busy = 1; e.vx = e.vy = 0; for (let r = 1; r < 5; r++) { for (let i = 0; i < 5 + r * 2; i++) { const a = i / (5 + r * 2) * TAU + r; this.warn(e.x + Math.cos(a) * r * 42, e.y + Math.sin(a) * r * 34, 20, .7, e.dmg); } yield .32; } e.busy = 0; }
      yield 1.1;
    }
  }
  *bDragon(e) {
    while (true) {
      const k = this.pat(e, [0, 1, 3], [0, 1, 2, 3, 4], [1, 2, 3, 5]);
      if (k === 0) { e.busy = 1; e.vx = e.vy = 0; const a = this.aimAt(e); e.wind = 1; yield .5; e.wind = 0; for (let i = 0; i < 18; i++) { this.fire(e, a - .8 + i * .09, 155); this.fire(e, a - .8 + i * .09 + .06, 125); yield .06; } e.busy = 0; }
      if (k === 1) for (let i = 0; i < (e.rage ? 7 : 5); i++) { const p = pick(this.live()); if (p) this.warn(p.x + rnd(20, -20), p.y + rnd(20, -20), 32, 1, e.dmg, { pool: 1 }); yield .3; }
      if (k === 2) { e.busy = 1; e.vx = e.vy = 0; const s = Math.random() < .5 ? 1 : -1, o = rnd(6); for (let i = 0; i < 36; i++) { for (let j = 0; j < (e.rage ? 4 : 3); j++) this.fire(e, o + s * i * .19 + j * TAU / (e.rage ? 4 : 3), 95); yield .09; } e.busy = 0; }
      if (k === 3) for (let i = 0; i < 3; i++) { yield* this.dashAt(e, 330, .6, .5); this.warn(e.x, e.y, 40, .5, e.dmg, { pool: e.rage }); yield .2; }
      if (k === 4) { if (e.rage) this.adds(2); this.ring(e, 22, 75, 0); yield .35; this.ring(e, 22, 100, .14); }
      if (k === 5) for (let i = 0; i < 6; i++) { const y = 40 + i * 48; this.beam(i % 2 ? PW : 0, y, i % 2 ? Math.PI : 0, PW, 16, 1, e.dmg); yield .28; }
      yield .95;
    }
  }
  *bGuard(e) {
    while (true) {
      const k = this.pat(e, [1, 2, 4], [0, 1, 2, 3, 5], [0, 2, 3, 4, 5]);
      if (k === 0) { e.busy = 1; e.vx = e.vy = 0; const o = rnd(6), n = e.rage ? 6 : 4; for (let r = 0; r < 3; r++) { for (let i = 0; i < n; i++) this.beam(e.x, e.y, o + r * .4 + i * TAU / n, 420, 8, .85, e.dmg); yield .75; } e.busy = 0; }
      if (k === 1) for (let i = 0; i < 4; i++) { for (const p of this.live()) this.warn(p.x, p.y, 30, .75, e.dmg); yield .5; }
      if (k === 2) { this.f('burst', e.x | 0, e.y | 0, '#fff3b0', 16); const [x, y] = this.spot(60); e.x = x; e.y = y; this.f('burst', x | 0, y | 0, '#fff3b0', 16); yield .3; this.ring(e, 20, 105, rnd(6)); }
      if (k === 3) for (let i = 0; i < 3; i++) { const h = Math.random() < .5; for (let j = 0; j < 4; j++) h ? this.beam(0, 40 + j * 80 + (i % 2) * 38, 0, PW, 9, 1, e.dmg) : this.beam(50 + j * 145 + (i % 2) * 70, 0, Math.PI / 2, PH, 9, 1, e.dmg); yield .85; }
      if (k === 4) for (let i = 0; i < 6; i++) { this.fire(e, rnd(6), 80, { homing: 1, r: 5, t: 5 }); yield .16; }
      if (k === 5) { if (this.enemies.length < 4) this.adds(e.rage ? 3 : 2); yield* this.dashAt(e, 320, .5, .5); }
      yield .85;
    }
  }
  // 서리 마녀: 얼음 창 비와 분신
  *bWitch(e) {
    while (true) {
      const k = this.pat(e, [0, 1, 2], [0, 1, 2, 3], [1, 2, 3, 4]);
      if (k === 0) for (let i = 0; i < 5; i++) { const a = this.aimAt(e); for (const q of [-.35, 0, .35]) this.fire(e, a + q, 150, { slow: 1 }); yield .32; }
      if (k === 1) { e.busy = 1; e.vx = e.vy = 0; const h = Math.random() < .5; for (let i = 0; i < 6; i++) { h ? this.beam(40 + i * 92, 0, Math.PI / 2, PH, 11, .9, e.dmg) : this.beam(0, 30 + i * 52, 0, PW, 11, .9, e.dmg); yield .22; } e.busy = 0; yield .5; }
      if (k === 2) { this.f('burst', e.x | 0, e.y | 0, '#bff4ff', 18); const [x, y] = this.spot(70); e.x = x; e.y = y; this.f('burst', x | 0, y | 0, '#bff4ff', 18); yield .35; for (let i = 0; i < 24; i++) { this.fire(e, i * .52, 95); if (i % 3 === 0) yield .07; } }
      if (k === 3) { for (let i = 0; i < 2; i++) { const [x, y] = this.spot(60); this.spawn('wisp', x, y, .8); } yield .9; }
      if (k === 4) { e.busy = 1; e.vx = e.vy = 0; for (let i = 0; i < 30; i++) { for (let j = 0; j < 4; j++) this.fire(e, i * .13 + j * TAU / 4, 105); if (i % 8 === 0) for (const p of this.live()) this.warn(p.x, p.y, 24, .8, e.dmg); yield .11; } e.busy = 0; }
      yield .95;
    }
  }
  // 용광로 거신: 느리지만 바닥을 계속 달굼
  *bFurnace(e) {
    while (true) {
      const k = this.pat(e, [0, 1, 2], [0, 1, 2, 3], [0, 2, 3, 4]);
      if (k === 0) { e.busy = 1; e.vx = e.vy = 0; e.wind = 1; this.warn(e.x, e.y, 74, 1, e.dmg * 1.3, { pool: 1 }); yield 1; e.wind = 0; this.ring(e, 18, 95, rnd(6)); e.busy = 0; }
      if (k === 1) for (let i = 0; i < 4; i++) { for (const p of this.live()) this.warn(p.x + rnd(30, -30), p.y + rnd(30, -30), 28, .95, e.dmg, { pool: 1 }); yield .5; }
      if (k === 2) { const a = this.aimAt(e); e.busy = 1; e.vx = e.vy = 0; for (let i = 0; i < 7; i++) { this.warn(e.x + Math.cos(a) * (40 + i * 40), e.y + Math.sin(a) * (40 + i * 40), 26, .55, e.dmg); yield .12; } e.busy = 0; }
      if (k === 3) { this.adds(2); this.ring(e, 14, 70, rnd(6)); yield .5; }
      if (k === 4) { e.busy = 1; e.vx = e.vy = 0; const o = rnd(6); for (let r = 0; r < 14; r++) { for (let j = 0; j < 3; j++) this.beam(e.x, e.y, o + r * .16 + j * TAU / 3, 400, 9, .7, e.dmg); yield .22; } e.busy = 0; }
      yield 1;
    }
  }
  // 키오스크 사장: 영수증 탄막, 배송 드론, 구조 조정
  *bCeo(e) {
    while (true) {
      const k = this.pat(e, [0, 1, 2], [0, 1, 2, 3, 4], [1, 3, 4, 5]);
      if (k === 0) for (let i = 0; i < 16; i++) { const a = this.aimAt(e) + Math.sin(i * .7) * .7; this.fire(e, a, 165); if (e.ph) this.fire(e, a + Math.PI, 120); yield .08; }
      if (k === 1) for (let i = 0; i < 3; i++) { yield* this.dashAt(e, 330, .5, .45); this.ring(e, 10, 90, rnd(6)); yield .12; }
      if (k === 2) for (let i = 0; i < 9; i++) { const p = pick(this.live()); if (p) this.warn(p.x + rnd(46, -46), p.y + rnd(46, -46), 26, .8, e.dmg); yield .15; }
      if (k === 3) { if (this.enemies.length < 5) for (let i = 0; i < 2 + e.ph; i++) { const [x, y] = this.spot(60); this.spawn('drone', x, y, .7); } yield .8; }
      if (k === 4) for (let i = 0; i < 3; i++) { const g = ri(5); for (let j = 0; j < 5; j++) if (j !== g) this.beam(54 + j * 109, 0, Math.PI / 2, PH, 44, 1.15, e.dmg); yield 1.05; }
      if (k === 5) { e.busy = 1; e.vx = e.vy = 0; for (let i = 0; i < 40; i++) { for (let j = 0; j < 3; j++) this.fire(e, i * .21 * (i % 20 < 10 ? 1 : -1) + j * TAU / 3, 115); yield .08; } e.busy = 0; }
      yield .85;
    }
  }
  *bStar(e) {
    while (true) {
      const k = this.pat(e, [0, 1, 3], [0, 1, 2, 3], [0, 1, 2, 3, 4]);
      if (k === 0) { this.f('ring', e.x | 0, e.y | 0, 150, '#c79cff'); for (let i = 0; i < 20; i++) { for (const p of this.live()) if (!p.dash) { const a = ANG(p, e); p.kbx = Math.cos(a) * 58; p.kby = Math.sin(a) * 58; } yield .05; } this.warn(e.x, e.y, 80, .8, e.dmg * 1.4); yield .85; this.ring(e, 26, 100, 0); }
      if (k === 1) { e.busy = 1; e.vx = e.vy = 0; for (let i = 0; i < 44; i++) { this.fire(e, i * .37, 85); this.fire(e, -i * .37 + 1, 110); yield .07; } e.busy = 0; }
      if (k === 2) for (let i = 0; i < 5; i++) { for (const p of this.live()) { this.warn(p.x, p.y, 28, .7, e.dmg); this.beam(p.x, 0, Math.PI / 2, PH, 6, 1.1, e.dmg); } yield .55; }
      if (k === 3) { for (let i = 0; i < 3; i++) yield* this.dashAt(e, 360, .5, .42); this.ring(e, 18, 90, 0); }
      if (k === 4) { this.adds(3); for (let i = 0; i < 8; i++) { this.fire(e, rnd(6), 85, { homing: 1, r: 5, t: 5 }); yield .12; } }
      yield .7;
    }
  }
}
