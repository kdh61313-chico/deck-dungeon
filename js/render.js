// 캔버스 그리기: 방, 캐릭터, 탄, 이펙트
import { CHAPTERS, ELEM, CLASSES, CARDS, ENEMIES, EMOTES, TAU } from './data.js';
import { T, W, H, PW, PH, CX, CY, clamp } from './map.js';
import { hero, foe, PROPS, BOSS } from './sprites.js';
import { play } from './audio.js';
export const cam = { x: CX, y: CY, z: 3, shake: 0, w: 0, h: 0 };
export const PCOL = ['#ff8a7a', '#7adf8a', '#8ab4ff', '#ffd86a'];
const BUL = { arrow: '#f4e6c0', bigarrow: '#fff', orb: '#c79cff', light: '#fff3b0', fire: '#ff8a3c', ice: '#8fe8ff', wind: '#a8f0b0', bolt: '#ffe95c', tornado: '#c8f5d0', wave: '#ffb45c', eice: '#5cc8ff', efire: '#ff5a2c', elight: '#ffcf3c', estar: '#e07aff' };
let cv, x, tiles, tileKey = '', parts = [], nums = [], fxs = [], bubbles = {}, pings = [], flash = {}, hurtT = 0; export let banner = null;
export function init(c) { cv = c; x = c.getContext('2d'); addEventListener('resize', size); size(); }
export function size() { const d = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight; cv.width = w * d; cv.height = h * d; cam.d = d; cam.z = h > w ? w / 270 : Math.max(w / 470, h / 265); cam.w = w / cam.z; cam.h = h / cam.z; }
export const toWorld = (sx, sy) => [sx / cam.z + cam.x - cam.w / 2, sy / cam.z + cam.y - cam.h / 2];
export const toScreen = (wx, wy) => [(wx - cam.x + cam.w / 2) * cam.z, (wy - cam.y + cam.h / 2) * cam.z];
const hash = (a, b) => { let n = (a * 374761393 + b * 668265263) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
function bake(room, ch) { // 방 바닥을 한 번만 그려 둡니다
  const key = room.g + room.lock + ch; if (key === tileKey) return; tileKey = key; tiles ||= document.createElement('canvas'); tiles.width = PW; tiles.height = PH; const c = tiles.getContext('2d'), P = CHAPTERS[ch].col, px = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(a, b, w, h); };
  const at = (i, j) => i < 0 || j < 0 || i >= W || j >= H ? '#' : room.g[j * W + i];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const t = at(i, j), X = i * T, Y = j * T, r = hash(i, j + ch * 99);
    px(X, Y, T, T, (i + j) % 2 ? P.f1 : P.f2);
    if (t === '.') { if (r < .18) { px(X + 3 + r * 40, Y + 5, 4, 1, 'rgba(0,0,0,.18)'); px(X + 5 + r * 30, Y + 6, 2, 2, 'rgba(0,0,0,.14)'); } else if (r > .9) px(X + 4, Y + 9, 3, 2, 'rgba(255,255,255,.08)'); if (at(i, j - 1) === '#') px(X, Y, T, 4, 'rgba(0,0,0,.28)'); }
    if (t === 'i') { px(X, Y, T, T, '#5fa5cf'); px(X, Y, T, T, (i + j) % 2 ? 'rgba(255,255,255,.10)' : 'rgba(255,255,255,.02)'); px(X + 2 + r * 6, Y + 3, 5, 1, '#c8efff'); px(X + 4 + r * 5, Y + 10, 3, 1, '#a5dcf5'); }
    if (t === 'l') { px(X, Y, T, T, '#d8461c'); px(X + r * 9, Y + 3, 6, 3, '#ff8a2c'); px(X + 2 + r * 7, Y + 10, 4, 2, '#ffc44c'); if (at(i, j - 1) !== 'l') px(X, Y, T, 3, '#5a1c10'); }
    if (t === 'o') { px(X, Y, T, T, ch === 3 ? '#07040f' : '#6fa3d6'); if (r > .6) px(X + 2, Y + 7, 9, 3, ch === 3 ? '#1b1233' : '#a9cbea'); if (ch === 3 && r < .3) px(X + 6, Y + 6, 1, 1, '#fff'); if (at(i, j - 1) !== 'o') { px(X, Y, T, 5, P.w2); px(X, Y + 5, T, 1, 'rgba(0,0,0,.3)'); } }
    if (t === '#' || t === 'c' || (t === 'd' && room.lock)) {
      const front = j + 1 < H && !['#', 'c'].includes(at(i, j + 1)) && !(at(i, j + 1) === 'd'); px(X, Y, T, T, P.w1); px(X, Y, T, 2, P.wt);
      if (front) { px(X, Y + 7, T, 9, P.w2); px(X, Y + 7, T, 1, 'rgba(0,0,0,.35)'); px(X + (j % 2 ? 4 : 10), Y + 8, 1, 4, 'rgba(0,0,0,.3)'); px(X, Y + 12, T, 1, 'rgba(0,0,0,.25)'); } else if (r < .4) px(X + r * 20, Y + 7, 4, 1, 'rgba(0,0,0,.2)');
      if (t === 'c') { c.strokeStyle = '#17131f'; c.beginPath(); c.moveTo(X + 8, Y); c.lineTo(X + 5, Y + 6); c.lineTo(X + 11, Y + 10); c.lineTo(X + 7, Y + 16); c.moveTo(X + 11, Y + 10); c.lineTo(X + 16, Y + 7); c.stroke(); }
      if (t === 'd') { px(X + 1, Y + 1, 14, 14, '#4a3226'); for (let k = 0; k < 3; k++) px(X + 2 + k * 5, Y + 2, 3, 12, '#6e4c38'); px(X + 1, Y + 7, 14, 2, '#c9a03c'); }
    } else if (t === 'd') { px(X, Y, T, T, '#1a1524'); px(X + 3, Y + 3, 10, 10, 'rgba(255,233,92,.28)'); }
  }
}
const part = (px, py, c, n, s = 60, l = .45) => { for (let i = 0; i < n && parts.length < 350; i++) { const a = Math.random() * TAU, v = s * (.3 + Math.random()); parts.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c, t: l * (.5 + Math.random() * .7), z: Math.random() < .3 ? 3 : 2 }); } };
export function say(i, t, d = 2.2) { bubbles[i] = { t, d }; }
export const clearFx = () => { parts = []; nums = []; fxs = []; };
export function fx(list, ctx) {
  for (const f of list) {
    const [k, a, b, c, d, e, g] = f;
    if (k === 'n') { nums.push({ x: a, y: b, v: d === 'g' ? '+' + c + 'G' : c, k: d, t: .75 }); if (nums.length > 60) nums.shift(); if (!['h', 'p', 'g'].includes(d)) play('hit'); }
    else if (k === 'txt') { nums.push({ x: a, y: b, v: c, k: d, t: 1.1, big: 1 }); part(a, b + 12, ELEM[d]?.[1] || '#fff', 8); }
    else if (k === 'burst') part(a, b, c, d); else if (k === 'ring') fxs.push({ k, x: a, y: b, r: c, c: d, t: .45, m: .45 });
    else if (k === 'nova') { fxs.push({ k, x: a, y: b, r: c, c: ELEM[d]?.[1] || '#fff', t: .32, m: .32 }); part(a, b, ELEM[d]?.[1] || '#fff', Math.min(14, c / 4), c * 2, .3); if (c > 38) shake(2); }
    else if (k === 'slash') fxs.push({ k, x: a, y: b, a: c / 100, r: d, w: e / 100, c: ELEM[g][1], t: .16, m: .16 });
    else if (k === 'bolt' || k === 'link') fxs.push({ k, x: a, y: b, x2: c, y2: d, t: .22, m: .22 }); else if (k === 'beam') { fxs.push({ k, x: a, y: b, a: c / 100, r: d, w: e, t: .25, m: .25 }); shake(2); }
    else if (k === 'die') { part(a, b, ENEMIES[c].boss ? '#ffe95c' : '#e8e8f0', ENEMIES[c].boss ? 60 : 9, ENEMIES[c].boss ? 140 : 60, ENEMIES[c].boss ? 1 : .4); play('foe'); if (ENEMIES[c].boss) shake(9); }
    else if (k === 'spawn') fxs.push({ k, x: a, y: b, t: c / 100, m: c / 100 }); else if (k === 'snd') play(a); else if (k === 'fall') { part(a, b, '#ffffff', 10, 30); play('no'); }
    else if (k === 'hurt') { if (a === ctx.me) { hurtT = .3; shake(3); play('hurt'); } } else if (k === 'emote') say(a, EMOTES[b] || '👍'); else if (k === 'ping') { pings.push({ x: a, y: b, i: c, t: 3 }); play('ping'); }
    else if (k === 'boo') { fxs.push({ k: 'boo', x: a, y: b, t: 1, m: 1 }); play('boo'); } else if (k === 'cast') { if (a !== ctx.me && CARDS[b]) say(a, CARDS[b].name, .9); }
    else if (k === 'clear') { banner = { a: b ? '승리!' : '방 클리어', b: '', t: 1.6 }; play(a ? 'win' : 'buy'); } else if (k === 'zone') banner = { a: CHAPTERS[a].name, b, t: 2.6 }; else if (k === 'boss') { banner = { a: ENEMIES[a].name, b: '보스 등장', t: 2.4 }; play('roar'); shake(6); }
  }
}
export const shake = n => { cam.shake = Math.min(9, Math.max(cam.shake, n)); };
const spr = (im, px, py, flip, s = 1, sy = 1, al = 1) => { x.globalAlpha = al; x.save(); x.translate(Math.round(px * 2) / 2, Math.round(py * 2) / 2); x.scale(flip ? -s : s, s * sy); x.drawImage(im, -im.width / 2, -im.height); x.restore(); x.globalAlpha = 1; };
const text = (s, px, py, c, sz = 8, bold, o = 'rgba(16,12,24,.9)') => { x.font = `${bold ? 'bold ' : ''}${sz}px Galmuri, sans-serif`; x.textAlign = 'center'; x.lineWidth = 2.5; x.strokeStyle = o; x.lineJoin = 'round'; x.strokeText(s, px, py); x.fillStyle = c; x.fillText(s, px, py); };
const circ = (px, py, r, fill, stroke, lw = 1) => { x.beginPath(); x.arc(px, py, Math.max(.1, r), 0, TAU); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); } };
function weapon(cls, a, px, py, atk) {
  x.save(); x.translate(px, py - 6); x.rotate(a); x.translate(7 + atk * 3, 0); const r = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  if (cls === 'w') { r(-2, -1, 3, 2, '#7a5230'); r(1, -3, 1, 6, '#ffd35c'); r(2, -1.5, 9, 3, '#17131f'); r(2, -1, 8, 2, '#e4ecf5'); } if (cls === 'a') { x.strokeStyle = '#8a5a30'; x.lineWidth = 2; x.beginPath(); x.arc(-3, 0, 7, -1.2, 1.2); x.stroke(); x.strokeStyle = '#eee'; x.lineWidth = .5; x.beginPath(); x.moveTo(-.5, -6.5); x.lineTo(-2 - atk * 2, 0); x.lineTo(-.5, 6.5); x.stroke(); }
  if (cls === 'm') { r(-5, -1, 11, 2, '#6e4a2c'); r(5, -2.5, 5, 5, '#17131f'); r(6, -1.5, 3, 3, '#c79cff'); } if (cls === 'h') { r(-3, -1, 7, 2, '#c9a03c'); r(3, -3, 2, 6, '#ffe95c'); r(1, -1, 6, 2, '#ffe95c'); } x.restore();
}
function drawP(p, st, t, me) {
  const [i, px, py, aim, hp, mhp, sh, fl] = p, info = st.ps.find(q => q.i === i); if (!info) return; const mv = p.mv, name = info.name;
  if (fl & 1) { spr(foe('ghost'), px, py + 6 + Math.sin(t * 3 + i) * 2, Math.cos(aim) < 0, 1, 1, .6); text(name, px, py - 13, '#c9d2f5', 7); }
  else {
    circ(px, py + 6, 6, 'rgba(0,0,0,.3)'); if (me) circ(px, py + 5, 8, null, 'rgba(255,255,255,.5)', .7); const al = fl & 8 ? .35 : fl & 64 ? .3 : fl & 16 && Math.sin(t * 40) > 0 ? .55 : 1, bob = mv ? Math.abs(Math.sin(t * 11 + i)) * 2 : 0, up = Math.sin(aim) < -.4; x.globalAlpha = al;
    if (up) weapon(info.cls, aim, px, py, 0); x.globalAlpha = 1; if (fl & 4) spr(hero(info.cls, info.path), px - Math.cos(aim) * 7, py + 7, Math.cos(aim) < 0, 1, 1, .3); spr(hero(info.cls, info.path), px, py + 7 - bob, Math.cos(aim) < 0, 1, mv ? 1 : 1 + Math.sin(t * 3 + i) * .025, al); if (!up) { x.globalAlpha = al; weapon(info.cls, aim, px, py, 0); x.globalAlpha = 1; }
    if (fl & 2) { x.strokeStyle = '#dff1ff'; x.lineWidth = 3; x.beginPath(); x.arc(px, py, 13, aim - 1, aim + 1); x.stroke(); } if (sh > 0) circ(px, py - 1, 12, 'rgba(120,200,255,.13)', 'rgba(150,215,255,.75)'); if (fl & 32 && Math.random() < .12) parts.push({ x: px + Math.random() * 14 - 7, y: py + 6, vx: 0, vy: -28, c: '#ffe95c', t: .5, z: 1 });
    const w = 18, y = py - 15; x.fillStyle = '#17131f'; x.fillRect(px - w / 2 - 1, y - 1, w + 2, 4); x.fillStyle = hp / mhp < .3 ? '#ff5a4a' : '#5fe07a'; x.fillRect(px - w / 2, y, w * hp / mhp, 2); if (!me) text(name, px, y - 3, PCOL[i], 7);
  }
  const b = bubbles[i]; if (b) { const s = String(b.t), em = s.length <= 2; if (em) { x.font = '16px sans-serif'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText(s, px, py - 24 - Math.min(1, b.d) * 2); } else text(s, px, py - 26, '#fff', 7); }
}
function drawBul(k, px, py, a) {
  const c = BUL[k] || '#fff'; x.save(); x.translate(px, py); const bad = k[0] === 'e' && k !== 'e';
  if (k === 'arrow' || k === 'bigarrow') { x.rotate(a); const n = k === 'arrow' ? 1 : 1.8; x.fillStyle = '#17131f'; x.fillRect(-7 * n, -1.5 * n, 14 * n, 3 * n); x.fillStyle = '#a8794a'; x.fillRect(-6 * n, -.5 * n, 10 * n, n); x.fillStyle = c; x.fillRect(3 * n, -n, 3 * n, 2 * n); }
  else if (k === 'wave') { x.rotate(a); x.fillStyle = c; x.fillRect(-4, -12, 5, 24); x.fillStyle = '#fff3d0'; x.fillRect(0, -9, 3, 18); } else if (k === 'tornado') { const t = performance.now() / 60; x.fillStyle = c; for (let i = 0; i < 6; i++) x.fillRect(-4 - i * 2 + Math.sin(t + i) * 3, 10 - i * 5, 8 + i * 4, 3); }
  else if (bad) { circ(0, 0, 4.6, '#17131f'); circ(0, 0, 3.8, c); circ(0, 0, 1.8, '#fff'); } else { const big = k === 'fire' || k === 'ice' ? 5 : 4; x.rotate(a); x.fillStyle = '#17131f'; x.fillRect(-big - 1, -big + 1, big * 2 + 2, big * 2 - 2); x.fillStyle = c; x.fillRect(-big, -big + 2, big * 2, big * 2 - 4); x.fillStyle = '#fff'; x.fillRect(0, -1, big - 1, 2); if (Math.random() < .4) parts.push({ x: px, y: py, vx: 0, vy: 0, c, t: .25, z: 2 }); }
  x.restore();
}
const ZC = { rain: '#e8dcb0', snow: '#a9e6ff', heal: '#8df0a0', wall: '#fff3b0', vine: '#6fc06a', time: '#c79cff', lava: '#ff6a2c' };
function drawZone(z, t) {
  const [id, k, px, py, r, a, b, len] = z;
  if (k === 'warn') { circ(px, py, r, 'rgba(255,60,50,.16)', 'rgba(255,90,70,.9)', 1); circ(px, py, r * a / 100, 'rgba(255,80,50,.28)'); } else if (k === 'aim') circ(px, py, r, 'rgba(255,240,160,.10)', 'rgba(255,240,160,.55)');
  else if (k === 'line') { x.save(); x.translate(px, py); x.rotate(b / 100); x.fillStyle = `rgba(255,70,50,${.12 + a / 400})`; x.fillRect(0, -r, len, r * 2); x.fillStyle = 'rgba(255,120,90,.8)'; x.fillRect(0, -r, len, .7); x.fillRect(0, r - .7, len, .7); x.restore(); }
  else if (k === 'trap') { x.fillStyle = '#17131f'; x.fillRect(px - 6, py - 3, 12, 6); x.fillStyle = '#aab3c5'; for (let i = 0; i < 4; i++) x.fillRect(px - 5 + i * 3, py - 2 - (i % 2), 2, 4); }
  else if (k === 'sumo') { circ(px, py, r, 'rgba(255,230,120,.10)', '#ffe95c', 2.5); } else { const c = ZC[k] || '#fff'; x.globalAlpha = Math.min(1, a / 6) * .24; circ(px, py, r, c); x.globalAlpha = Math.min(1, a / 6) * .8; circ(px, py, r, null, c, 1.2); x.globalAlpha = 1; if (Math.random() < .5) { const q = Math.random() * TAU, d = Math.sqrt(Math.random()) * r; parts.push({ x: px + Math.cos(q) * d, y: py + Math.sin(q) * d - (k === 'rain' ? 20 : 0), vx: 0, vy: k === 'rain' ? 120 : k === 'snow' ? 20 : -22, c, t: .3, z: k === 'rain' ? 1 : 2 }); } }
}
export function draw(v, st, me, dt, t) {
  const ch = st.chapter, P = CHAPTERS[ch].col; bake(st.room, ch);
  const my = v.p.find(p => p[0] === me); if (my) { const f = 1 - Math.exp(-9 * dt), lim = (c, full, view) => view >= full + 16 ? full / 2 : Math.max(view / 2 - 8, Math.min(full - view / 2 + 8, c)); cam.x += (lim(my[1], PW, cam.w) - cam.x) * f; const bar = 118 / cam.z, top = cam.h / 2 - 8, bot = PH + bar - cam.h / 2; cam.y += ((bot < top ? (PH + bar) / 2 : clamp(my[2], top, bot)) - cam.y) * f; }
  cam.shake = Math.max(0, cam.shake - dt * 20); const sx = (Math.random() - .5) * cam.shake, sy = (Math.random() - .5) * cam.shake, s = cam.z * cam.d;
  x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = P.bg; x.fillRect(0, 0, cv.width, cv.height); x.setTransform(s, 0, 0, s, (cam.w / 2 - cam.x + sx) * s, (cam.h / 2 - cam.y + sy) * s); x.imageSmoothingEnabled = false; x.drawImage(tiles, 0, 0);
  if (v.pl) { const [a, b, w, h] = v.pl; x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(a - w / 2, b - h / 2 + 4, w, h); x.fillStyle = P.w2; x.fillRect(a - w / 2, b - h / 2, w, h); x.fillStyle = P.wt; x.fillRect(a - w / 2, b - h / 2, w, h - 5); }
  for (const z of v.z) drawZone(z, t);
  for (const [, k, px, py, on, lb] of v.r) {
    if (k === 'plate') { x.fillStyle = '#17131f'; x.fillRect(px - 13, py - 13, 26, 26); x.fillStyle = on ? '#ffe95c' : '#7d86a3'; x.fillRect(px - 11, py - 11, 22, on ? 22 : 20); if (lb) text(lb, px, py + 5, '#fff', 14, 1); continue; }
    if (k === 'portal') { for (let i = 3; i > 0; i--) circ(px, py, i * 6 + Math.sin(t * 4 + i) * 2, ['#fff', '#c79cff', '#8f5cff', '#4b2a9c'][i]); text(lb, px, py - 26, '#e8dcff', 8); if (Math.random() < .3) part(px, py, '#c79cff', 1, 40, .7); continue; }
    circ(px, py + 14, 14, 'rgba(0,0,0,.25)'); spr(PROPS[k], px, py + 16 + (k === 'shard' ? Math.sin(t * 3) * 3 - 6 : 0), 0, k === 'kiosk' ? 1.5 : 1.4); text(lb, px, py - (k === 'kiosk' ? 13 : 12), '#fff', 8);
  }
  for (const [, k, px, py] of v.u) { const b = Math.sin(t * 5 + px) * 1.5; if (k === 'heart') { x.fillStyle = '#17131f'; x.fillRect(px - 5, py - 5 + b, 10, 9); x.fillStyle = '#ff5a7a'; x.fillRect(px - 4, py - 4 + b, 3, 3); x.fillRect(px + 1, py - 4 + b, 3, 3); x.fillRect(px - 4, py - 2 + b, 8, 3); x.fillRect(px - 2, py + 1 + b, 4, 2); } else { const r = k === 'bag' ? 6 : k === 'mcoin' ? 5 : 3.4, w = Math.abs(Math.cos(t * 4 + px)); x.fillStyle = '#17131f'; x.fillRect(px - r * w - 1, py - r - 1 + b, r * 2 * w + 2, r * 2 + 2); x.fillStyle = '#ffcf3c'; x.fillRect(px - r * w, py - r + b, r * 2 * w, r * 2); x.fillStyle = '#fff3b0'; x.fillRect(px - r * w, py - r + b, r * w * .7, r * 2); } }
  const ents = [];
  for (const e of v.e) ents.push([e[3], () => {
    const [id, k, px, py, hp, fl] = e, im = foe(k), bs = BOSS[k], s = bs ? 2 : fl & 16 ? 1.5 : k === 'mini' ? .75 : 1, fly = k === 'bat' || k === 'cloud' || k === 'wisp', fy = fly ? Math.sin(t * 6 + id) * 2 - 4 : 0, r = ENEMIES[k].r, by = py + (bs ? 20 : im.height / 2 * s), q = flash[id] ||= { hp, t: 0 }; if (hp < q.hp) q.t = .09; q.hp = hp; q.t -= dt; q.s = t;
    circ(px, by - 1, r * (bs ? 1 : .9), 'rgba(0,0,0,.3)'); const wob = 1 + Math.sin(t * 8 + id) * (k.includes('slime') || k === 'mini' ? .1 : .03); if (fl & 16) circ(px, py, r + 8 + Math.sin(t * 5) * 2, 'rgba(255,90,200,.16)', 'rgba(255,120,220,.7)'); spr(q.t > 0 ? im.white : im, px + (fl & 32 ? Math.random() * 2 - 1 : 0), by + fy, fl & 64, s, wob);
    if (fl & 8) { x.globalAlpha = .55; x.fillStyle = '#8fe8ff'; x.fillRect(px - r - 1, py - r - 2, r * 2 + 2, r * 2 + 4); x.globalAlpha = 1; } const ic = [[1, '#7fe0ff'], [2, '#ff7a3c'], [4, '#fff3b0'], [128, '#ff5ad0']].filter(q => fl & q[0]); ic.forEach(([, c], i) => { x.fillStyle = '#17131f'; x.fillRect(px - ic.length * 3 + i * 6, py - r - 15, 5, 5); x.fillStyle = c; x.fillRect(px - ic.length * 3 + 1 + i * 6, py - r - 14, 3, 3); });
    if (!bs && hp < 100) { const w = fl & 16 ? 26 : 14; x.fillStyle = '#17131f'; x.fillRect(px - w / 2 - 1, py - r - 9, w + 2, 4); x.fillStyle = '#ff5a4a'; x.fillRect(px - w / 2, py - r - 8, w * hp / 100, 2); }
  }]);
  for (const [id, k, px, py] of v.m) ents.push([py, () => { if (k === 'golem') spr(foe('statue'), px, py + 8, 0, 1); else if (k === 'dragon') spr(foe('dragon'), px, py + 14, 0, 1.1); else { circ(px, py, 5 + Math.sin(t * 7 + id), 'rgba(199,156,255,.35)'); circ(px, py, 3, '#e8d8ff'); } }]);
  for (const p of v.p) ents.push([p[2], () => drawP(p, st, t, p[0] === me)]);
  ents.sort((a, b) => a[0] - b[0]).forEach(e => e[1]()); if (Math.random() < .01) for (const k in flash) if (t - flash[k].s > 3) delete flash[k];
  for (const b of v.b) drawBul(b[1], b[2], b[3], b[4]);
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; if ((p.t -= dt) <= 0) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .94; p.vy *= .94; x.fillStyle = p.c; x.fillRect(p.x, p.y, p.z, p.z); }
  for (let i = fxs.length - 1; i >= 0; i--) {
    const f = fxs[i], u = 1 - (f.t -= dt) / f.m; if (f.t <= 0) { fxs.splice(i, 1); continue; } x.globalAlpha = 1 - u;
    if (f.k === 'ring') circ(f.x, f.y, f.r * u + 3, null, f.c, 2); if (f.k === 'nova') { circ(f.x, f.y, f.r * Math.min(1, u * 1.6), f.c); x.globalAlpha = 1 - u; circ(f.x, f.y, f.r * Math.min(1, u * 1.6), null, '#fff', 2); } if (f.k === 'slash') { x.strokeStyle = f.c; x.lineWidth = 7 * (1 - u) + 1; x.beginPath(); x.arc(f.x, f.y, f.r * .8, f.a - f.w / 2, f.a - f.w / 2 + f.w * Math.min(1, u * 2)); x.stroke(); }
    if (f.k === 'bolt' || f.k === 'link') { x.strokeStyle = f.k === 'bolt' ? '#ffe95c' : '#e8e8f0'; x.lineWidth = 2; x.beginPath(); x.moveTo(f.x, f.y); for (let j = 1; j < 5; j++) x.lineTo(f.x + (f.x2 - f.x) * j / 5 + (f.k === 'bolt' ? Math.random() * 10 - 5 : 0), f.y + (f.y2 - f.y) * j / 5 + (f.k === 'bolt' ? Math.random() * 10 - 5 : 0)); x.lineTo(f.x2, f.y2); x.stroke(); }
    if (f.k === 'beam') { x.save(); x.translate(f.x, f.y); x.rotate(f.a); x.fillStyle = '#ffe9a0'; x.fillRect(0, -f.w, f.r, f.w * 2); x.fillStyle = '#fff'; x.fillRect(0, -f.w / 2, f.r, f.w); x.restore(); } if (f.k === 'spawn') { x.globalAlpha = .9; circ(f.x, f.y, 11 * (1 - u) + 2, null, '#ff7a6a', 1.5); circ(f.x, f.y, 3, '#ff7a6a'); } if (f.k === 'boo') { x.globalAlpha = 1; text('우워어~', f.x, f.y - 22 - u * 8, '#d8e0ff', 9); } x.globalAlpha = 1;
  }
  for (let i = nums.length - 1; i >= 0; i--) { const n = nums[i]; if ((n.t -= dt) <= 0) { nums.splice(i, 1); continue; } n.y -= dt * 22; x.globalAlpha = Math.min(1, n.t * 3); text(n.k === 'h' ? '+' + n.v : n.v, n.x, n.y, n.k === 'h' ? '#7df09a' : n.k === 'p' ? '#ff6a5a' : n.k === 'c' ? '#ffcf3c' : n.k === 'g' ? '#ffcf3c' : ELEM[n.k]?.[1] || '#fff', n.big ? 11 : n.k === 'c' ? 11 : 8, n.big || n.k === 'c'); x.globalAlpha = 1; }
  for (let i = pings.length - 1; i >= 0; i--) { const p = pings[i]; if ((p.t -= dt) <= 0) { pings.splice(i, 1); continue; } circ(p.x, p.y, 8 + (p.t * 14) % 12, null, PCOL[p.i], 2); text('▼', p.x, p.y - 6 + Math.sin(t * 8) * 3, PCOL[p.i], 10); }
  for (const k in bubbles) if ((bubbles[k].d -= dt) <= 0) delete bubbles[k];
  x.setTransform(cam.d, 0, 0, cam.d, 0, 0); const w = innerWidth, h = innerHeight; if (hurtT > 0) { hurtT -= dt; const g = x.createRadialGradient(w / 2, h / 2, h * .3, w / 2, h / 2, Math.hypot(w, h) / 2); g.addColorStop(0, 'rgba(255,0,0,0)'); g.addColorStop(1, `rgba(255,30,20,${hurtT * 1.6})`); x.fillStyle = g; x.fillRect(0, 0, w, h); }
  if (banner) { banner.t -= dt; const a = Math.min(1, banner.t * 2), z = Math.min(44, w / 14); x.globalAlpha = Math.max(0, a); text(banner.a, w / 2, h * .3, '#fff', z, 1); if (banner.b) text(banner.b, w / 2, h * .3 + z * .8, '#ffe95c', z * .45); x.globalAlpha = 1; if (banner.t <= 0) banner = null; }
}
