// 방을 미리 그려 두는 곳: 바닥(base)과, 캐릭터보다 앞에 놓이는 벽 윗면(tops)
import { CHAPTERS } from './data.js';
import { T, W, H, PW, PH } from './map.js';
import { tone } from './sprites.js';
export const hash = (a, b) => { let n = (a * 374761393 + b * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const TH = [
  { slab: ['#33506f', '#2e4967', '#385878', '#2b4461'], gr: '#1f3049', cap: '#cfe9f7', cap2: '#8fbcd8', brick: ['#55789b', '#4c6d90', '#5f84a8'], mor: '#2c4260' },
  { slab: ['#453236', '#3d2b30', '#4c383a', '#38272c'], gr: '#22161b', cap: '#6e4b48', cap2: '#533536', brick: ['#5c3a39', '#513131', '#684340'], mor: '#2a1719' },
  { slab: ['#d9d2bd', '#cfc7b0', '#e2dcc9', '#c8c0a8'], gr: '#a89f86', cap: '#fffaf0', cap2: '#e4d9bd', brick: ['#d6c9a8', '#cabd9a', '#e0d4b6'], mor: '#a08f68' },
  { slab: ['#2f2650', '#282045', '#372d5c', '#241c3e'], gr: '#150f28', cap: '#8f78d8', cap2: '#5f4ba0', brick: ['#4a3b80', '#413373', '#54448e'], mor: '#231a42' }];
const mk = () => { const c = document.createElement('canvas'); c.width = PW; c.height = PH + 16; return c; };
export const R = { base: null, tops: null, torches: [], lava: [], key: '' };
export function bake(room, ch, seed) {
  const key = room.g + room.lock + ch; if (key === R.key) return; R.key = key; R.base ||= mk(); R.tops ||= mk(); R.torches = []; R.lava = []; const c = R.base.getContext('2d'), q = R.tops.getContext('2d'), P = TH[ch]; c.clearRect(0, 0, PW, PH + 16); q.clearRect(0, 0, PW, PH + 16);
  const px = (x, y, w, h, f, k = c) => { k.fillStyle = f; k.fillRect(x, y, w, h); }, at = (i, j) => i < 0 || j < 0 || i >= W || j >= H ? '#' : room.g[j * W + i], S = seed * 31 + ch * 7, wall = t => t === '#' || t === 'c' || (t === 'd' && room.lock), rn = (i, j, n = 0) => hash(i + n * 57 + S, j + n * 131);
  // 바닥: 크기가 다른 돌판을 이어 붙임
  const done = new Set(); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (wall(at(i, j)) || at(i, j) === 'o' || done.has(j * W + i)) continue; const r = rn(i, j), free = (a, b) => !wall(at(a, b)) && at(a, b) !== 'o' && !done.has(b * W + a); let w = 1, h = 1; if (r < .34 && free(i + 1, j)) w = 2; else if (r < .52 && free(i, j + 1)) h = 2; else if (r < .66 && free(i + 1, j) && free(i, j + 1) && free(i + 1, j + 1)) w = h = 2; for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) done.add((j + b) * W + i + a);
    const X = i * T, Y = j * T, w2 = w * T, h2 = h * T, col = P.slab[Math.floor(rn(i, j, 1) * 4)]; px(X, Y, w2, h2, P.gr); px(X, Y, w2 - 1, h2 - 1, col); px(X, Y, w2 - 1, 1, tone(col, .13)); px(X, Y, 1, h2 - 1, tone(col, .08)); px(X, Y + h2 - 2, w2 - 1, 1, tone(col, -.14)); px(X, Y, 1, 1, P.gr); px(X + w2 - 2, Y, 1, 1, P.gr); px(X, Y + h2 - 2, 1, 1, P.gr);
    for (let n = 0; n < w * h * 4; n++) { const a = rn(i, j, n + 5), b = rn(i, j, n + 25); px(X + 2 + a * (w2 - 5) | 0, Y + 2 + b * (h2 - 5) | 0, 1 + (a * 10 & 1), 1, tone(col, b > .5 ? .09 : -.12)); }
    if (rn(i, j, 3) < .15) { let a = X + 3 + rn(i, j, 4) * (w2 - 8), b = Y + 2; for (let n = 0; n < h2 - 6; n++) { a += rn(i, j + n, 6) * 2.4 - 1.2; px(a | 0, b + n, 1, 1, ch === 1 && rn(i, j, 7) < .5 ? (n % 3 ? '#c8481f' : '#ff9a3c') : tone(col, -.35)); } }
    if (ch === 2 && w === 2 && h === 2) { px(X + 14, Y + 5, 3, 20, '#d6b566'); px(X + 5, Y + 14, 20, 3, '#d6b566'); px(X + 12, Y + 12, 7, 7, '#c79c44'); px(X + 13, Y + 13, 5, 5, '#f4e3ae'); } if (ch === 3 && rn(i, j, 8) < .16) { px(X + 7, Y + 5, 1, 5, '#b9a2ff'); px(X + 5, Y + 7, 5, 1, '#b9a2ff'); px(X + 7, Y + 7, 1, 1, '#fff'); }
    if (ch === 0 && rn(i, j, 9) < .02) { const a = X + 3 + rn(i, j, 2) * 5; px(a, Y + 5, 9, 5, '#dff2fb'); px(a + 1, Y + 4, 6, 1, '#fff'); px(a + 1, Y + 10, 7, 1, '#a9cde2'); }
  }
  const near = (i, j, t) => [at(i, j - 1) === t, at(i + 1, j) === t, at(i, j + 1) === t, at(i - 1, j) === t];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const t = at(i, j), X = i * T, Y = j * T, r = rn(i, j, 11);
    if (t === 'i' || t === 'l') { const ice = t === 'i', [u, e, d, l] = near(i, j, t), A = ice ? '#7cc4e8' : '#e0521c', rim = ice ? '#e6f8ff' : '#2a1010', x0 = X + (l ? 0 : 1), y0 = Y + (u ? 0 : 1), w = 16 - (l ? 0 : 1) - (e ? 0 : 1), h = 16 - (u ? 0 : 1) - (d ? 0 : 1); px(x0, y0, w, h, A); if (!u) px(x0, y0, w, ice ? 1 : 3, rim); if (!ice && !u) px(x0, y0 + 3, w, 1, '#8a2410'); if (!l) px(x0, y0, 1, h, rim); if (!e) px(x0 + w - 1, y0, 1, h, rim); if (!d) px(x0, y0 + h - 1, w, 1, ice ? '#4a93bd' : rim);
      for (const [a, b, x, y] of [[u, l, 0, 0], [u, e, 14, 0], [d, l, 0, 14], [d, e, 14, 14]]) if (!a && !b) px(X + x, Y + y, 2, 2, P.gr); if (ice) { for (let n = 0; n < 5; n++) px(X + 3 + r * 7 + n, Y + 9 - n, 1, 2, 'rgba(255,255,255,.55)'); if (r > .5) for (let n = 0; n < 3; n++) px(X + 8 + r * 4 + n, Y + 13 - n, 1, 1, '#fff'); if (r < .3) px(X + 4, Y + 4, 6, 1, '#5aa7d0'); } else { px(X + r * 8, Y + 5, 7, 4, '#ff8a2c'); px(X + 1 + r * 8, Y + 6, 4, 2, '#ffd25c'); px(X + 10 - r * 6, Y + 11, 4, 2, '#ff8a2c'); if ((i + j) % 3 === 0) R.lava.push([X + 8, Y + 8, r]); } }
    if (t === 'o' && at(i, j - 1) !== 'o') { px(X, Y, 16, 9, P.brick[0]); px(X, Y, 16, 1, P.cap); px(X, Y + 4, 16, 1, P.mor); px(X + (i % 2 ? 4 : 11), Y, 1, 4, P.mor); px(X, Y + 9, 16, 2, 'rgba(10,20,50,.35)'); }
    if (!wall(t) && t !== 'o') { if (wall(at(i, j - 1))) for (let n = 0; n < 7; n++) px(X, Y + n, 16, 1, `rgba(8,6,18,${.42 - n * .06})`); if (wall(at(i - 1, j))) for (let n = 0; n < 4; n++) px(X + n, Y, 1, 16, `rgba(8,6,18,${.26 - n * .06})`); if (wall(at(i + 1, j))) for (let n = 0; n < 3; n++) px(X + 15 - n, Y, 1, 16, `rgba(8,6,18,${.18 - n * .05})`); }
    if (t === 'd' && !room.lock) { px(X, Y, 16, 16, '#0a0812'); for (let n = 0; n < 4; n++) px(X + 2 + n, Y + 2 + n * 3, 12 - n * 2, 2, `rgba(255,214,120,${.5 - n * .1})`); }
    if (wall(t)) {
      const south = !wall(at(i, j + 1)) && j < H - 1, north = !wall(at(i, j - 1)) && j > 0, cap = (y, k) => { px(X, y, 16, 16, P.cap2, k); px(X, y, 16, 15, tone(P.cap2, r * .12 - .06), k); if (r < .5) px(X + 3 + r * 14, y + 6, 4, 1, tone(P.cap2, -.18), k); if (north) { px(X, y, 16, 3, P.cap, k); px(X, y + 3, 16, 1, tone(P.cap, -.2), k); } if (!wall(at(i - 1, j))) px(X, y, 2, 16, P.cap, k); if (!wall(at(i + 1, j))) px(X + 14, y, 2, 16, tone(P.cap2, -.25), k); };
      cap(Y, c); if (south) { px(X, Y + 4, 16, 14, P.mor); for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) { const bx = X + a * 8 - (b % 2 ? 4 : 0), f = P.brick[Math.floor(rn(i * 3 + a, j * 3 + b, 12) * 3)], x0 = Math.max(X, bx), w = Math.min(X + 16, bx + 7) - x0; if (w > 0) { px(x0, Y + 5 + b * 4, w, 3, f); px(x0, Y + 5 + b * 4, w, 1, tone(f, .16)); } } px(X, Y + 3, 16, 1, P.cap); px(X, Y + 4, 16, 1, 'rgba(0,0,0,.35)'); if (ch === 0) for (let n = 0; n < 4; n++) { const h = 2 + rn(i, j, n + 40) * 6; px(X + 1 + n * 4, Y + 4, 2, h, '#dff4ff'); px(X + 2 + n * 4, Y + 4 + h, 1, 1, '#a9dcf5'); } if (j === 0 && i % 6 === 3 && at(i, 1) === '.') R.torches.push([X + 8, Y + 8]); }
      if (north) { q.save(); q.beginPath(); q.rect(X, Y - 7, 16, 9); q.clip(); cap(Y - 7, q); q.restore(); }
      if (t === 'c') { c.strokeStyle = '#120c1a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X + 8, Y); c.lineTo(X + 4, Y + 6); c.lineTo(X + 11, Y + 10); c.lineTo(X + 6, Y + 16); c.moveTo(X + 11, Y + 10); c.lineTo(X + 16, Y + 6); c.moveTo(X + 4, Y + 6); c.lineTo(X, Y + 9); c.stroke(); }
      if (t === 'd') { px(X, Y, 16, 17, '#1a1016'); for (let n = 0; n < 4; n++) { px(X + n * 4, Y + 1, 3, 15, n % 2 ? '#7a4c2e' : '#8a5a36'); px(X + n * 4, Y + 1, 1, 15, '#a87044'); } px(X, Y + 4, 16, 2, '#4a5266'); px(X, Y + 11, 16, 2, '#4a5266'); px(X + 7, Y + 7, 2, 3, '#f2c14e'); }
    }
    if (t === '.' && r > .966 && i > 1 && j > 1 && i < W - 2 && j < H - 2 && Math.abs(i - W / 2) > 3) { // 소품
      if (ch === 0) { px(X + 4, Y + 6, 3, 7, '#8fd8f8'); px(X + 5, Y + 3, 1, 3, '#e8fbff'); px(X + 8, Y + 8, 2, 5, '#5fb4dc'); px(X + 4, Y + 6, 1, 6, '#e8fbff'); px(X + 3, Y + 13, 8, 1, 'rgba(0,0,0,.3)'); } if (ch === 1) { px(X + 4, Y + 8, 7, 2, '#d8cdb8'); px(X + 3, Y + 7, 2, 1, '#efe6d2'); px(X + 3, Y + 10, 2, 1, '#efe6d2'); px(X + 11, Y + 7, 2, 1, '#efe6d2'); px(X + 11, Y + 10, 2, 1, '#efe6d2'); }
      if (ch === 2) { for (let n = 0; n < 5; n++) px(X + 3 + n * 2, Y + 10 - (n % 2) * 3, 1, 4, n % 2 ? '#6fae5a' : '#4f8f4a'); px(X + 5, Y + 6, 2, 2, '#ff9ac0'); px(X + 9, Y + 6, 2, 2, '#fff'); } if (ch === 3) { px(X + 6, Y + 5, 3, 8, '#8f6cff'); px(X + 6, Y + 5, 1, 7, '#d8c8ff'); px(X + 9, Y + 8, 2, 5, '#5c3fc0'); }
    }
  }
}
