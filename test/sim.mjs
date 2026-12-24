// 봇이 게임을 끝까지 플레이하며 오류와 난이도를 확인합니다: npm test
import { Game } from '../js/sim.js';
import { CARDS, CLASSES, PATHS, MODS, GEAR, ARTS, EVENTS, ENEMIES, CURSES, MUTS, PETS, ROOMS, FUSE, AFF, kioskPrice } from '../js/data.js';
import { doorSpot, CX, CY, PW, PH, flow, W, T } from '../js/map.js';
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), keys = (k, o) => Object.keys(o).filter(i => o[i].lock).map(i => k + ':' + i);
const all = { un: [...keys('card', CARDS), ...keys('path', PATHS), ...keys('mod', MODS), ...keys('gear', GEAR), ...keys('art', ARTS), ...keys('event', EVENTS)], hid: ['t', 'e'], pet: 'chick' };
function walk(g, p, x, y) { const f = flow(g.room(), [{ x, y }]), tx = p.x / T | 0, ty = p.y / T | 0, i = ty * W + tx; let b = f[i] < 0 ? 999 : f[i], a = [x - p.x, y - p.y]; if (b > 1) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = f[i + dy * W + dx]; if (n >= 0 && n < b) { b = n; a = [(tx + dx) * T + 8 - p.x, (ty + dy) * T + 8 - p.y]; } } const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l]; }
export function bot(g, p, skill) {
  if (g.phase !== 'play') return;
  if (p.pend[0]) g.cmd(p.pid, { t: 'pend', i: Math.random() < .3 && p.pend[0].skip ? -1 : Math.random() * p.pend[0].opts.length | 0, id: p.pend[0].id });
  const r = g.room(); let mx = 0, my = 0, fire = false, aim = { x: CX, y: CY }; const near = [...g.enemies].sort((a, b) => D(a, p) - D(b, p))[0];
  if (near) {
    aim = near; fire = true; const d = D(near, p), want = p.cls === 'w' || p.cls === 't' ? 18 + near.r : 115; if (Math.random() < .004) g.cmd(p.pid, { t: 'grab', ax: near.x, ay: near.y });
    if (d > want + 10) [mx, my] = walk(g, p, near.x, near.y); else if (d < want - 15) { mx = p.x - near.x; my = p.y - near.y; } else { mx = -(near.y - p.y) * .7; my = (near.x - p.x) * .7; }
    if (Math.random() < skill) { for (const z of g.strikes) if (z.foe && !z.line && D(z, p) < z.r + 12) { mx = p.x - z.x || 1; my = p.y - z.y; if (z.t < .3) g.cmd(p.pid, { t: 'dodge', mx, my }); } for (const b of g.bullets) if (b.foe && D(b, p) < 34) { mx = -b.vy; my = b.vx; if (D(b, p) < 18 && Math.random() < .5) g.cmd(p.pid, { t: 'dodge', mx, my }); } }
    for (let i = 0; i < 4; i++) if (Math.random() < .15) g.cmd(p.pid, { t: 'card', i, ax: near.x, ay: near.y });
    if (p.hp < p.mhp * .35 && !p.dead) { const k = p.cons.indexOf('hp'); if (k >= 0) g.cmd(p.pid, { t: 'item', i: k, ax: near.x, ay: near.y }); }
  } else if (g.pz) { const pl = g.props.filter(q => q.k === 'plate'), me = g.live().indexOf(p); const q = g.pz.k === 'hold' ? pl[me % pl.length] : g.pz.show > 0 || me ? null : pl[g.pz.order[g.pz.step]]; if (g.pz.k === 'seq' && !me && (g.pz.show > 0 || (q && D(q, p) < 9))) { mx = CX - p.x; my = CY - p.y; } else if (q) { mx = q.x - p.x; my = q.y - p.y; if (Math.hypot(mx, my) < 8) mx = my = 0; } }
  else if (g.mg) { const u = g.pickups.sort((a, b) => D(a, p) - D(b, p))[0]; if (u) { mx = u.x - p.x; my = u.y - p.y; } else { mx = Math.random() - .5; my = Math.random() - .5; } fire = true; }
  else if (!r.lock) {
    const go = q => { [mx, my] = walk(g, p, q.x, q.y + 20); if (D(q, p) < 32) { g.cmd(p.pid, { t: 'use' }); return true; } };
    const kiosk = g.props.find(q => q.k === 'kiosk'), dead = g.players.find(q => q.dead && q.on), step = g.chapter * 20 + g.zone + g.stats.wave * 100, revC = kioskPrice(40 + g.revives * 20, g.revMul(p));
    const pr = p.dead ? null : g.props.find(q => ['flag', 'altar', 'shard', 'fire'].includes(q.k) && !(r.used || []).includes(p.pid)) || (p.funK !== step && g.props.find(q => q.k === 'anvil')) || (p.funK !== step && p.gold > 60 && g.props.filter(q => ['slot', 'dice', 'race'].includes(q.k))[p.i % 3]);
    if (pr) { if (go(pr) && pr.k !== 'altar') { p.funK = step; if (pr.k === 'anvil') { g.cmd(p.pid, { t: 'forge', a: 'fuse', i: Math.random() * p.deck.length | 0, j: Math.random() * p.deck.length | 0 }); g.cmd(p.pid, { t: 'forge', a: 'up', i: 0 }); } } }
    else if (kiosk && ((p.shopK !== step && p.gold > 30 && !p.dead && !kiosk.st) || (dead && p.gold >= revC))) { if (go(kiosk)) { p.shopK = step; if (dead) g.cmd(p.pid, { t: 'buy', a: 'rev', i: dead.i }); for (let k = 0; k < 6; k++) { const a = ['art', 'gear', 'up', 'con', 'rm', 'gacha'][Math.random() * 6 | 0]; g.cmd(p.pid, { t: 'buy', a, i: Math.random() * 3 | 0, k: 'hp' }); } } }
    else if (!g.waiting()) {
      const gs = g.props.filter(q => q.k === 'gate' && (q.type !== 'home' || g.won)), portal = g.props.find(q => q.k === 'portal');
      if (gs.length) { if (!gs.some(q => q.id === g._gate)) g._gate = (gs.find(q => q.type === 'secret') || gs[Math.random() * gs.length | 0]).id; const [x, y] = doorSpot(gs.find(q => q.id === g._gate).d); if (Math.hypot(p.x - x, p.y - y) > 14) [mx, my] = walk(g, p, x, y); }
      else if (portal) go(portal); else if (r.crack && !r.cracked) { aim = { x: CX, y: PH }; fire = true; [mx, my] = walk(g, p, CX, PH - 40); }
    }
  }
  if (g.ug >= 100 && g.enemies.length > 2 || g.uc || (g.ug >= 100 && g.enemies[0]?.boss)) g.cmd(p.pid, { t: 'ult' });
  g.cmd(p.pid, { t: 'in', mx, my, fire, ax: aim.x, ay: aim.y });
}
export function run(n, mode, diff, skill, opt = {}) {
  const g = new Game(), log = []; for (let i = 0; i < n; i++) { g.join('p' + i, '봇' + i, all); g.cmd('p' + i, { t: 'class', c: (opt.cls || 'wamh')[i] }); }
  g.start(mode, diff, opt.asc || 0, opt); const types = new Set(); let k = 0, prog = '', pk = 0, key = '', big = 0, tBoss = 0; const max = (opt.min || 90) * 60 * 30; if (opt.star) g.shards = [0, 1, 2];
  for (; k < max && g.phase !== 'over'; k++) {
    if (k % 3 === 0) for (const p of g.players) if (p.on) bot(g, p, skill);
    if (opt.drop && k % 4000 === 3999) { const p = g.players[1]; if (p.on) g.leave(p.pid); else g.join(p.pid, p.name); }
    if (opt.god) for (const p of g.players) { if (p.dead) g.revive(p); p.hp = p.mhp; }
    g.tick(1 / 30); if (k % 2 === 0) { const s = JSON.stringify(g.snap()); big = Math.max(big, s.length); if (/null|NaN/.test(s)) throw new Error('snap: ' + s.slice(0, 600)); }
    if (k % 60 === 0) { for (const p of g.players) { JSON.stringify(g.priv(p)); if (!Number.isFinite(p.x + p.y + p.hp + p.gold + p.mana)) throw new Error('NaN player'); } JSON.stringify(g.state()); }
    if (g.autosave && opt.reload && g.autosave !== g._ls) { g._ls = g.autosave; Game.load(g.autosave); }
    if (g.enemies[0]?.boss) tBoss++; const pg = [g.stats.rooms, g.chapter, g.zone, g.cur, g.enemies.length, Math.round(g.enemies[0]?.hp || 0)].join(); if (pg !== prog) { prog = pg; pk = k; } if (k - pk > 3600 || (!g.enemies.length && k - (g._rk || 0) > 9000 && g._rr === g.stats.rooms + ',' + g.zone)) { console.log('진행 멈춤', JSON.stringify({ room: g.room().kind, done: g.room().done, lock: g.room().lock, type: g.rtype, hint: g.hint, exits: g.room().exits, pend: g.waiting(), props: g.props.map(q => q.k), pz: g.pz?.k, mg: g.mg?.k, ps: g.players.map(p => [p.x | 0, p.y | 0, p.in.mx, p.in.my, p.dead]), rooms: g.rooms.map(r => r.kind + (r.done ? '+' : '')) })); break; } if (g._rr !== g.stats.rooms + ',' + g.zone) { g._rr = g.stats.rooms + ',' + g.zone; g._rk = k; } types.add(g.rtype); const z = `${g.chapter + 1}-${g.zone}${g.rtype}`; if (z !== key) { key = z; log.push(z + '@' + Math.round(g.stats.time)); }
  }
  const o = g.over; return { win: o?.win, stuck: g.phase !== 'over', min: +(g.stats.time / 60).toFixed(1), boss: +(tBoss / 30 / Math.max(1, g.stats.bosses)).toFixed(0), at: key, rooms: g.stats.rooms, wave: g.stats.wave, gem: o?.gem, curses: g.curses.length, big, log: log.join(' '), room: g.room().kind, dps: g.players.map(p => p.cls + Math.round(p.tally.dmg / g.stats.time)).join(' '), down: g.players.map(p => p.tally.down).join(), deck: g.players.map(p => p.deck.length).join(), types: types.size, g };
}

