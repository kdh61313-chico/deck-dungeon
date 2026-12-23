// 캐릭터 동작: 부위별로 나눠 그려서 걷기, 휘두르기, 시위 당기기, 구르기 등을 만듭니다.
import { hero, foe, tone, BOSS } from './sprites.js';
import { ENEMIES } from './data.js';
const TAU = Math.PI * 2, cl = v => Math.max(0, Math.min(1, v)), out = v => 1 - (1 - v) ** 3;
const box = (c, x, y, w, h, f, o = '#1c1420') => { c.fillStyle = o; c.fillRect(x - 1, y - 1, w + 2, h + 2); c.fillStyle = f; c.fillRect(x, y, w, h); };
function weapon(c, cls, a, o) {
  const k = o.atk; c.save(); let rot = a, push = 0, pull = 0;
  if (k != null) { if (cls === 'w') { const u = out(cl(k * 1.7)); rot = a + (o.dir || 1) * (-1.9 + 3.5 * u) * (1 - cl((k - .7) / .3)); push = 3; } else if (cls === 'a') pull = k < .35 ? 0 : (k - .35) / .65 * 4; else { push = Math.sin(cl(k * 2) * Math.PI) * 5; rot = a - .5 * Math.sin(cl(k * 2) * Math.PI); } }
  if (o.cast > 0) rot = -Math.PI / 2 + Math.sin(o.t * 20) * .1; if (o.guard) rot = a - 1.2;
  if (o.cast > 0) c.translate(8, 1); c.rotate(rot); c.translate(8 + push, 0); const r = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
  if (cls === 'w') { r(-4, -2, 6, 4, '#1c1420'); r(-3, -1, 4, 2, '#8a5a34'); r(1, -5, 3, 10, '#1c1420'); r(2, -4, 1, 8, '#f2c14e'); r(4, -3, 14, 6, '#1c1420'); r(18, -2, 1, 4, '#1c1420'); r(4, -2, 14, 2, '#f4f8ff'); r(4, 0, 13, 2, '#9fb0cc'); }
  if (cls === 'a') { c.strokeStyle = '#1c1420'; c.lineWidth = 4; c.beginPath(); c.arc(-5, 0, 10, -1.15, 1.15); c.stroke(); c.strokeStyle = '#b5743a'; c.lineWidth = 2; c.stroke(); c.strokeStyle = '#f4ecd8'; c.lineWidth = .8; c.beginPath(); c.moveTo(-1, -9); c.lineTo(-2 - pull * 1.6, 0); c.lineTo(-1, 9); c.stroke(); if (k == null || k > .35) { r(-3 - pull * 1.5, -.5, 13, 1, '#d8b888'); r(9 - pull * 1.5, -1.5, 3, 3, '#e8eef8'); } }
  if (cls === 'm') { r(-10, -2, 19, 4, '#1c1420'); r(-9, -1, 17, 2, '#8a5a34'); r(8, -4, 8, 8, '#1c1420'); r(9, -3, 6, 6, k != null && k < .5 ? '#fff' : '#b98cff'); r(10, -2, 2, 2, '#fff'); }
  if (cls === 'h') { r(-6, -2, 11, 4, '#1c1420'); r(-5, -1, 9, 2, '#c98a3a'); r(4, -6, 8, 12, '#1c1420'); r(5, -5, 6, 10, '#f2c14e'); r(6, -4, 2, 8, '#fff3b0'); r(11, -1, 2, 2, '#fff'); } c.restore();
}
// o: {aim, walk(걸음 위상 또는 null), t, atk 0~1, dir, cast, hurt, roll, guard, al, white}
export function drawHero(c, cls, path, x, fy, o) {
  const H = hero(cls, path), flip = Math.cos(o.aim) < 0, a = flip ? Math.PI - o.aim : o.aim, w = o.walk, mv = w != null, bob = mv ? Math.abs(Math.sin(w)) * 2 : Math.sin(o.t * 2.6) * .6 + .6, robe = cls === 'm' || cls === 'h', wh = o.white || o.hurt > 0, im = q => wh ? q.white : q;
  c.save(); c.globalAlpha = o.al ?? 1; c.translate(Math.round(x * 2) / 2, Math.round(fy * 2) / 2); if (flip) c.scale(-1, 1); if (o.roll != null) { c.translate(0, -10); c.rotate(o.roll * TAU); c.translate(0, 10); c.scale(1, .85); } if (o.hurt > 0) { c.translate(-2, 0); c.rotate(-.12); } const lean = mv ? .07 : 0, up = Math.sin(a) < -.45 && !(o.atk != null && cls === 'w');
  const foot = s => { const p = mv ? w + (s > 0 ? Math.PI : 0) : 0, fx = s * 2.6 + (mv ? Math.cos(p) * 3 : 0), ly = mv ? Math.max(0, Math.sin(p)) * 3 : 0; box(c, fx - 2, -3 - ly, 4, 3, wh ? '#fff' : '#6b452c'); }; foot(1); foot(-1); c.rotate(lean);
  if (H.pal.cape) for (let i = 0; i < 9; i++) { const s = Math.sin(o.t * (mv ? 9 : 3) + i * .5) * i * .16 - (mv ? i * .75 : i * .15); c.fillStyle = '#1c1420'; c.fillRect(-7 + s, -12 - bob + i, 10, 1.6); c.fillStyle = wh ? '#fff' : i % 4 === 3 ? tone(H.pal.cape, -.25) : H.pal.cape; if (i < 8) c.fillRect(-6 + s, -12 - bob + i, 8, 1.2); }
  if (up) { c.save(); c.translate(0, -7 - bob); weapon(c, cls, a, o); c.restore(); }
  c.drawImage(im(H.body), -H.body.width / 2, -H.body.height - (robe ? 1 : 2) - bob); const hb = bob * .6 + (o.cast > 0 ? 1 : 0); c.drawImage(im(H.head), -H.head.width / 2, -H.head.height - 6 - bob - hb + (robe ? -1 : 0));
  if (cls === 'h') { c.fillStyle = '#ffe27a'; const hy = -21 - bob + Math.sin(o.t * 2.2); c.fillRect(-5, hy, 10, 1); c.fillRect(-7, hy + 1, 2, 1); c.fillRect(5, hy + 1, 2, 1); c.fillRect(-5, hy + 2, 10, 1); }
  if (!up) { c.save(); c.translate(0, -7 - bob); weapon(c, cls, a, o); c.restore(); const k = o.atk != null ? 2 : 0; box(c, Math.cos(a) * (6 + k) - 1, -7 - bob + Math.sin(a) * (6 + k) - 1, 3, 3, wh ? '#fff' : '#f4c9a0'); }
  if (o.guard) { c.save(); c.translate(Math.cos(a) * 9, -7 + Math.sin(a) * 9); box(c, -4, -7, 8, 13, '#8fa4c8'); c.fillStyle = '#dfe9fb'; c.fillRect(-4, -7, 8, 2); c.fillStyle = '#f2c14e'; c.fillRect(-1, -4, 2, 7); c.fillRect(-3, -2, 6, 2); c.restore(); } c.restore(); c.globalAlpha = 1;
}
const HOP = new Set(['slime', 'mini', 'lslime']), FLY = new Set(['bat', 'cloud', 'wisp']);
// o: {t, id, walk, flip, wind 0~1, lunge 0~1, flash, s, al, squash}
export function drawFoe(c, k, x, fy, o) {
  const im = foe(k), src = o.flash > 0 || (o.wind > 0 && Math.sin(o.t * 34) > .3) ? im.white : im, W = im.width, H = im.height, t = o.t + (o.id % 17) * .37, boss = BOSS[k], s = o.s || 1; let sx = 1, sy = 1, dy = 0, rot = 0;
  if (HOP.has(k)) { const p = Math.abs(Math.sin(t * 4.2)); dy = -p * 6; sy = .78 + p * .36; sx = 1.22 - p * .3; } else if (FLY.has(k)) dy = -6 + Math.sin(t * 5) * 2.5; else if (o.walk == null) sy = 1 + Math.sin(t * 2.6) * .03; if (o.wind > 0) { sy *= .86; sx *= 1.12; } if (o.lunge > 0) { sx *= 1 + o.lunge * .22; sy *= 1 - o.lunge * .1; rot = o.lunge * .16; } if (o.flash > 0) rot -= .1;
  c.save(); c.globalAlpha = o.al ?? 1; c.translate(Math.round(x * 2) / 2 + (o.wind > 0 ? Math.sin(o.t * 70) : 0), Math.round((fy + dy) * 2) / 2); c.scale((o.flip ? -1 : 1) * sx * s, sy * s); c.rotate(rot);
  if (k === 'bat' || k === 'guard' || k === 'dragon') { // 날개를 따로 접었다 펴기
    const n = Math.round(W * (k === 'bat' ? .3 : .25)), f = Math.sin(t * (k === 'bat' ? 17 : 4)) * (k === 'bat' ? .55 : .16); for (const q of [-1, 1]) { c.save(); c.translate(q * (W / 2 - n), -H * .55); c.transform(1, q * f, 0, 1, 0, 0); c.drawImage(src, q < 0 ? 0 : W - n, 0, n, H, q < 0 ? -n : 0, -H * .45, n, H); c.restore(); } const b = boss ? Math.sin(t * 2.2) : 0; c.drawImage(src, n, 0, W - 2 * n, H, n - W / 2, -H - b, W - 2 * n, H + b); }
  else if (HOP.has(k) || FLY.has(k)) c.drawImage(src, -W / 2, -H);
  else { const L = boss ? 8 : k === 'hound' ? 5 : 3, w = o.walk, m = w != null, st = boss ? 4 : 2, l = m ? Math.max(0, Math.sin(w)) * st : 0, r = m ? Math.max(0, -Math.sin(w)) * st : 0, b = m ? Math.abs(Math.cos(w)) * (boss ? 2 : 1) : Math.sin(t * 2.4) * (boss ? 1.2 : 0), h = Math.floor(W / 2); c.drawImage(src, 0, H - L, h, L, -h + (m ? Math.cos(w) * 1.2 : 0), -L - l, h, L); c.drawImage(src, h, H - L, W - h, L, -(m ? Math.cos(w) * 1.2 : 0), -L - r, W - h, L); c.save(); if (m) c.rotate(Math.sin(w) * (boss ? .025 : .05)); c.drawImage(src, 0, 0, W, H - L, -W / 2, -H + b * .6, W, H - L + .5); c.restore(); }
  c.restore(); c.globalAlpha = 1;
}
export const feet = (k, y) => y + (BOSS[k] ? 22 : ENEMIES[k].r + 1);
