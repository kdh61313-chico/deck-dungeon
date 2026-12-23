// 봇이 게임을 끝까지 플레이하며 오류와 난이도를 확인합니다: npm test
import { Game } from '../js/sim.js';
import { CARDS, CLASSES, PATHS, UNLOCKS, MODS, GEAR, ARTS } from '../js/data.js';
import { doorSpot, CX, CY, PW, PH, flow, W, T } from '../js/map.js';
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), all = UNLOCKS.map(u => u.join(':'));
function walk(g, p, x, y) { const f = flow(g.room(), [{ x, y }]), tx = p.x / T | 0, ty = p.y / T | 0, i = ty * W + tx; let b = f[i] < 0 ? 999 : f[i], a = [x - p.x, y - p.y]; if (b > 1) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = f[i + dy * W + dx]; if (n >= 0 && n < b) { b = n; a = [(tx + dx) * T + 8 - p.x, (ty + dy) * T + 8 - p.y]; } } const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l]; }
export function bot(g, p, skill) {
  if (g.phase === 'vote') { if (g.votes.by[p.i] == null) g.cmd(p.pid, { t: 'vote', i: Math.random() * 3 | 0 }); return; }
  if (p.pend[0]) g.cmd(p.pid, { t: 'pend', i: Math.random() < .3 && p.pend[0].skip ? -1 : Math.random() * p.pend[0].opts.length | 0, id: p.pend[0].id });
  const r = g.room(); let push = false, mx = 0, my = 0, fire = false, aim = { x: CX, y: CY }; const near = [...g.enemies].sort((a, b) => D(a, p) - D(b, p))[0];
  if (near) {
    aim = near; fire = true; const d = D(near, p), want = p.cls === 'w' ? 20 + near.r : 115;
    if (d > want + 10) [mx, my] = walk(g, p, near.x, near.y); else if (d < want - 15) { mx = p.x - near.x; my = p.y - near.y; } else { mx = -(near.y - p.y) * .7; my = (near.x - p.x) * .7; }
    if (Math.random() < skill) { for (const z of g.strikes) if (z.foe && !z.line && D(z, p) < z.r + 12) { mx = p.x - z.x || 1; my = p.y - z.y; if (z.t < .3) g.cmd(p.pid, { t: 'dodge', mx, my }); } for (const b of g.bullets) if (b.foe && D(b, p) < 34) { mx = -b.vy; my = b.vx; if (D(b, p) < 18 && Math.random() < .5) g.cmd(p.pid, { t: 'dodge', mx, my }); } }
    for (let i = 0; i < 4; i++) if (Math.random() < .15) g.cmd(p.pid, { t: 'card', i, ax: near.x, ay: near.y });
    if (p.hp < p.mhp * .35 && !p.dead) { const k = p.cons.indexOf('hp'); if (k >= 0) g.cmd(p.pid, { t: 'item', i: k, ax: near.x, ay: near.y }); }
  } else if (g.pz) { const pl = g.props.filter(q => q.k === 'plate'), me = g.live().indexOf(p); const q = g.pz.k === 'hold' ? pl[me % pl.length] : g.pz.show > 0 || me ? null : pl[g.pz.order[g.pz.step]]; if (g.pz.k === 'seq' && !me && (g.pz.show > 0 || (q && D(q, p) < 9))) { mx = CX - p.x; my = CY - p.y; } else if (q) { mx = q.x - p.x; my = q.y - p.y; if (Math.hypot(mx, my) < 8) mx = my = 0; } }
  else if (g.mg) { const u = g.pickups.sort((a, b) => D(a, p) - D(b, p))[0]; if (u) { mx = u.x - p.x; my = u.y - p.y; } else { mx = Math.random() - .5; my = Math.random() - .5; } fire = true; }
  else if (!r.lock) {
    const pr = g.props.find(q => ['flag', 'altar', 'shard'].includes(q.k) && !(r.used || []).includes(p.pid)), kiosk = g.props.find(q => q.k === 'kiosk'), dead = g.players.find(q => q.dead && q.on);
    const go = q => { [mx, my] = walk(g, p, q.x, q.y + 18); if (D(q, p) < 30) { g.cmd(p.pid, { t: 'use' }); return true; } };
    if (pr) go(pr);
    else if (kiosk && ((p.shopK !== g.zone + g.chapter * 4 && p.gold > 30) || (dead && p.gold >= 45 + g.revives * 20))) { if (go(kiosk)) { p.shopK = g.zone + g.chapter * 4; if (dead) g.cmd(p.pid, { t: 'buy', a: 'rev', i: dead.i }); for (let k = 0; k < 6; k++) { const a = ['art', 'gear', 'up', 'con', 'rm', 'gacha'][Math.random() * 6 | 0]; g.cmd(p.pid, { t: 'buy', a, i: Math.random() * 3 | 0, k: 'hp' }); } } }
    else {
      const undone = ok => { const seen = new Set([g.cur]), q = [[g.cur, null]]; while (q.length) { const [i, d0] = q.shift(); if (ok(g.rooms[i]) || (dead && p.gold >= 45 + g.revives * 20 && g.rooms[i].kind === 'start' && i !== g.cur)) return d0; for (const [d, to] of Object.entries(g.rooms[i].doors)) if (!seen.has(to)) { seen.add(to); q.push([to, d0 || d]); } } return null; };
      let d = undone(r => !r.done); const portal = g.props.find(q => q.k === 'portal');
      if (d) { const [x, y] = doorSpot(d); if (Math.hypot(p.x - x, p.y - y) > (p.in.push ? 34 : 9)) [mx, my] = walk(g, p, x, y); else { push = true; mx = x < 40 ? -1 : x > PW - 40 ? 1 : (x - p.x) / 9; my = y < 40 ? -1 : y > PH - 40 ? 1 : (y - p.y) / 9; } }
      else if (portal) go(portal); else { d = undone(r => ['exit', 'boss'].includes(r.kind)); if (d) { const [x, y] = doorSpot(d); if (Math.hypot(p.x - x, p.y - y) > (p.in.push ? 34 : 9)) [mx, my] = walk(g, p, x, y); else { push = true; mx = x < 40 ? -1 : x > PW - 40 ? 1 : (x - p.x) / 9; my = y < 40 ? -1 : y > PH - 40 ? 1 : (y - p.y) / 9; } } }
    }
  }
  g.cmd(p.pid, { t: 'in', mx, my, fire, ax: aim.x, ay: aim.y }); p.in.push = push;
}
export function run(n, mode, diff, skill, opt = {}) {
  const g = new Game(), log = []; for (let i = 0; i < n; i++) { g.join('p' + i, '봇' + i, all); g.cmd('p' + i, { t: 'class', c: (opt.cls || 'wamh')[i] }); }
  g.start(mode, diff, opt.asc || 0); let k = 0, prog = '', pk = 0, key = '', big = 0, tBoss = 0; const max = (opt.min || 90) * 60 * 30; if (opt.star) g.shards = [0, 1, 2];
  for (; k < max && g.phase !== 'over'; k++) {
    if (k % 3 === 0) for (const p of g.players) if (p.on) bot(g, p, skill);
    if (opt.drop && k % 4000 === 3999) { const p = g.players[1]; if (p.on) g.leave(p.pid); else g.join(p.pid, p.name); }
    if (opt.god) for (const p of g.players) { if (p.dead) g.revive(p); p.hp = p.mhp; }
    g.tick(1 / 30); if (k % 2 === 0) { const s = JSON.stringify(g.snap()); big = Math.max(big, s.length); if (/null|NaN/.test(s)) throw new Error('snap: ' + s.slice(0, 600)); }
    if (k % 60 === 0) { for (const p of g.players) { JSON.stringify(g.priv(p)); if (!Number.isFinite(p.x + p.y + p.hp + p.gold + p.mana)) throw new Error('NaN player'); } JSON.stringify(g.state()); }
    if (g.autosave && opt.reload && g.autosave !== g._ls) { g._ls = g.autosave; Game.load(g.autosave); }
    if (g.enemies[0]?.boss) tBoss++; const pg = [g.stats.rooms, g.chapter, g.zone, g.cur, g.enemies.length, Math.round(g.enemies[0]?.hp || 0)].join(); if (pg !== prog) { prog = pg; pk = k; } if (k - pk > 3600 || (!g.enemies.length && k - (g._rk || 0) > 9000 && g._rr === g.stats.rooms)) { console.log('진행 멈춤', JSON.stringify({ room: g.room().kind, done: g.room().done, lock: g.room().lock, doors: g.room().doors, pend: g.waiting(), props: g.props.map(q => q.k), pz: g.pz?.k, mg: g.mg?.k, ps: g.players.map(p => [p.x | 0, p.y | 0, p.in.mx, p.in.my, p.dead]), rooms: g.rooms.map(r => r.kind + (r.done ? '+' : '')) })); break; } if (g._rr !== g.stats.rooms) { g._rr = g.stats.rooms; g._rk = k; } const z = `${g.chapter + 1}-${g.zone + 1}${g.zoneType}`; if (z !== key) { key = z; log.push(z + '@' + Math.round(g.stats.time)); }
  }
  const o = g.over; return { win: o?.win, stuck: g.phase !== 'over', min: +(g.stats.time / 60).toFixed(1), boss: +(tBoss / 30 / Math.max(1, g.stats.bosses)).toFixed(0), at: key, rooms: g.stats.rooms, wave: g.stats.wave, big, log: log.join(' '), room: g.room().kind, dps: g.players.map(p => p.cls + Math.round(p.tally.dmg / g.stats.time)).join(' '), down: g.players.map(p => p.tally.down).join(), g };
}

