// 마을과 성장 규칙 점검: 가짜 저장소로 Node에서 돌림
const box = {}; globalThis.localStorage = { getItem: k => box[k] ?? null, setItem: (k, v) => { box[k] = String(v); }, removeItem: k => { delete box[k]; } };
const { data, backup, restore, loadRun, BLANK } = await import('../js/save.js'), M = await import('../js/meta.js'), D = await import('../js/data.js'), { run } = await import('./sim.mjs');
let n = 0; const ok = (c, t) => { n++; if (!c) { console.log('실패:', t); process.exitCode = 1; } };
ok(!M.build('forge'), '룬석 없이 건설 불가'); data.gem = 2000; for (const k in M.BLD) { while (M.build(k)); ok(M.bl(k) === 3, k + ' 3단계'); }
const un = M.unlocked(); for (const [k, src] of [['card', D.CARDS], ['path', D.PATHS], ['mod', D.MODS], ['gear', D.GEAR], ['art', D.ARTS], ['event', D.EVENTS]]) for (const id of Object.keys(src)) if (src[id].lock) ok(D.UNLOCKS.some(u => u.join(':') === `${k}:${id}`) || un.includes(`${k}:${id}`), `${k}:${id} 여는 방법 없음`);
data.lv = D.UNLOCKS.length; ok(M.unlocked().length === new Set(M.unlocked()).size, '중복 해금'); for (const u of M.unlocked()) ok(M.unText(u) && !/undefined/.test(M.unText(u)), u);
ok(M.buyEgg() && M.buyEgg() && !M.buyEgg(), '알은 2개까지'); ok(M.buyLook('hat:cat') && !M.buyLook('hat:cat') && M.look() === '.cat', '모자'); ok(!M.buyLook('hat:crown'), '왕관은 못 삼');
const r = run(3, 'story', 'easy', .8, { god: 1 }).g; const got = M.reward(r.over, 0); ok(got.length && data.runs === 1 && data.gem > 0, '보상'); ok(Object.keys(data.pets).length > 0, '알 부화'); ok(M.mastery('w').lv > 0, '숙련도');
for (const k in D.CLASSES) { const h = D.CLASSES[k].hidden; if (h) { data.sum[h.k] = h.n; } } M.reward(r.over, 0); ok(M.prof().hid.length === 2, '숨은 직업'); ok(JSON.stringify(M.prof()).length < 5000, '프로필 크기 ' + JSON.stringify(M.prof()).length);
const days = Array.from({ length: 60 }, (_, i) => M.daily('2026-01-' + i).mut.join()); ok(new Set(days).size > 25 && M.daily('x').mut.join() === M.daily('x').mut.join(), '오늘의 던전'); ok(M.daily().mut.every(k => D.MUTS[k]), '규칙');
const g0 = data.gem; ok(M.weekKey(new Date(2026, 0, 4)) === '2025-12-29' && M.weekKey(new Date(2026, 0, 5)) === '2026-01-05', '월요일 갱신'); const q = M.quests(); ok(q.length === 4, '의뢰 4개'); data.week.p[q[0].k] = 1e6; ok(M.claim(q[0].k) && data.gem > g0 && !M.claim(q[0].k), '의뢰 보상');
const day = { ...r.over, mode: 'daily', day: M.today() }; M.reward(day, 0); const a = data.daily.n; M.reward(day, 0); ok(a === 1 && data.daily.n === 1, '하루 한 번');
const c = backup(), gem = data.gem; Object.assign(data, structuredClone(BLANK)); ok(restore(c) && data.gem === gem && data.bld.forge === 3, '백업'); ok(!restore(c.slice(0, -4)) && !restore('DD2.x.y') && !restore(''), '망가진 코드'); box['deck-dungeon-run'] = JSON.stringify({ s: '{"players":[]}', code: 'A' }); ok(loadRun() === null, '베타 저장 무시');
console.log(process.exitCode ? '마을 점검 실패' : `마을 점검 통과 (${n}개)`);
