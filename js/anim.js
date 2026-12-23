// 동작에 맞는 장면을 골라 그립니다. 몸 방향 24개, 걷기 16단계, 공격 16단계.
import { frame } from './frames.js';
import { blit } from './model.js';
import { ENEMIES } from './data.js';
const TAU = Math.PI * 2, Q = (v, n) => ((Math.round(v / TAU * n) % n) + n) % n, lv = (v, n) => Math.round(Math.max(0, Math.min(1, v || 0)) * n) / n, ro2 = v => Math.round(v * 2) / 2, prune = o => { for (const k in o) if (o[k] == null || o[k] === 0) delete o[k]; return o; };
// o: {slot, aim, walk(걸음 위상 또는 null), wa(걷는 세기), t, atk 0~1, dir, cast 0~1, hurt 0~1, guard 0~1, roll, al, white}
export function drawHero(c, cls, path, x, y, o) {
  const yaw = Q(o.aim, 24), f = {}, wa = o.walk != null ? lv(o.wa ?? 1, 3) : 0, roll = o.roll != null;
  if (roll) f.roll = Q(o.roll * TAU, 16) / 16; else {
    f.cast = lv(o.cast, 4); f.hurt = lv(o.hurt, 2); f.guard = lv(o.guard, 4); if (o.atk != null && !f.guard) { f.atk = (Math.min(15, Math.floor(o.atk * 16)) + .5) / 16; if (cls === 'w') f.dir = o.dir || 1; }
    const busy = f.atk != null || f.cast || f.hurt; if (wa) { f.w = Q(o.walk, busy ? 8 : 16) / (busy ? 8 : 16) * TAU; f.wa = busy ? Math.round(wa) : wa; if (!f.wa) delete f.w; } if (f.w == null && !busy) f.t = Q(o.t * 2.6, 14) / 14 * TAU;
  }
  const a = f.atk, w0 = f.w; prune(f); if (a != null) f.atk = a; if (w0 != null) f.w = w0; const im = frame('h', cls + (path || ''), yaw + JSON.stringify(f), o.slot ?? 'h' + cls, [cls, path || null, yaw / 24 * TAU, f]);
  let sx = 1, sy = 1; if (o.hurt > 0) { sx = 1 + o.hurt * .14; sy = 1 - o.hurt * .12; } if (o.cast > 0) { sy *= 1 + o.cast * .07; sx *= 1 - o.cast * .05; } const s = o.atk != null ? o.atk : 0, lx = o.atk != null ? (s < .1 ? -s * 18 : Math.sin(Math.min(1, (s - .1) * 1.6) * Math.PI) * 4.5) * (cls === 'w' ? 1 : -.4) : 0;
  c.save(); c.globalAlpha = o.al ?? 1; c.translate(ro2(x + Math.cos(o.aim) * lx), ro2(y + Math.sin(o.aim) * lx * .7)); if (sx !== 1 || sy !== 1) c.scale(sx, sy); blit(c, im, 0, 0, o.white || o.hurt > .6); c.restore();
}
const HOP = { slime: 1, mini: 1, lslime: 1 }, FLOAT = { bat: 1, cloud: 1, wisp: 1, guard: 1, star: 1, ghost: 1 };
// o: {slot, t, id, yaw, walk, wa, wind(초), lunge 0~1, flash, s, al, big}
export function drawFoe(c, k, x, y, o) {
  const bs = ENEMIES[k]?.boss, n = 16, yaw = Q(o.yaw ?? .9, n), t = o.t + (o.id % 17) * .37, N = bs ? 24 : 16, wa = o.walk != null && !FLOAT[k] ? lv(o.wa ?? 1, 2) : 0, sc = o.big ? 1.45 : k === 'mini' ? .68 : o.sc || 1, f = {};
  const pi = HOP[k] ? Q(t * 4.4, N) / N * Math.PI : wa ? Q(o.walk, N) / N * TAU : Q(t * (k === 'bat' ? 5 : 2.6), N) / N * TAU; f.p = pi; if (wa) { f.w = HOP[k] ? 0 : pi; f.wa = wa; } f.wk = lv((o.wind || 0) / .16, 3); f.lk = lv(Math.min(1, (o.lunge || 0) * 1.6), 3); if (!f.wk) delete f.wk; if (!f.lk) delete f.lk;
  const im = frame('e', k + sc, yaw + JSON.stringify(f), o.slot ?? 'e' + o.id, [k, yaw / n * TAU, f, sc]); let sx = o.s || 1, sy = sx; if (o.flash > 0) { const u = Math.min(1, o.flash / .12); sx *= 1 + u * .2; sy *= 1 - u * .16; } if (o.lunge > 0) { sx *= 1 + o.lunge * .1; sy *= 1 - o.lunge * .05; } if (o.wind > 0) sy *= 1 - Math.min(.08, o.wind * .3);
  c.save(); c.globalAlpha = o.al ?? 1; c.translate(ro2(x + (o.wind > 0 ? Math.sin(o.t * 70) * .6 : 0)), ro2(y)); if (sx !== 1 || sy !== 1) c.scale(sx, sy); blit(c, im, 0, 0, o.flash > .05 || (o.wind > 0 && Math.sin(o.t * 30) > .78)); c.restore();
}
export const drawProp = (c, k, x, y, i) => blit(c, frame('p', k + (i ?? ''), '', 'p' + k + (i ?? ''), [k, i ?? null]), ro2(x), ro2(y));
export const feet = (k, y) => y + (ENEMIES[k].boss ? 14 : ENEMIES[k].r * .7);
