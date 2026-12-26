// 시작점: 화면 전환, 입력 전송, 화면 상태 보간
import { Host, Client, Voice } from './net.js';
import { data, store, loadRun, clearRun, backup, restore } from './save.js';
import { prof, reward, build, buyLook, wear, own, buyEgg, claim, checkAch, daily, BACKS } from './meta.js';
import { townOf, isTown } from './town.js';
import { S, $, toast, log, title, busy, lobby, result, clearScreen, pend, pendReady, panel, hud, hudTown, minimap, initQuick, initIcons, faces } from './ui.js';
import * as FX from './cine.js';
import { bagTab, bagStep } from './bag.js';
import * as R from './render.js';
import { inp, setup, isTouch, rebind, keyName } from './input.js';
import * as PAD from './pad.js';
import * as ST from './story.js';
import * as TUT from './tut.js';
import { skin as frames } from './skin.js';
import { at, ring, confetti, tips } from './uifx.js';
import { play, unlock, vol, scene } from './audio.js';
import { stepPlayer, clamp, PW, PH } from './map.js';
import { biOf, CARDS, CHAPTERS } from './data.js';

let net = null, voice = null, buf = [], off = null, pred = null, shown = null, lastC = {}, near = '', roomKey = '', wipeKey = '';
const args = new URLSearchParams(location.search), urlCode = (args.get('r') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
const playing = () => ['play', 'lobby'].includes(S.st?.phase) && !!net, inRun = () => S.st?.phase === 'play' && !!net;
const gotKey = o => o.stats.time + ':' + o.score;
const runInfo = () => { const r = loadRun(); if (!r) return ''; try { const o = JSON.parse(r.s); return o.mode === 'endless' ? '무한 모드' : `${CHAPTERS[biOf(o)].name} ${o.zone}번째 방`; } catch { return ''; } };
const home = () => { FX.reset(); S.peek = null; S.hp = S.gs = null; $('#low').classList.remove('on'); S.st = S.me = S.my = S.panel = S.ph = null; document.body.classList.remove('town'); wipeKey = ''; buf = []; off = null; pred = shown = null; roomKey = ''; scene.ch = -1; scene.boss = false; $('#hud').hidden = true; $('#net').hidden = true; $('#pend').hidden = true; panel(); TUT.stop(); scene.end = scene.fight = false; S.nav = 'home'; go(); };
const go = () => { if (booting) return; title(urlCode, runInfo()); };
const opts = () => { R.opt.shake = data.shk; R.opt.q = data.q; R.opt.num = +data.num; const w = innerWidth, h = innerHeight, u = Math.min(2.4, Math.max(1, Math.min(w / 1366, h / 768))) * (+data.ui || 1); R.opt.ui = Math.round(u * 100) / 100; document.documentElement.style.setProperty('--ui', R.opt.ui); if (R.cam.w) R.size(); };
addEventListener('resize', () => opts());
let booting = true;
function quit() { if (voice?.stream) voice.toggle(); net?.close(); net = voice = null; S.voice = false; home(); }

const on = {
  msg(m) {
    if (m.t === 's') { const now = performance.now(), o = now - m.n; if (off == null || o < off || o - off > 1500) off = o; else off += (o - off) * .004; if (buf.length && m.n < buf[buf.length - 1].n) { if (buf[buf.length - 1].n - m.n < 3000) { R.fx(m.fx, { me: S.my }); return; } buf = []; off = o; } buf.push(m); if (buf.length > 30) buf.shift(); lastC = m.c || lastC; if (S.st) R.fx(m.fx, { me: S.my }); }
    else if (m.t === 'st') { S.st = m; if (S.host && m.nem) { const j = JSON.stringify(m.nem); if (j !== JSON.stringify(data.nem)) { data.nem = JSON.parse(j); store(); } } const k = [m.phase, m.chapter, m.zone, m.rtype].join(), back = m.phase === 'lobby' && S.ph !== 'lobby'; S.ph = m.phase; if (back) { net.me.prof = prof(); net.send({ t: 'prof', o: net.me.prof }); if (S.mode === 'daily') S.mode = 'story'; } if (k !== roomKey) { roomKey = k; buf = []; pred = null; R.clearFx(); if (!['menu', 'set', 'help', 'bag'].includes(S.panel)) S.panel = null; S.pick.fa = S.pick.fb = null; } if (m.over && S.my != null && data.seen !== gotKey(m.over)) { data.seen = gotKey(m.over); S.got = reward(m.over, S.my); TUT.stop(); if (m.over.win) { const kind = m.over.star ? 'star' : 'win'; if (m.over.mode === 'story' && !data.end[kind]) { data.end[kind] = 1; store(); scene.end = true; ST.tell(kind, { names: m.ps.map(p => p.name) }).then(() => { scene.end = false; $('#screen')._k = null; $('#screen')._h = null; if (S.st?.phase === 'over') result(); party(); }); } else party(); } else if (!m.over.home) play('lose'); } voice?.update(m.ps, S.my); refresh(); }
    else if (m.t === 'me') { if (S.gaT && m.kiosk?.last) { S.gaT = 0; FX.gacha(m.kiosk.last); } S.me = m; S.my = m.i; FX.gains(m, S.st); if (S.st) refresh(); }
    else if (m.t === 'peek') { S.peek = m; if (S.panel === 'bag') panel(); }
    else if (m.t === 'msg') { log(m); if (m.kind === 'chat') { R.say(m.i, m.text.length > 14 ? m.text.slice(0, 13) + '…' : m.text, 3.5); play('chat'); } }
    else if (m.t === 'toast') { if (!/^(아티팩트 획득|궁극 카)/.test(m.text)) toast(m.text); } else if (m.t === 'kiosk') { S.panel = 'kiosk'; S.mini = m.mini; refresh(); play('buy'); } else if (m.t === 'forge') { S.panel = 'forge'; refresh(); play('open'); }
    else if (m.t === 'town') { const k = townOf(m.k); if (k) { S.panel = k; refresh(); play('open'); } else toast('분수에 동전을 던졌어요. 좋은 일이 생길 것 같아요!'); }
  },
  bye(t) { if (voice?.stream) voice.toggle(); net = voice = null; S.voice = false; home(); toast(t); },
  lost(b) { $('#net').hidden = !b; }, back() { buf = []; off = null; if (voice?.stream) voice.net.send({ t: 'voice', id: net.peer.id }); }, call(c) { voice ? voice.incoming(c) : c.close(); },
};
function refresh() {
  const st = S.st; if (!st || S.my == null) return; const game = st.phase === 'play', town = st.phase === 'lobby'; $('#hud').hidden = !game && !town; document.body.classList.toggle('town', town);
  R.opt.side = 0; const wk = st.phase + (st.phase === 'play' ? st.chapter + ':' + st.zone + st.rtype : ''); if (wk !== wipeKey) { if (wipeKey && (st.phase === 'play' || st.phase === 'lobby')) FX.wipe(st); if (game && st.rtype === 'start' && !st.chapter && !wipeKey.startsWith('play')) TUT.start(); if (game) TUT.room(st); if (st.phase !== 'play') { FX.reset(); S.peek = null; S.hp = S.gs = null; $('#low').classList.remove('on'); } wipeKey = wk; }
  if (town) { lobby(); scene.ch = 4; scene.boss = false; } else if (st.phase === 'over') { S.panel = null; result(); } else { clearScreen(); scene.ch = biOf(st); scene.boss = st.room.kind === 'boss' && st.room.lock; scene.fight = st.room.lock; }
  minimap(); pend(); panel();
}
const party = () => { confetti(); play('win'); setTimeout(() => { const r = $('.rank'); if (r) { play('stamp'); at(r, '#ffd35c', 36, 420); } }, 1050); };
async function connect(N, wait) {
  const nm = $('#name'); if (nm) data.name = nm.value.trim().slice(0, 10); data.name ||= '모험가' + Math.floor(Math.random() * 90 + 10); store(); busy(wait); net = N; voice = new Voice(N); const mine = N;
  N.me.name = data.name; try { S.code = await N.open(); if (net !== mine) return N.close(); S.host = N.host; S.solo = !!N.me.solo; if (!N.me.solo) history.replaceState(null, '', location.pathname + keep() + 'r=' + S.code); }
  catch (e) { if (net !== mine) return; net = voice = null; console.error(e); home(); toast(typeof e === 'string' ? e : '연결 중에 문제가 생겼어요. 다시 시도해 주세요.'); }
}
const keep = () => { const p = new URLSearchParams(location.search); p.delete('r'); const s = p.toString(); return '?' + (s ? s + '&' : ''); };
const me = o => ({ pid: data.pid, name: data.name, prof: prof(), ...o });
const T = {
  host: () => connect(new Host(me(), on), '방을 만드는 중…'), solo: () => connect(new Host(me({ solo: 1 }), on), '던전 문을 여는 중…'),
  join: () => { const c = ($('#code')?.value || urlCode).toUpperCase().trim(); if (c.length !== 5) return toast('방 코드 5자리를 입력해 주세요.'); connect(new Client(me(), on, c), `방 ${c}에 연결하는 중…`); },
  cont: () => { const r = loadRun(); if (r) connect(new Host(me({ solo: JSON.parse(r.s).players.length < 2 ? 1 : 0 }), on, r), '저장된 판을 불러오는 중…'); },
  cancel: quit, leave: async () => { if (S.st?.phase === 'play' && !await ask('게임에서 나갈까요?', S.host ? (S.solo ? '' : '방장이 나가면 모두의 게임이 멈춰요. ') + '이 방의 시작 지점은 저장돼 있어서 이어할 수 있어요.' : '같은 방 코드로 다시 들어올 수 있어요.', '나가기')) return; quit(); }, yes: () => answer(true), no: () => answer(false), keyreset: () => { data.keys = {}; S.bind = null; store(); again(); toast('키를 처음 설정으로 되돌렸어요.'); },
  copy: async () => { const u = location.origin + location.pathname + keep() + 'r=' + S.code; try { if (isTouch && navigator.share) await navigator.share({ title: '덱 던전', text: '덱 던전 같이 하자!', url: u }); else { await navigator.clipboard.writeText(u); toast('초대 링크를 복사했어요.'); } } catch (e) { if (e.name !== 'AbortError') prompt('이 링크를 복사해서 친구에게 보내세요.', u); } },
  full: () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => toast('전체 화면을 쓸 수 없어요.')).then(() => setTimeout(again, 200)); }, ready: () => net.send({ t: 'ready' }), start: () => { S.panel = null; const D = daily(); net.send(S.mode === 'daily' ? { t: 'start', mode: 'daily', diff: D.diff, asc: 0, o: { mut: D.mut, day: D.day } } : { t: 'start', mode: S.mode, diff: S.diff, asc: S.asc, o: { long: S.long === 'y', nem: data.nem } }); panel(); }, lobby: () => net.send({ t: 'lobby' }),
  bakcopy: async () => { const c = backup(); try { await navigator.clipboard.writeText(c); toast('백업 코드를 복사했어요.'); } catch { const e = $('#bak'); e.focus(); e.select(); toast('코드를 길게 눌러 복사해 주세요.'); } },
  bakload: async () => { const c = $('#bakin').value.trim(); if (!c) return toast('백업 코드를 붙여 넣어 주세요.'); if (!await ask('진행 상황을 바꿀까요?', '지금 이 기기의 마을과 기록은 지워지고, 코드의 내용으로 바뀌어요.', '바꾸기')) return; if (restore(c)) { toast('불러왔어요!'); again(); } else toast('코드가 올바르지 않아요. 전체를 복사했는지 확인해 주세요.'); },
};
let asked = null; const answer = v => { const f = asked; asked = null; $('#modal').hidden = true; $('#modal').innerHTML = ''; f?.(v); };
const ask = (t, d, yes) => new Promise(r => { asked = r; const m = $('#modal'); m.innerHTML = `<div class="panel ask"><h2>${t}</h2><p>${d}</p><div class="acts"><button class="btn ghost" data-t="no">취소</button><button class="btn go" data-t="yes">${yes}</button></div></div>`; m.hidden = false; play('open'); if (document.body.classList.contains('keynav')) PAD.focusFirst(m); });
const again = () => { if (S.panel) panel(); else if (!S.st && !net) go(); else refresh(); };
// 마을에서 무언가를 바꾸면 저장하고 방장에게 알림
const changed = (ok, snd = 'buy') => { if (!ok) return play('no'); play(snd); const got = checkAch(); if (got.length) toast(`업적 달성: ${got.map(a => a.name).join(', ')}`); skin(); if (net) { net.me.prof = prof(); if (S.st?.phase === 'lobby') net.send({ t: 'prof', o: net.me.prof }); } again(); lobby2(); };
const lobby2 = () => S.st?.phase === 'lobby' && lobby(), skin = () => { const b = BACKS[data.back] || BACKS.night; document.body.style.setProperty('--ba', b.c[0]); document.body.style.setProperty('--bb', b.c[1]); };
document.addEventListener('click', e => {
  unlock(); const b = e.target.closest('button'); if (ST.active()) { b?.dataset.skip ? ST.end() : ST.advance(); return; } if (e.target.id === 'modal') return answer(false); if (S.bind && !b?.dataset.bind) { S.bind = null; again(); } if (e.target.id === 'panel') { S.panel = null; play('close'); return panel(); } if (!b) return; const d = b.dataset; if (!d.a && !d.h && !d.i) play(d.x ? 'close' : d.nav || d.pn ? 'open' : 'ui');
  if (d.bind) { S.bind = d.bind; return again(); } if (d.tale) { scene.end = d.tale !== 'intro'; ST.tell(d.tale, { names: [data.name].filter(Boolean) }).then(() => { scene.end = false; go(); }); return; } if (d.tutskip) return TUT.skip();
  if (d.nav) { S.nav = d.nav; return go(); } if (d.pn) { S.panel = d.pn; return panel(); } if (d.tab) { const [a, k] = d.tab.split(':'); S.tabs[a] = k; return again(); } if (d.pick) { const [a, k] = d.pick.split(':'); S.pick[a] = k; return again(); }
  if (d.o) { const [a, k] = d.o.split(':'); if (a === 'own') S.own = k; else if (a === 'q') data.q = k; else if (a === 'num') data.num = +k; else if (a === 'ui') data.ui = +k; else S[a] = a === 'asc' ? +k : k; store(); opts(); return again(); }
  if (d.hint) return toast(d.hint); if (d.build) return changed(build(d.build), 'win'); if (d.egg) return changed(buyEgg()); if (d.claim) return changed(claim(d.claim), 'win'); if (d.pet) { data.pet = data.pet === d.pet ? '' : d.pet; store(); return changed(1, 'pick'); }
  if (d.wear) { if (own(d.wear)) { wear(d.wear); return changed(1, 'pick'); } return changed(buyLook(d.wear)); } if (d.title != null) { data.title = data.title === d.title ? '' : d.title; store(); return changed(1, 'pick'); } if (d.dk) { const [c, i] = d.dk.split(':'); data.dk[c] = +i; store(); return changed(1, 'card'); }
  if (d.fi != null) { const i = +d.fi, P = S.pick; if (P.fa === i) P.fa = null; else if (P.fb === i) P.fb = null; else if (P.fa == null) P.fa = i; else P.fb = i; play('card'); return panel(); } if (d.fs) { S.pick['f' + d.fs] = null; return panel(); }
  if (d.t) return T[d.t]?.(); if (d.x) { S.panel = null; panel(); return refresh(); } if (!net) return;
  if (d.c) net.send({ t: 'class', c: d.c }); if (d.p && S.me?.pend && pendReady()) { { const id = S.me.pend.id, pe = $('#pend'); if (pe.classList.contains('took')) return; pe.classList.add('took'); b.classList.add('chosen'); ring(b, getComputedStyle(b).getPropertyValue('--e').trim() || '#f4c152'); play('flip'); setTimeout(() => net?.send({ t: 'pend', i: +d.p, id }), 230); setTimeout(() => { if (S.me?.pend?.id === id) pe.classList.remove('took'); }, 1500); } }
  if (d.fg) { const [a, i] = d.fg.split(':'), D = S.me.deck; S.fgT = { t: performance.now(), from: (a === 'up' ? [D[+i]] : [D[S.pick.fa], D[S.pick.fb]]).filter(Boolean).map(c => ({ ...c })) }; net.send(a === 'up' ? { t: 'forge', a, i: +i } : { t: 'forge', a, i: S.pick.fa, j: S.pick.fb }); S.pick.fa = S.pick.fb = null; }
  if (d.b) { if (d.b === 'gacha') S.gaT = 1; else at(b, '#ffd35c', 16); } if (d.b) net.send({ t: 'buy', a: d.b, i: +d.n || 0, k: d.n }); if (d.g) { const [to, n] = d.g.split(':').map(Number); net.send({ t: 'gift', to, n }); } if (d.m) net.send({ t: 'mod', i: +d.m });
  if (d.em) { net.send({ t: 'emote', i: +d.em }); S.panel = null; panel(); } if (d.q) { net.send({ t: 'chat', text: d.q }); $('#chatbox').hidden = true; }
});
// HUD 버튼은 누르는 즉시 반응하게 pointerdown을 사용
$('#hud').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; unlock(); const d = b.dataset; if (d.a) act(d.a); if (d.i) act('item', +d.i); if (d.h) act('card', +d.h); e.preventDefault(); });
$('#hud').addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('input', e => { const v = e.target.value; if (e.target.id === 'vol') { data.vol = +v; vol(); store(); } if (e.target.id === 'mus') { data.mus = +v; vol(); store(); } if (e.target.id === 'shk') { data.shk = +v; opts(); store(); } if (e.target.type === 'range') e.target.style.setProperty('--v', v * 100 + '%'); if (e.target.id === 'name') { data.name = v.trim().slice(0, 10); store(); } });
document.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && e.target.closest('.mi,.way,.mode,.tile,.classes button') && !e.target.closest('.mi,.way,.mode,.tile,.classes button').contains(e.relatedTarget)) play('tick'); });
// 메뉴는 방향키로도 고를 수 있음. 키 바꾸기와 이야기 넘기기도 여기서 먼저 받음
document.addEventListener('keydown', e => { if (ST.active()) { e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; e.code === 'Escape' ? ST.end() : ST.advance(); return; } if (booting) return; if (asked && e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); return answer(false); } if (S.bind) { e.preventDefault(); e.stopImmediatePropagation(); if (e.code !== 'Escape') { if (rebind(S.bind, e.code)) { store(); play('step'); } else toast('그 키는 쓸 수 없어요.'); } S.bind = null; again(); } }, true);
document.addEventListener('keydown', e => { if (!/^Arrow/.test(e.key) || !PAD.rootEl() || (playing() && !S.panel && $('#pend').hidden && $('#modal').hidden) || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return; if (PAD.nav(e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0)) { play('tick'); e.preventDefault(); } });
$('#chatbox').addEventListener('submit', e => { e.preventDefault(); const i = $('#chatbox input'); if (i.value.trim() && net) net.send({ t: 'chat', text: i.value }); i.value = ''; i.blur(); $('#chatbox').hidden = true; });
document.addEventListener('keydown', e => { unlock(); if (e.target.id === 'code' && e.key === 'Enter') T.join(); if (e.target.id === 'name' && e.key === 'Enter' && urlCode) T.join(); });
addEventListener('beforeunload', e => { if (S.host && !S.solo && inRun()) e.preventDefault(); });

// ---------- 조준과 행동 ----------
function aimPoint() {
  const p = pred || { x: PW / 2, y: PH / 2 }; if (!inp.touch && !inp.pad) return R.toWorld(inp.sx, inp.sy); const es = shown?.e || []; let b = null, bd = 1e9;
  if (inp.aiming) { const a = Math.atan2(inp.ay, inp.ax); for (const e of es) { let d = Math.abs(Math.atan2(e[3] - p.y, e[2] - p.x) - a); if (d > Math.PI) d = 2 * Math.PI - d; const r = Math.hypot(e[2] - p.x, e[3] - p.y); if (d < .42 && r < 230 && d * 200 + r < bd) { bd = d * 200 + r; b = e; } } return b ? [b[2], b[3]] : [p.x + Math.cos(a) * 120, p.y + Math.sin(a) * 120]; }
  for (const e of es) { const r = Math.hypot(e[2] - p.x, e[3] - p.y); if (r < bd && r < 260) { bd = r; b = e; } } if (b) return [b[2], b[3]]; const l = Math.hypot(inp.mx, inp.my); if (l > .1) aimPoint.last = [inp.mx / l, inp.my / l]; const q = aimPoint.last || [1, 0]; return [p.x + q[0] * 90, p.y + q[1] * 90];
}
const send = m => { const [ax, ay] = aimPoint(); net.send({ ...m, ax: Math.round(ax), ay: Math.round(ay) }); };
function act(a, i) {
  if (a === 'esc') { if (!$('#chatbox').hidden) { $('#chatbox').hidden = true; document.activeElement.blur(); } else if (S.panel) S.panel = null; else if (net && S.st) S.panel = 'menu'; else if (!S.st && !net && S.nav !== 'home') { S.nav = 'home'; return go(); } panel(); refresh(); return; }
  if (!net || !S.st) return; if (S.st.phase === 'lobby') { if (a === 'gate') return $('.lbar .big')?.click(); if (a === 'hero') return $('[data-pn=hero]')?.click(); if (/^class/.test(a)) { const L = [...document.querySelectorAll('.lbar [data-c]')].filter(b => b.dataset.c), i = L.findIndex(b => b.classList.contains('on')); return L[(i + (a === 'class+' ? 1 : -1) + L.length) % L.length]?.click(); } } if (S.panel === 'bag' && ['card', 'item', 'use', 'dodge', 'grab', 'ping', 'ult'].includes(a)) return;
  if (S.st.phase === 'lobby' && ['card', 'item', 'bag'].includes(a)) return; if (a === 'card') { if (!$('#pend').hidden) { const q = S.me.pend; if (q.opts[i] && pendReady()) { $(`#pend [data-p="${i}"]`)?.click(); } return; } const c = S.me.deck[S.me.hand[i]], my = shown?.p.find(p => p[0] === S.my); if (!c || !my) return; if (lastC[c.id] > 0 || (my[8] / 10 < CARDS[c.id].cost && !S.me.aw?.blood)) { play('no'); return; } send({ t: 'card', i }); S.used = i; S.usedT = performance.now(); play('card'); TUT.did('card'); }
  if (a === 'bingo') { S.tabs.bag = 'map'; S.tabs.b_map = 'bing'; S.panel = null; a = 'bag'; }
  if (a === 'ult') net.send({ t: 'ult' });
  if (a === 'dodge') { send({ t: 'dodge', mx: inp.mx, my: inp.my }); TUT.did('dodge'); } if (a === 'item') send({ t: 'item', i }); if (a === 'grab') { send({ t: 'grab' }); play('grab'); } if (a === 'ping') send({ t: 'ping' }); if (a === 'use') net.send({ t: 'use' });
  if (['bag', 'emote', 'menu'].includes(a)) { S.panel = S.panel === a ? null : a; if (a === 'bag') { if (S.panel) TUT.did('bag'); play(S.panel ? 'open' : 'close'); S.pick.pal = ''; peek(); } panel(); refresh(); } if (a === 'chat') { const c = $('#chatbox'); c.hidden = !c.hidden; if (!c.hidden) c.querySelector('input').focus({ preventScroll: true }); }
  if (a === 'voice') { if (S.solo) return toast('혼자 할 때는 음성을 쓸 수 없어요.'); voice.toggle().then(b => { S.voice = b; $('[data-a=voice]').classList.toggle('on', b); toast(b ? '음성을 켰어요. 음성을 켠 친구와 대화할 수 있어요.' : '음성을 껐어요.'); }).catch(() => toast('마이크를 쓸 수 없어요. 브라우저의 마이크 권한을 확인해 주세요.')); }
}
// ---------- 보간: 두 화면 상태 사이를 부드럽게 ----------
const L = (a, b, k) => a + (b - a) * k;
// 수첩이 열려 있는 동안 파티 정보를 1초마다 받아 옴
let pkT = 0; const peek = () => { pkT = performance.now(); if (net && inRun()) net.send({ t: 'peek' }); };
R.opt.ev = (k, a, b) => { if (k === 'boss') FX.boss(a); else if (k === 'ult') { FX.ult(a, b); PAD.rumble(1, 500); } else if (k === 'chal') FX.chal(); else if (k === 'nem') FX.nem(a); else if (k === 'bing') FX.bing(a); else if (k === 'hurt') PAD.rumble(.6, 140); else if (S.st?.phase === 'play') FX.kill(a); };
document.addEventListener('keydown', e => { if (S.panel !== 'bag' || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return; const n = /^Digit([1-6])$/.exec(e.code); if (n ? bagTab(n[1] - 1) : e.code === 'KeyQ' ? (bagStep(-1), 1) : e.code === 'KeyE' ? (bagStep(1), 1) : 0) { play('ui'); panel(); e.preventDefault(); } });
function view(now) {
  if (!buf.length) return null; const t = now - off - (S.host ? 62 : 118); let i = buf.length - 1; while (i > 0 && buf[i].n > t) i--; const a = buf[i], b = buf[i + 1] || a, k = b === a ? 0 : clamp((t - a.n) / (b.n - a.n), 0, 1), far = (x, y, u, v) => Math.abs(x - u) + Math.abs(y - v) > 70;
  const mix = (A, B, ix, iy) => { const m = new Map(A.map(o => [o[0], o])); return B.map(o => { const q = m.get(o[0]); if (!q || far(q[ix], q[iy], o[ix], o[iy])) return o; const r = o.slice(); r[ix] = L(q[ix], o[ix], k); r[iy] = L(q[iy], o[iy], k); return r; }); };
  const v = { ...b, p: mix(a.p, b.p, 1, 2), e: mix(a.e, b.e, 2, 3), m: mix(a.m, b.m, 2, 3), z: b.z }; const old = new Map(); for (let j = 0; j < a.b.length; j += 5) old.set(a.b[j], j); v.b = []; for (let j = 0; j < b.b.length; j += 5) { const o = old.get(b.b[j]); let x = b.b[j + 2], y = b.b[j + 3]; if (o != null) { x = L(a.b[o + 2], x, k); y = L(a.b[o + 3], y, k); } v.b.push([b.b[j], b.b[j + 1], x, y, b.b[j + 4] / 10]); }
  if (a.pl && b.pl) v.pl = [L(a.pl[0], b.pl[0], k), b.pl[1], b.pl[2], b.pl[3]]; const P = new Map(a.p.map(p => [p[0], p])); v.p.forEach(p => { const q = P.get(p[0]), r = b.p.find(r => r[0] === p[0]); p.mv = q && r && Math.abs(q[1] - r[1]) + Math.abs(q[2] - r[2]) > .4; }); return v;
}
const padOpt = () => ({ game: playing(), town: S.st?.phase === 'lobby', act, click: e => { e.click(); e.focus?.(); }, back: () => { if (asked) return answer(false); if (!$('#pend').hidden) return; act('esc'); play('close'); }, any: () => { if (ST.active()) { ST.advance(); return true; } if (booting) { boot.go?.(); return true; } return false; }, tab: (d, sub) => { const N = [...(PAD.rootEl()?.querySelectorAll('.tabs') || [])], n = N[sub] || (sub ? null : N[0]); if (!n) return; const L = [...n.children], i = L.findIndex(e => e.classList.contains('on')), e = L[(i + d + L.length) % L.length]; e?.click(); } });
// 시작 연출: 불러오기 막대 → 아무 키나 누르기 → 처음이면 이야기 → 메뉴
async function boot() {
  if (data.runs && !data.tut) { data.tut = 1; store(); }
  const b = $('#boot'), u = b.querySelector('u'), p = b.querySelector('.press'), fin = () => { booting = false; b.hidden = true; document.body.classList.remove('booting'); go(); }; if (args.has('debug') && !args.has('boot')) return fin(); document.body.classList.add('booting');
  const F = ['40px BlackHan', 'bold 12px Pretendard', '500 12px Pretendard', 'bold 12px Galmuri'].map(f => document.fonts.load(f, '덱가1').catch(() => 0)); let n = 0; F.forEach(f => f.then(() => { u.style.width = 20 + ++n * 16 + '%'; })); await Promise.race([Promise.all(F), new Promise(r => setTimeout(r, 5000))]); await new Promise(r => setTimeout(r, 700)); u.style.width = '100%'; await new Promise(r => setTimeout(r, 350)); b.classList.add('rdy'); p.hidden = false; p.textContent = isTouch ? '화면을 눌러 시작' : '아무 키나 눌러 시작';
  await new Promise(r => { boot.go = r; for (const k of ['keydown', 'pointerdown']) addEventListener(k, r, { once: true }); }); boot.go = null; unlock(); play('whoosh'); setTimeout(() => play('stamp'), 260); b.classList.add('bye'); await new Promise(r => setTimeout(r, 520));
  if (!data.intro && !data.runs) { data.intro = 1; store(); b.hidden = true; await ST.tell('intro'); } data.intro = 1; store(); fin();
}
let last = performance.now(), sent = 0, fT = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; const st = S.st; if (now - fT > 33) { fT = now; faces(now / 1000); }
  PAD.tick(now, padOpt()); if (S.solo && net?.g) net.g.paused = S.st?.phase === 'play' && (!!S.panel && ['menu', 'set', 'help', 'bag'].includes(S.panel) || !$('#modal').hidden); scene.dim = !!net?.g?.paused; scene.low = $('#low').classList.contains('on');
  if (!st || ST.active()) { ST.draw($('#cv'), now / 1000, dt); return; } const town = st.phase === 'lobby';
  const v = view(now); if (!v) return; const my = v.p.find(p => p[0] === S.my), srv = buf[buf.length - 1].p.find(p => p[0] === S.my), locked = $('#chatbox').hidden ? 0 : 1;
  const mx = locked ? 0 : inp.mx, my_ = locked ? 0 : inp.my, busyUi = !$('#pend').hidden || (S.panel && S.panel !== 'emote');
  if (my && srv) { // 내 캐릭터는 기다리지 않고 먼저 움직인 뒤 방장의 위치에 맞춥니다
    pred ||= { x: srv[1], y: srv[2], vx: 0, vy: 0 }; const dead = srv[7] & 1;
    if (srv[11] || srv[7] & 4) { const f = 1 - Math.exp(-22 * dt); pred.x += (srv[1] - pred.x) * f; pred.y += (srv[2] - pred.y) * f; pred.vx = pred.vy = 0; }
    else { if (dead) { const l = Math.max(1, Math.hypot(mx, my_)); pred.x = clamp(pred.x + mx / l * 95 * dt, 8, PW - 8); pred.y = clamp(pred.y + my_ / l * 95 * dt, 8, PH - 8); } else if (playing()) stepPlayer(st.room, pred, mx, my_, srv[10], dt, S.me?.noslip); const ex = srv[1] - pred.x, ey = srv[2] - pred.y, d = Math.hypot(ex, ey), f = d > 60 ? 1 : 1 - Math.exp(-(mx || my_ ? (S.host ? 6 : 2) : 9) * dt); pred.x += ex * f; pred.y += ey * f; }
    my[1] = pred.x; my[2] = pred.y; my.mv = mx || my_ || my.mv; const [ax, ay] = aimPoint(); if (!busyUi) my[3] = Math.atan2(ay - my[2], ax - my[1]);
    let q = null, bd = town ? 50 : 34; for (const r of v.r) if (r[5] && !['plate', 'gate', 'racer', 'crate2'].includes(r[1])) { const d = Math.hypot(r[2] - my[1], r[3] - my[2]); if (d < bd) { bd = d; q = r; } } near = q && (!dead || q[1] === 'kiosk') && !st.room.lock ? `${inp.touch ? '사용 버튼' : inp.pad ? 'LB' : keyName('use')}: ${q[5]}` : ''; if (!town && (S.panel === 'kiosk' || S.panel === 'forge')) { const k = v.r.find(r => r[1] === (S.panel === 'forge' ? 'anvil' : 'kiosk')); if (!k || Math.hypot(k[2] - my[1], k[3] - my[2]) > 58) { S.panel = null; panel(); pend(); } }
  }
  if (!town) TUT.tick(dt, mx || my_, st); FX.tick(dt, !st.room.lock); if (S.panel === 'bag' && now - pkT > 1000) peek(); shown = v; R.draw(v, st, S.my, dt, now / 1000); town ? hudTown(v, near || (data.runs ? '' : '"던전 고르기"를 누르거나 보라색 문으로 가면 출발할 수 있어요')) : hud(v, near);
  if (net && now - sent > (S.host ? 30 : 45)) { sent = now; const [ax, ay] = aimPoint(); net.send({ t: 'in', mx: +mx.toFixed(2), my: +my_.toFixed(2), fire: inp.fire && !busyUi && !locked, ax: Math.round(ax), ay: Math.round(ay) }); }
}
document.fonts.load('40px BlackHan', '덱'); document.fonts.load('bold 12px Pretendard', '가'); document.fonts.load('bold 12px Galmuri', '1'); opts(); skin(); if (isTouch) S.tabs.help = 'touch'; initIcons(); R.init($('#cv')); setup($('#cv'), act, playing, () => !!PAD.rootEl()); initQuick(); frames(); tips(); home(); requestAnimationFrame(frame);
boot();
if (args.has('debug')) window.dd = { S, get net() { return net; }, get shown() { return shown; }, get pred() { return pred; }, inp, R };
