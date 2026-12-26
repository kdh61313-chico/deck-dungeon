// 샛길 지역(독버섯 숲, 태엽 공장)의 보스와 특별한 움직임
import { TAU } from './data.js';
import { PW, PH, CX, CY, rnd, ri, pick, clamp, losClear } from './map.js';
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), ANG = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);

export class Wild {
  // 두더지: 땅속으로 파고들어 발밑에서 튀어나옴. 땅속에서는 맞지 않음
  aiBurrow(e, dt, t, S) {
    if (e.s === 1) { e.vx = e.vy = 0; e.wind = 1; if ((e.w -= dt) <= 0) { e.s = 3; e.w = 1.5; e.hid = 1; e.st = {}; this.f('burst', e.x | 0, e.y | 0, '#8a6a4a', 10); } }
    else if (e.s === 3) { const d = D(e, t); this.chase(e, t, 135); if (d < 14) e.vx = e.vy = 0; if ((e.w -= dt) <= 0) { e.s = 4; e.w = .6; e.vx = e.vy = 0; this.warn(e.x, e.y, 28, .6, e.dmg); } }
    else if (e.s === 4) { e.vx = e.vy = 0; if ((e.w -= dt) <= 0) { e.s = 0; e.hid = 0; e.cd = 2.2 + rnd(.8); this.ring(e, 6, 95, rnd(6)); } }
    else { this.chase(e, t, S); if (e.cd <= 0) { e.s = 1; e.w = .4; } }
  }
  // 톱니바퀴: 벽에 튕기며 굴러다님
  aiRoll(e, dt, t, S) {
    if (e.a == null || e.bump) { e.a = ANG(e, t) + rnd(.9, -.9); e.bump = false; if (e.rolled) this.f('snd', 'guard'); e.rolled = 1; } if ((e.w = (e.w || 0) - dt) <= 0) { e.w = .5; const d = ANG(e, t) - e.a; e.a += Math.atan2(Math.sin(d), Math.cos(d)) * .22; }
    const k = Math.min(1, .5 + e.t * .3); e.vx = Math.cos(e.a) * S * k; e.vy = Math.sin(e.a) * S * k;
  }
  *hopTo(e, x, y, r, tm = .8) { e.busy = 1; this.warn(x, y, r, tm, e.dmg * 1.15); e.vx = (clamp(x, 40, PW - 40) - e.x) / tm; e.vy = (clamp(y, 40, PH - 40) - e.y) / tm; yield tm; e.vx = e.vy = 0; this.f('snd', 'boom'); e.busy = 0; }
  // 포자 여왕: 폭신폭신 뛰어다니며 포자를 뿌리고 덩굴을 뻗음
  *bQueen(e) {
    while (true) {
      const k = this.pat(e, [0, 1, 2], [0, 1, 2, 3, 4], [0, 1, 3, 4, 5]);
      if (k === 0) for (let i = 0; i < (e.rage ? 4 : 3); i++) { const t = this.target(e); if (!t) break; yield* this.hopTo(e, t.x, t.y, 46, .8); this.ring(e, 9 + (e.rage || 0) * 2, 78, rnd(6)); yield .22; }
      if (k === 1) { e.busy = 1; e.vx = e.vy = 0; const g = rnd(6), s = Math.random() < .5 ? 1 : -1; for (let r = 0; r < 7; r++) { for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, d = Math.abs(Math.atan2(Math.sin(a - g - r * .34 * s), Math.cos(a - g - r * .34 * s))); if (d > .5) this.fire(e, a, 72); } yield .5; } e.busy = 0; } // 빈틈이 돌아가는 포자 고리
      if (k === 2) for (let i = 0; i < 3; i++) { for (const p of this.live()) { this.beam(0, p.y, 0, PW, 9, .95, e.dmg); if (e.rage) this.beam(p.x, 0, Math.PI / 2, PH, 9, .95, e.dmg); } yield .8; }
      if (k === 3) { this.adds(2); for (let i = 0; i < 8; i++) this.warn(rnd(PW - 50, 50), rnd(PH - 50, 50), 30, 1.1, e.dmg, { pool: 1 }); yield 1.2; }
      if (k === 4) { e.busy = 1; e.vx = e.vy = 0; const o = rnd(6); for (let i = 0; i < 28; i++) { for (let j = 0; j < 5; j++) this.fire(e, o + Math.sin(i * .16) * 1.1 + j * TAU / 5, 92); yield .11; } e.busy = 0; }
      if (k === 5) { yield* this.hopTo(e, CX, CY, 60, .9); for (let r = 1; r < 6; r++) { for (let i = 0; i < 4 + r * 3; i++) { const a = i / (4 + r * 3) * TAU + r * .5; this.warn(e.x + Math.cos(a) * r * 44, e.y + Math.sin(a) * r * 30, 21, .8, e.dmg); } yield .3; } }
      yield 1;
    }
  }
  // 태엽 대공: 시곗바늘과 태엽 감기, 멈췄다 움직이는 톱니
  *bDuke(e) {
    while (true) {
      const k = this.pat(e, [0, 1, 2], [0, 1, 2, 3, 4], [0, 1, 3, 4, 5]);
      if (k === 0) { yield* this.hopTo(e, CX, CY, 40, .9); e.busy = 1; const o = this.aimAt(e) + .5, s = Math.random() < .5 ? 1 : -1, n = e.rage ? 14 : 10; for (let i = 0; i < n; i++) { this.beam(e.x, e.y, o + s * i * .42, 420, 11, .75, e.dmg); this.beam(e.x, e.y, o + Math.PI + s * i * .42, 420, 11, .75, e.dmg); this.f('snd', 'tick'); yield .38; } e.busy = 0; } // 째깍째깍 도는 시곗바늘
      if (k === 1) for (let i = 0; i < 4; i++) { const a = this.aimAt(e); for (let j = -2; j <= 2; j++) this.fire(e, a + j * .3, 120 + (i % 2) * 50, { r: 6 }); yield .5; }
      if (k === 2) for (let i = 0; i < 3; i++) { yield* this.dashAt(e, 340, .55, .5); this.ring(e, 10, 90, i * .3); yield .18; }
      if (k === 3) { const c = 6, r = 4, w = (PW - 40) / c, h = (PH - 40) / r; for (let q = 0; q < (e.rage > 1 ? 4 : 3); q++) { for (let i = 0; i < c; i++) for (let j = 0; j < r; j++) if ((i + j + q) % 2) this.warn(20 + (i + .5) * w, 20 + (j + .5) * h, 40, 1.15, e.dmg); yield 1.25; } } // 바둑판 압착
      if (k === 4) { this.adds(2); this.ring(e, 20, 80, 0); yield .5; this.ring(e, 20, 110, .16); yield .5; }
      if (k === 5) { e.busy = 1; e.vx = e.vy = 0; const o = rnd(6); for (let i = 0; i < 34; i++) { for (let j = 0; j < 3; j++) { this.fire(e, o + i * .17 + j * TAU / 3, 100); this.fire(e, o - i * .17 + j * TAU / 3, 78); } yield .13; } e.busy = 0; }
      yield .9;
    }
  }
}
