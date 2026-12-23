// 동작에 맞는 장면을 골라 그립니다. 몸 방향 16개, 걷기 8단계, 공격 7단계.
import { heroModel, foeModel, propModel } from './cast.js';
import { frame, blit } from './model.js';
import { ENEMIES } from './data.js';
const TAU = Math.PI * 2, Q = (v, n) => ((Math.round(v / TAU * n) % n) + n) % n;
// o: {aim, walk(걸음 위상 또는 null), t, atk 0~1, dir, cast, hurt, roll, guard, al, white}
export function drawHero(c, cls, path, x, y, o) {
  const yaw = Q(o.aim, 16), w = o.walk != null ? Q(o.walk, 8) : null, t = w == null ? Q(o.t * 2.6, 6) : 0, ro = o.roll != null ? Q(o.roll * TAU, 8) : null, k = o.atk != null && ro == null ? Math.min(6, Math.floor(o.atk * 7)) : null, f = { t: t / 6 * TAU };
  if (ro != null) f.roll = ro / 8; else { if (w != null) f.w = w / 8 * TAU; if (o.hurt > 0) f.hurt = 1; else if (o.guard) f.guard = 1; else if (k != null) { f.atk = (k + .5) / 7; f.dir = o.dir || 1; } else if (o.cast > 0) f.cast = 1; }
  const key = [yaw, w, t, ro, f.hurt, f.guard, k, cls === 'w' && k != null ? f.dir : 0, f.cast].join(); const im = frame('h' + cls + (path || '') + '|', key, () => heroModel(cls, path, yaw / 16 * TAU, f));
  let sx = 1, sy = 1; if (o.hurt > 0) { sx = 1.14; sy = .88; } else if (o.cast > 0) { const u = Math.max(0, o.cast - .28) / .12; sy = 1 + u * .16; sx = 1 - u * .1; } const lx = k != null ? Math.sin(Math.min(1, o.atk * 1.8) * Math.PI) * (cls === 'w' ? 3.5 : -1.5) : 0;
  c.save(); c.globalAlpha = o.al ?? 1; c.translate(Math.round((x + Math.cos(o.aim) * lx) * 2) / 2, Math.round((y + Math.sin(o.aim) * lx * .7) * 2) / 2); if (sx !== 1 || sy !== 1) c.scale(sx, sy); blit(c, im, 0, 0, o.white || o.hurt > .09); c.restore();
}
const FPS = { bat: 2, hound: 2 };
// o: {t, id, yaw, walk, wind 0~, lunge 0~1, flash, s, al, sq}
export function drawFoe(c, k, x, y, o) {
  const bs = ENEMIES[k]?.boss, n = bs ? 8 : 12, yaw = Q(o.yaw ?? .9, n), t = o.t + (o.id % 17) * .37, w = o.walk != null ? Q(o.walk, 8) : null, hop = k === 'slime' || k === 'mini' || k === 'lslime', p = Q(hop ? t * 4.4 : t * 3 * (FPS[k] || 1), 8), sc = o.big ? 1.45 : k === 'mini' ? .68 : 1, wi = o.wind > 0 ? 1 : 0, lu = o.lunge > .25 ? 1 : 0;
  const im = frame('e' + k + sc + '|', [yaw, w, p, wi, lu].join(), () => foeModel(k, yaw / n * TAU, { p: p / 8 * (hop ? Math.PI : TAU), w: w != null ? w / 8 * TAU : null, wind: wi, lunge: lu }, sc)); let sx = o.s || 1, sy = sx; if (o.flash > 0) { const u = o.flash / .1; sx *= 1 + u * .16; sy *= 1 - u * .13; } if (o.lunge > 0) { sx *= 1 + o.lunge * .08; } if (o.sx) { sx *= o.sx; sy *= o.sy; }
  c.save(); c.globalAlpha = o.al ?? 1; c.translate(Math.round((x + (wi ? Math.sin(o.t * 70) * .8 : 0)) * 2) / 2, Math.round(y * 2) / 2); if (sx !== 1 || sy !== 1) c.scale(sx, sy); blit(c, im, 0, 0, o.flash > .03 || (wi && Math.sin(o.t * 30) > .72)); c.restore();
}
export const drawProp = (c, k, x, y, i) => blit(c, frame('p' + k, i ?? '', () => propModel(k, i)), Math.round(x * 2) / 2, Math.round(y * 2) / 2);
export const feet = (k, y) => y + (ENEMIES[k].boss ? 14 : ENEMIES[k].r * .7);
