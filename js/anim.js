// 동작에 맞는 장면을 골라 그립니다. 몸 방향 24개, 걷기 16단계, 공격 16단계.
import { frame } from './frames.js';
import { blit } from './model.js';
import { ENEMIES } from './data.js';
const TAU = Math.PI * 2, Q = (v, n) => ((Math.round(v / TAU * n) % n) + n) % n, lv = (v, n) => Math.round(Math.max(0, Math.min(1, v || 0)) * n) / n, ro2 = v => Math.round(v * 2) / 2, prune = o => { for (const k in o) if (o[k] == null || o[k] === 0) delete o[k]; return o; };
// o: {slot, aim, md(이동 방향), walk(걸음 위상), wa, uw(상체 걷기 세기), t, atk 0~1, rl, dir, cast, hurt, guard, roll, dn(쓰러짐), win, held, yv, look, al, white}
const D2 = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export function drawHero(c, cls, path, x, y, o) {
  const N = 16, yw = Q(o.aim, N), yaw = yw / N * TAU, look = o.look || '', kd = cls + (path || '') + look, slot = o.slot ?? 'h' + kd, al = o.al ?? 1;
  const get = (part, f) => frame('h', kd + (part || ''), yw + JSON.stringify(f), slot + (part || ''), [cls, path || null, yaw, f, 1, look]);
  if (o.roll != null || o.dn != null || o.win != null) { const f = o.roll != null ? { roll: Q(o.roll * TAU, 16) / 16 } : o.dn != null ? { dn: lv(o.dn, 10) } : { win: Q(o.win * TAU, 12) / 12 }, up = o.win != null ? Math.max(0, Math.sin((o.win - .1) / .5 * Math.PI)) * (o.win > .1 && o.win < .6 ? 6 : 0) : 0; c.save(); c.globalAlpha = al; blit(c, get('', f), ro2(x), ro2(y - up), o.white); c.restore(); return; }
  const mv = o.walk != null && !o.held, wa = mv ? lv(o.wa ?? 1, 2) : 0, busy = o.atk != null || o.cast > .05 || o.guard > .05 || o.hurt > .05;
  // 하체: 뒤로 걸으면 걸음을 거꾸로, 옆으로 걸으면 골반을 틀어서 발이 실제로 가는 쪽을 향함
  let ly = 0, ph = o.walk || 0; if (mv && o.md != null) { let d = D2(o.md, o.aim); if (Math.abs(d) > 1.75) { d = D2(d, Math.PI); ph = -ph; } ly = Math.max(-2, Math.min(2, Math.round(d / .5))) * .5; }
  const L = { part: 'L' }, U = { part: 'U' }; if (wa) { L.w = Q(ph, 16) / 16 * TAU; if (wa < 1) L.wa = wa; if (ly) L.ly = ly; } else if (o.held) L.held = 1; else if (o.atk != null || o.guard > .3) { L.lu = lv(o.atk != null ? (o.atk < .1 ? .5 + o.atk * 5 : 1) * (1 - (o.rl || 0)) : .7, 3); L.dir = o.dir === -1 ? -1 : 1; if (!L.lu) { delete L.lu; delete L.dir; } }
  if (o.held) U.held = 1; else if (o.atk != null) { U.atk = lv(o.atk, 16); U.rl = lv(o.rl, 3); U.dir = o.dir || 1; if (!U.rl) delete U.rl; } if (o.cast > .05) U.cast = lv(o.cast, 3); if (o.guard > .05) U.guard = lv(o.guard, 3); if (o.hurt > .05) U.hurt = lv(o.hurt, 2);
  const uw = mv ? lv(o.uw ?? wa, 2) : 0; if (!busy && !o.held) { if (uw) { U.w = Q(ph, 16) / 16 * TAU; if (uw < 1) U.wa = uw; } else U.t = Q(o.t * 2.2, 16) / 16 * TAU; const yv = Math.max(-1, Math.min(1, Math.round(o.yv || 0))); if (yv) U.yv = L.yv = yv; }
  const a = o.atk ?? 1, bob = mv ? Math.abs(Math.sin(ph)) * 1.7 * wa : Math.sin(o.t * 2.2) * .35 + (o.guard > .3 ? -1.4 : 0), push = o.atk != null && cls !== 'e' ? (a < .4 ? Math.sin(a / .4 * Math.PI) : 0) * (cls === 'w' ? 5 : cls === 't' ? 6 : 1.5) : o.atk != null && a < .5 ? -Math.sin(a / .5 * Math.PI) * 2.4 : 0;
  const sw = mv ? Math.cos(ph) * .5 * wa : 0, hx = o.hurt > 0 ? -Math.cos(o.aim) * o.hurt * 2 : 0; let sx = 1, sy = 1; if (o.hurt > 0) { sx = 1 + o.hurt * .1; sy = 1 - o.hurt * .1; } if (o.cast > 0) { sy *= 1 + o.cast * .05; sx *= 1 - o.cast * .04; } if (o.land > 0) { sy *= 1 - o.land * .14; sx *= 1 + o.land * .12; }
  c.save(); c.globalAlpha = al; c.translate(ro2(x + Math.cos(o.aim) * push + hx), ro2(y + Math.sin(o.aim) * push * .7)); if (sx !== 1 || sy !== 1) c.scale(sx, sy); const wh = o.white || o.hurt > .7;
  blit(c, get('L', L), 0, 0, wh); blit(c, get('U', U), ro2(sw * Math.sin(o.aim)), ro2(-bob * .82), wh); c.restore();
}
const HOP = { slime: 1, mini: 1, lslime: 1, jelly: 1 }, FLOAT = { boo: 1, spark: 1, harpy: 1, prism: 1, drone: 1, witch: 1, turret: 1, bat: 1, cloud: 1, wisp: 1, guard: 1, star: 1, ghost: 1 };
// o: {slot, t, id, yaw, walk, wa, wind(초), lunge 0~1, flash, s, al, big}
export function drawFoe(c, k, x, y, o) {
  const bs = ENEMIES[k]?.boss, n = 16, yaw = Q(o.yaw ?? .9, n), t = o.t + (o.id % 17) * .37, N = bs ? 24 : 16, wa = o.walk != null && !FLOAT[k] ? lv(o.wa ?? 1, 2) : 0, sc = o.big ? 1.45 : k === 'mini' ? .68 : o.sc || 1, f = {};
  const pi = HOP[k] ? Q(t * 4.4, N) / N * Math.PI : wa ? Q(o.walk, N) / N * TAU : Q(t * (k === 'bat' ? 5 : 2.6), N) / N * TAU; f.p = pi; if (wa) { f.w = HOP[k] ? 0 : pi; f.wa = wa; } f.wk = lv((o.wind || 0) / .16, 3); f.lk = lv(Math.min(1, (o.lunge || 0) * 1.6), 3); if (!f.wk) delete f.wk; if (!f.lk) delete f.lk;
  const im = frame('e', k + sc, yaw + JSON.stringify(f), o.slot ?? 'e' + o.id, [k, yaw / n * TAU, f, sc]); let sx = o.s || 1, sy = sx; if (o.flash > 0) { const u = Math.min(1, o.flash / .12); sx *= 1 + u * .2; sy *= 1 - u * .16; } if (o.lunge > 0) { sx *= 1 + o.lunge * .1; sy *= 1 - o.lunge * .05; } if (o.wind > 0) sy *= 1 - Math.min(.08, o.wind * .3);
  c.save(); c.globalAlpha = o.al ?? 1; c.translate(ro2(x + (o.wind > 0 ? Math.sin(o.t * 70) * .6 : 0)), ro2(y)); if (sx !== 1 || sy !== 1) c.scale(sx, sy); blit(c, im, 0, 0, o.flash > .05 || (o.wind > 0 && Math.sin(o.t * 30) > .78)); c.restore();
}
export const drawProp = (c, k, x, y, i) => blit(c, frame('p', k + (i ?? ''), '', 'p' + k + (i ?? ''), [k, i ?? null]), ro2(x), ro2(y));
export const feet = (k, y) => y + (ENEMIES[k].boss ? 14 : ENEMIES[k].r * .7);