const CASES = {
  cards() { for (const id in CARDS) { const g = new Game(); g.join('a', 'a', all); g.join('b', 'b', all); g.start('story', 'hard', 0); const p = g.P('a'); for (let i = 0; i < 5; i++) g.spawn('golem', p.x + 30 + i * 8, p.y); p.deck = [0, 1, 2, 0].map(lv => ({ id, lv })); g.redeal(p); p.mana = 10; let used = false; for (let i = 0; i < 200; i++) { if (i === 12) { g.cmd('a', { t: 'card', i: 0, ax: p.x + 40, ay: p.y }); used = !!p.cds[id]; } g.tick(1 / 30); JSON.stringify(g.snap()); } if (!used) throw new Error('카드가 안 나감: ' + id); } console.log('카드', Object.keys(CARDS).length, '장 사용 확인'); return {}; },
  god4: () => run(4, 'story', 'normal', .6, { god: 1, star: 1, reload: 1 }), god1: () => run(1, 'story', 'normal', .6, { god: 1 }), drop3: () => run(3, 'story', 'hard', .6, { god: 1, drop: 1, asc: 10 }),
  n4: () => run(4, 'story', 'normal', .8), e4: () => run(4, 'story', 'easy', .8), e2: () => run(2, 'story', 'easy', .8), e1: () => run(1, 'story', 'easy', .8), n1: () => run(1, 'story', 'normal', .8), n1a: () => run(1, 'story', 'normal', .8, { cls: 'a' }), h3: () => run(3, 'story', 'hard', .8),
  endless: () => run(4, 'endless', 'normal', .8), endgod: () => { const r = run(2, 'endless', 'normal', .8, { god: 1, min: 14 }); r.stuck = r.wave < 6; return r; },
};
if (process.argv[1].endsWith('sim.mjs')) {
  const names = process.argv.slice(2);
  if (names.length) { let bad = 0; for (const n of names) { const { g, log, ...x } = CASES[n](); console.log(n, JSON.stringify(x), x.stuck || process.env.LOG ? log : ''); bad |= x.stuck ? 1 : 0; } process.exit(bad); }
  const { spawn } = await import('node:child_process'); // 경우마다 따로 실행해서 빨리 끝냅니다
  const rs = await Promise.all(Object.keys(CASES).map(n => new Promise(r => { const c = spawn(process.execPath, [process.argv[1], n], { stdio: 'inherit' }); c.on('close', r); })));
  console.log(rs.some(Boolean) ? '실패' : '모두 통과'); process.exit(rs.some(Boolean) ? 1 : 0);
}
