// 방 지형과 구역(연결된 방) 생성, 이동과 충돌. 호스트와 참가자가 같이 사용합니다.
export const T = 16, W = 34, H = 20, PW = W * T, PH = H * T, CX = PW / 2, CY = PH / 2;
export const DIRS = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }, OPP = { n: 's', s: 'n', e: 'w', w: 'e' };
export const rnd = (a = 1, b = 0) => b + Math.random() * (a - b), ri = n => Math.floor(Math.random() * n), pick = a => a[ri(a.length)];
export const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const tileAt = (g, x, y) => { const tx = Math.floor(x / T), ty = Math.floor(y / T); return tx < 0 || ty < 0 || tx >= W || ty >= H ? '#' : g[ty * W + tx]; };
// room = {g:타일 문자열, lock:문 잠김}. 문 타일 d는 잠기면 벽이 됩니다.
export const solidT = (c, lock) => c === '#' || c === 'c' || (c === 'd' && lock);
export const solid = (room, x, y) => solidT(tileAt(room.g, x, y), room.lock);
const hitBox = (room, x, y, r) => solid(room, x - r, y - r) || solid(room, x + r, y - r) || solid(room, x - r, y + r) || solid(room, x + r, y + r);
// 벽에 끼었다면 가장 가까운 빈 곳으로 빼냅니다
export function unstick(room, o, r) {
  if (!hitBox(room, o.x, o.y, r)) return;
  for (let d = 2; d < 80; d += 3) for (let a = 0; a < 6.28; a += .4) { const x = o.x + Math.cos(a) * d, y = o.y + Math.sin(a) * d; if (x > T && y > T && x < PW - T && y < PH - T && !hitBox(room, x, y, r)) { o.x = x; o.y = y; return; } }
}
export function moveIn(room, o, dx, dy, r) {
  let hit = false;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 6)); dx /= steps; dy /= steps;
  for (let i = 0; i < steps; i++) {
    if (!hitBox(room, o.x + dx, o.y, r)) o.x += dx; else hit = true;
    if (!hitBox(room, o.x, o.y + dy, r)) o.y += dy; else hit = true;
  }
  return hit;
}
// 플레이어 이동 한 단계 (참가자 쪽 예측과 호스트가 공유)
export function stepPlayer(room, o, mx, my, spd, dt, noslip) {
  const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; }
  const ice = !noslip && tileAt(room.g, o.x, o.y + 4) === 'i';
  const k = 1 - Math.exp(-(ice ? 2.2 : 18) * dt);
  o.vx += (mx * spd - o.vx) * k; o.vy += (my * spd - o.vy) * k;
  moveIn(room, o, o.vx * dt, o.vy * dt, 5);
}
export function losClear(room, x1, y1, x2, y2) {
  const d = Math.hypot(x2 - x1, y2 - y1), n = Math.ceil(d / 8);
  for (let i = 1; i < n; i++) if (solid(room, x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n)) return false;
  return true;
}
const inCross = (x, y) => (x >= W / 2 - 2 && x < W / 2 + 2) || (y >= H / 2 - 2 && y < H / 2 + 2);
export function buildRoom(doors, kind, hz, crack) {
  const g = Array(W * H).fill('.'), set = (x, y, c) => { if (x > 0 && y > 0 && x < W - 1 && y < H - 1) g[y * W + x] = c; };
  for (let x = 0; x < W; x++) g[x] = g[(H - 1) * W + x] = '#';
  for (let y = 0; y < H; y++) g[y * W] = g[y * W + W - 1] = '#';
  const calm = kind !== 'fight' && kind !== 'elite' && kind !== 'exit';
  if (!calm) {
    // 문에서 문까지의 십자 길은 항상 비워 둬서 막히는 방이 없습니다.
    const put = (x, y, c) => { for (const [a, b] of [[x, y], [W - 1 - x, y], [x, H - 1 - y], [W - 1 - x, H - 1 - y]]) if (!inCross(a, b)) set(a, b, c); };
    const tpl = ri(6);
    const box = (x, y, w, h, c) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) put(x + i, y + j, c); };
    if (tpl === 0) box(6, 4, 2, 2, '#'); if (tpl === 1) { box(5, 4, 5, 1, '#'); box(5, 5, 1, 2, '#'); } if (tpl === 2) { box(5, 5, 1, 2, '#'); box(11, 4, 2, 1, '#'); }
    if (tpl === 3) box(9, 3, 1, 4, '#'); if (tpl === 4) { box(4, 3, 2, 1, '#'); box(9, 6, 3, 1, '#'); }
    const blobs = 1 + ri(2);
    for (let b = 0; b < blobs; b++) {
      const bx = 3 + ri(10), by = 2 + ri(4), bw = 2 + ri(4), bh = 1 + ri(3);
      for (let i = 0; i < bw; i++) for (let j = 0; j < bh; j++) { const x = bx + i, y = by + j; if (x < W / 2 - 2 && y < H / 2 - 2 && g[y * W + x] === '.') put(x, y, hz); }
    }
  }
  if (kind === 'boss' && hz === 'i') for (let y = 5; y < H - 5; y++) for (let x = 7; x < W - 7; x++) if (Math.hypot((x - W / 2) / 1.6, y - H / 2) < 4) g[y * W + x] = 'i';
  if (kind === 'boss' && hz !== 'i') for (const [x, y] of [[3, 3], [W - 5, 3], [3, H - 5], [W - 5, H - 5]]) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) set(x + i, y + j, hz);
  const mx = W / 2 - 1, my = H / 2 - 1, door = (d, c) => { for (let i = 0; i < 2; i++) { if (d === 'n') g[mx + i] = c; if (d === 's') g[(H - 1) * W + mx + i] = c; if (d === 'w') g[(my + i) * W] = c; if (d === 'e') g[(my + i) * W + W - 1] = c; } };
  for (const d of doors) door(d, 'd'); if (crack) door(crack, 'c');
  return g.join('');
}
export const doorSpot = d => ({ n: [CX, 26], s: [CX, PH - 26], w: [26, CY], e: [PW - 26, CY] })[d];
export function sideOf(x, y) { return y < T ? 'n' : y > PH - T ? 's' : x < T ? 'w' : 'e'; }
// 구역: rooms[], 각 방은 {gx,gy,doors:{n:id..},kind,done,g}
export function buildZone(type, hz, secret, fights = 3) {
  const rooms = [{ gx: 0, gy: 0, doors: {}, kind: 'start', done: true }], at = (x, y) => rooms.find(r => r.gx === x && r.gy === y);
  const attach = (kind, from) => {
    for (let i = 0; i < 300; i++) {
      const base = from && i < 60 ? from : pick(rooms.filter(r => r.kind !== 'secret')), d = pick(Object.keys(DIRS)), x = base.gx + DIRS[d][0], y = base.gy + DIRS[d][1];
      if (at(x, y) || Object.keys(base.doors).length > 2 || base.crack === d) continue;
      const nr = { gx: x, gy: y, doors: { [OPP[d]]: rooms.indexOf(base) }, kind, done: false };
      rooms.push(nr);
      if (kind === 'secret') { base.crack = d; nr.from = d; } else base.doors[d] = rooms.length - 1;
      return nr;
    }
  };
  if (type === 'boss') attach('boss', rooms[0]);
  else {
    let last = rooms[0];
    for (let i = 0; i < fights - 1; i++) last = attach('fight', Math.random() < .65 ? last : null) || last;
    const sp = { battle: 'fight', elite: 'elite', event: 'event', puzzle: 'puzzle', mini: 'mini' }[type];
    attach(sp, Math.random() < .5 ? rooms[1] : null); attach('exit', last);
    if (secret) attach('secret');
  }
  for (const r of rooms) r.g = buildRoom(Object.keys(r.doors), r.kind, hz, r.crack);
  return rooms;
}
export function flow(room, goals, fly) {
  const dist = new Int16Array(W * H).fill(-1), q = [];
  for (const o of goals) { const i = Math.floor(o.y / T) * W + Math.floor(o.x / T); if (i >= 0 && i < W * H && dist[i] < 0) { dist[i] = 0; q.push(i); } }
  for (let k = 0; k < q.length; k++) {
    const i = q[k];
    for (const d of [1, -1, W, -W]) { const j = i + d; if (j < 0 || j >= W * H || dist[j] >= 0 || (d === 1 && j % W === 0) || (d === -1 && i % W === 0)) continue; const c = room.g[j]; if (solidT(c, room.lock) || c === 'l' || c === 'o') continue; dist[j] = dist[i] + 1; q.push(j); }
  }
  return dist;
}