const CASES = {
  cards() { for (const id in CARDS) { const g = new Game(); g.join('a', 'a', all); g.join('b', 'b', all); g.start('story', 'hard', 0); const p = g.P('a'); for (let i = 0; i < 5; i++) g.spawn('golem', p.x + 30 + i * 8, p.y); p.deck = [0, 1, 2, 0].map(lv => ({ id, lv })); g.redeal(p); p.mana = 10; let used = false; for (let i = 0; i < 200; i++) { if (i === 12) { p.mana = 10; g.cmd('a', { t: 'card', i: 0, ax: p.x + 40, ay: p.y }); used = !!p.cds[id]; } g.tick(1 / 30); JSON.stringify(g.snap()); } if (!used) throw new Error('카드가 안 나감: ' + id); } console.log('카드', Object.keys(CARDS).length, '장 사용 확인'); return {}; },
  god4: () => run(4, 'story', 'normal', .6, { god: 1, star: 1, reload: 1 }), god1: () => run(1, 'story', 'normal', .6, { god: 1 }), drop3: () => run(3, 'story', 'hard', .6, { god: 1, drop: 1, asc: 10 }),
  // 두 장 융합을 모두 만들어 실제로 써 봄
  fuse() { const ids = Object.keys(CARDS).filter(k => !CARDS[k].ult && !CARDS[k].curse), g = new Game(); g.join('a', 'a', all); g.join('b', 'b', all); g.start('story', 'normal', 0); let n = 0; const p = g.P('a'); for (let q = 0; q < 1500; q++) { const a = ids[Math.random() * ids.length | 0], b = ids[Math.random() * ids.length | 0]; if (a === b) continue; const id = a + '+' + b, c = CARDS[id]; if (!c?.fx.length || !c.name) throw new Error('융합 실패 ' + id); g.fx = []; for (const e of c.fx) g.cast(p, c, q % 3, e); if (g.enemies.length < 6) g.spawn('golem', p.x + 30, p.y); for (let i = 0; i < 6; i++) g.tick(1 / 30); p.hp = p.mhp; p.dead = false; g.phase = 'play'; g.over = null; if (/null|NaN/.test(JSON.stringify(g.snap()))) throw new Error('snap ' + id); n++; } console.log('융합', n, '가지 사용 확인'); return {}; },
  // 모든 적과 보스를 저주·규칙을 다 켠 채로 상대
  foes() { for (const k in ENEMIES) { const g = new Game(); for (const i of [0, 1, 2]) g.join('p' + i, 'p' + i, all); g.start('daily', 'normal', 10, { mut: Object.keys(MUTS) }); g.goRoom('card'); g.curses = Object.keys(CURSES); g.spawnT = 0; g.wv = 9; g.waves = 1; g.chapter = 1; g.spawn(k, CX, CY); for (let i = 0; i < 2700; i++) { if (i % 3 === 0) for (const p of g.players) bot(g, p, .5); for (const p of g.players) { p.hp = p.mhp; p.dead = false; } const e = g.enemies.find(e => e.k === k); if (e?.boss) e.hp = Math.min(e.hp, e.mhp * (1 - i / 2700)); g.tick(1 / 30); if (i % 3 === 0 && /null|NaN/.test(JSON.stringify(g.snap()))) throw new Error('snap ' + k); } } console.log('적', Object.keys(ENEMIES).length, '종 확인'); return {}; },
  // 합동 필살기: 직업마다 발동하고, 게이지가 비워지며, 혼자 외치면 3초 뒤에 나감
  ult() { for (const c of ['wamh', 'te', 'w']) { const g = new Game(); [...c].forEach((k, i) => { g.join('p' + i, 'p' + i, all); g.cmd('p' + i, { t: 'class', c: k }); }); g.start('story', 'normal', 0); g.goRoom('card'); for (let i = 0; i < 90; i++) g.tick(1 / 30); g.spawn('golem', CX, CY); g.cmd('p0', { t: 'ult' }); if (g.uc) throw new Error('게이지 없이 발동'); g.ug = 100; const hp = () => g.enemies.reduce((a, e) => a + e.hp, 0), h = hp(); for (const p of g.players) { p.in = {}; if (c !== 'te' || p.i === 0) g.cmd(p.pid, { t: 'ult' }); } for (let i = 0; i < 260 && g.enemies.length; i++) { g.tick(1 / 30); JSON.stringify(g.snap()); } if (g.ug > 60 || hp() >= h) throw new Error('합동 필살기 실패 ' + c + g.ug); } console.log('합동 필살기 확인'); return {}; },
  // 엘리트 특성, 폭발통 연쇄, 도전 과제
  extra() { for (const k of Object.keys(AFF)) { const g = new Game(); g.join('a', 'a', all); g.start('story', 'normal', 0); g.goRoom('card'); g.wv = 9; g.waves = 1; g.spawnT = 0; g.affixes = () => [k]; g.spawn('golem', CX, CY, 0, true); for (let i = 0; i < 900; i++) { const p = g.players[0]; p.hp = p.mhp; p.dead = false; if (i % 3 === 0) bot(g, p, .3); g.tick(1 / 30); JSON.stringify(g.snap()); } }
    const g = new Game(); g.join('a', 'a', all); g.start('story', 'normal', 0); g.goRoom('card'); g.enemies = []; g.wv = 9; g.waves = 1; g.spawnT = 0; g.objs = [0, 1, 2].map(i => ({ id: 900 + i, k: 'keg', x: 200 + i * 50, y: 150, r: 7 })); g.ch = { k: 'keg', v: 0, n: 1, s: 0 }; g.spawn('mini', 300, 160); g.enemies[0].hp = 1; const G0 = g.players[0].gold; g.burstObj(g.objs[0], g.players[0]); g.tick(1 / 30); for (let i = 0; i < 30; i++) g.tick(1 / 30); if (g.objs.length || g.players[0].gold <= G0) throw new Error('폭발통 연쇄나 도전 과제 실패'); console.log('특성, 폭발통, 도전 과제 확인'); return {}; },
  throw() { const g = new Game(); g.join('a', 'a', all); g.join('b', 'b', all); const [p, q] = g.players; q.x = p.x + 10; q.y = p.y; g.cmd('a', { t: 'grab', ax: p.x + 90, ay: p.y }); for (let i = 0; i < 6; i++) g.tick(1 / 30); if (q.held !== p.i || p.carry !== q.i) throw new Error('들기 실패'); const x = q.x; g.cmd('a', { t: 'grab', ax: p.x + 90, ay: p.y }); for (let i = 0; i < 20; i++) g.tick(1 / 30); if (q.x < x + 60 || q.held != null || q.fly) throw new Error('던지기 실패 ' + (q.x - x)); console.log('들고 던지기 확인'); return {}; },
  // 사제가 보스를 되살려 싸움이 끝나지 않던 문제: 보스 체력은 저절로 늘지 않아야 함
  heal() { const g = new Game(); g.join('a', 'a', all); g.start('story', 'normal', 0); g.chapter = 3; g.goRoom('boss', { stay: 1 }); g.boss = 'star'; for (let i = 0; i < 90; i++) g.tick(1 / 30); const b = g.enemies.find(e => e.boss); b.hp = b.mhp * .5; for (let i = 0; i < 3; i++) g.spawn('rune', b.x + 20, b.y); const h = b.hp; for (let i = 0; i < 600; i++) { for (const p of g.players) { p.hp = p.mhp; p.dead = false; } g.tick(1 / 30); if (b.hp > h) throw new Error('보스가 회복됨'); } console.log('보스 회복 없음 확인'); return {}; },
  // 진행 중간에 저장한 판을 불러와도 같은 방, 같은 덱으로 이어짐
  load() { const g = run(2, 'story', 'normal', .6, { god: 1, min: 6 }).g, h = Game.load(g.autosave); for (const k of ['chapter', 'zone', 'rtype']) if (h[k] !== JSON.parse(g.autosave)[k]) throw new Error('이어하기 ' + k); if (h.path.length !== JSON.parse(g.autosave).path.length && h.rtype !== 'secret') throw new Error('path ' + h.path + ' / ' + g.autosave.slice(0, 200)); console.log('이어하기 확인', h.chapter, h.zone, h.rtype); return {}; },
  hid4: () => run(4, 'story', 'normal', .8, { cls: 'teet' }), day3: () => run(3, 'daily', 'normal', .8, { mut: ['giant', 'curse'] }),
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
