// 화면 연출: 방 전환, 챕터 카드, 보스 등장, 획득 알림, 연속 처치
import { biOf, MUTS, CARDS, MODS, GEAR, ARTS, CHAPTERS, ENEMIES, ROOMS, ELEM, RAR, SETS, gearName } from './data.js';
import { S, $, ic, beast, faces, GI, face, esc } from './ui.js';
import { ci, MI, AI_, RI } from './sprites.js';
import { play } from './audio.js';
import { cardH, uiz } from './ui.js';
import { at, burst } from './uifx.js';

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const put = (el, h, cls, ms) => { clearTimeout(el._t); el.innerHTML = h; el.className = ''; void el.offsetWidth; el.className = cls; el._t = setTimeout(() => { el.className = ''; el.innerHTML = ''; }, ms); faces(performance.now() / 1000); };
const SUB = ['발밑이 미끄러워요. 고드름을 조심하세요.', '바닥이 끓어올라요. 용암을 밟지 마세요.', '구름 위의 신전. 발을 헛디디지 마세요.', '빛이 닿지 않는 곳에서 무언가 깨어났어요.', '', '독늪에 빠지면 느려져요. 포자를 조심하세요.', '컨베이어 벨트가 발을 끌고 가요. 톱니를 피하세요.'];
const WHO = { frost: '동굴을 얼린 거대한 주먹', witch: '눈보라를 부르는 자', dragon: '화산의 심장을 지키는 불꽃', furnace: '멈추지 않는 용광로', guard: '빛을 잃은 신전의 수호신', ceo: '던전 체인점의 진짜 주인', star: '밤하늘을 삼킨 재앙', queen: '숲을 통째로 삼킨 버섯의 어머니', duke: '한 번도 지각한 적 없는 공장장' };

// 방을 옮길 때: 다음 방의 색과 그림이 담긴 띠가 걷힘. 새 챕터는 제목 카드를 보여 줌
export function wipe(st) {
  const w = $('#wipe'); if (calm) return; const town = st.phase === 'lobby', start = !town && st.rtype === 'start', C = CHAPTERS[town ? 4 : biOf(st)];
  if (start) S.intro = performance.now() + (st.tw ? 3000 : 2100);
  if (start) return put(w, `<div class="cc" style="--e:${C.col.wt};--f:${C.col.f1};--b:${C.col.bg}"><i></i><i></i><section><em>${st.chapter < 3 ? `챕터 ${st.chapter + 1}` : '숨은 챕터'}</em><h2>${[...C.name].map((c, i) => `<span style="--n:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</h2><p>${SUB[biOf(st)] || ''}</p>${st.tw && MUTS[st.tw] ? `<div class="tw"><small>이번 챕터의 이변</small><b>${MUTS[st.tw].name}</b><span>${MUTS[st.tw].desc}</span></div>` : ''}</section></div>`, 'on', st.tw ? 3400 : 2500);
  const R = ROOMS[st.rtype], c = town ? '#6fcf6a' : st.rtype === 'boss' ? '#e4483a' : R?.col || '#f4c152', q = town ? ['shop', '#6fcf6a'] : st.rtype === 'boss' ? ['skull', '#ff6a5a'] : RI[st.rtype] || ['bag'];
  put(w, `<div class="strips" style="--e:${c}">${Array.from({ length: 9 }, (_, i) => `<i style="--n:${i}"></i>`).join('')}<b>${ic(q[0], q[1], 96)}</b></div>`, 'on', 950);
}
export function boss(k) {
  if (calm) return; const n = ENEMIES[k]?.name; if (!n) return; put($('#cine'), `<div class="bi"><i class="lb"></i><i class="lb b"></i><div class="slash"></div><div class="mug">${beast(k, 288)}</div><section><em>보스 등장</em><h2>${n}</h2><p>${WHO[k] || ''}</p></section></div>`, 'on', 2700);
}
// 합동 필살기: 참가한 영웅의 얼굴이 비스듬한 띠로 차례로 들어옴
const ULT = { w: ['대지 가르기', '#ff9a3c'], a: ['화살비', '#6fe08a'], m: ['삼원소 폭풍', '#a06aff'], h: ['여명의 축복', '#ffe07a'], t: ['그림자 난무', '#ff5a8a'], e: ['총공격', '#5ad0ff'] };
export function ult(mask, all) {
  play('stamp'); if (calm) return; const L = S.st.ps.filter(p => mask >> p.i & 1), n = L.length; if (!n) return;
  put($('#cine'), `<div class="ulti n${n}">${L.map((p, i) => `<div class="us" style="--n:${i};--c:${ULT[p.cls][1]}"><i></i><span>${face(p.cls, p.path, 384, 1, p.look)}</span><b>${ULT[p.cls][0]}</b></div>`).join('')}<h2>${all ? '전원 합동 필살기!' : n > 1 ? '합동 필살기!' : '필살기!'}</h2></div>`, 'on', 1350);
}
// 숙적: 등장, 도망, 처치
export function nem(k) {
  const n = S.st?.nem; if (!n || calm) return; if (k === 0 && n.k) { play('boss'); put($('#cine'), `<div class="bi nemi"><i class="lb"></i><i class="lb b"></i><div class="slash"></div><div class="mug">${beast(n.k, 288)}</div><section><em>숙적 Lv.${n.lv}${n.win ? ` · 우리를 ${n.win}번 쓰러뜨림` : ''}</em><h2>${esc(n.name)}</h2><p>“${esc(n.q || '')}”</p></section></div>`, 'on', 2700); }
}
export function bing(i) { const c = $('#bing')?.children[0]?.children[i]; play('stamp'); if (c) { c.classList.add('hit'); setTimeout(() => c.classList.remove('hit'), 900); } }
export function chal() { const c = $('#chal'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
// ---------- 획득 알림: 오른쪽에서 나타났다가 수첩 단추로 날아감 ----------
let prev = null, since = 0; const queue = [];
const tally = L => { const m = new Map(); for (const k of L) m.set(k, (m.get(k) || 0) + 1); return m; };
export function gains(m, st) {
  const now = performance.now(); if (st?.phase !== 'play') { prev = null; return; } const cur = { id: m.i + m.cls, arts: [...m.arts], gear: { ...m.gear }, mods: m.mods.map(o => o.id), deck: m.deck.map(c => c.id + '/' + c.lv), path: m.path };
  if (!prev || prev.id !== cur.id) { prev = cur; since = now; return; } if (now - since < 600) { prev = cur; return; } const F = S.fresh ||= {}, add = (tab, i, c, kind, name) => { F[tab] = (F[tab] || 0) + 1; queue.push({ tab, i, c, kind, name }); };
  if (cur.path && !prev.path) add('me', ic('crown', '#f2c14e', 48), '#f2c14e', '전직', '새로운 길이 열렸어요');
  for (const a of cur.arts) if (!prev.arts.includes(a)) { add('arts', ic(...AI_[a], 48), '#f2c14e', '아티팩트', ARTS[a].name); const s = Object.values(SETS).find(s => s.arts.includes(a)), n = s ? s.arts.filter(k => cur.arts.includes(k)).length : 0; if (n > 1) queue.push({ tab: 'arts', i: ic('gem', s.col, 48), c: s.col, kind: `세트 효과 ${n}/3`, name: s.name, big: 1 }); }
  for (const k of ['w', 'a', 't']) if (cur.gear[k] && cur.gear[k] !== prev.gear[k]) { const g = GEAR[cur.gear[k]], c = RAR[g.rar][1]; add('gear', ic(k === 'w' ? GI.w[m.cls] : GI[k], c, 48), c, RAR[g.rar][0] + ' 장비', gearName(cur.gear[k], m.cls)); }
  const M = tally(prev.mods); for (const k of cur.mods) { const n = M.get(k) || 0; if (n) M.set(k, n - 1); else add('gear', ic(MI[k] || 'cog', '#ff9ad0', 48), '#ff9ad0', '개조 카드', MODS[k].name); }
  const D = tally(prev.deck), gone = () => [...D].filter(([, n]) => n > 0).map(([k]) => k), fresh = []; for (const k of cur.deck) { const n = D.get(k) || 0; if (n) D.set(k, n - 1); else fresh.push(k); } const old = gone();
  if (S.fgT && performance.now() - S.fgT.t < 4000 && fresh.length) { const [id, lv] = fresh[0].split('/'); forged(id, +lv, S.fgT.from); S.fgT = null; fresh.length = 0; }
  for (const k of fresh) { const [id, lv] = k.split('/'), c = CARDS[id], col = c.curse ? '#a05ad0' : ELEM[c.elem][1], up = old.some(o => o.split('/')[0] === id && +o.split('/')[1] < +lv); add('deck', ic(ci(id), col, 48), col, c.curse ? '저주 카드' : c.from && !up ? '융합 카드' : c.ult ? '궁극 카드' : up ? '카드 강화' : '새 카드', c.name + (+lv ? ' +' + lv : '')); }
  prev = cur; if (queue.length > 8) queue.splice(0, queue.length - 8); pump();
}
let timer = 0;
function pump() {
  if (timer || !queue.length) return; const g = queue.shift(), L = $('#loot'), e = document.createElement('div'); e.style.setProperty('--e', g.c); if (g.big) e.className = 'big'; e.innerHTML = `<span>${g.i}</span><div><small>${g.kind}</small><b></b></div>`; e.querySelector('b').textContent = g.name; L.append(e); play(g.big ? 'win' : 'pick'); while (L.children.length > 4) L.firstChild.remove();
  setTimeout(() => { const b = $('[data-a=bag]'), r = e.getBoundingClientRect(), q = b.getBoundingClientRect(), end = () => { e.remove(); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }; if (!e.isConnected) return; if (calm || !q.width || !r.width) return end(); e.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(1.06)', opacity: 1, offset: .2 }, { transform: `translate(${(q.left + q.width / 2 - r.left - r.width / 2) / uiz()}px,${(q.top + q.height / 2 - r.top - r.height / 2) / uiz()}px) scale(.12)`, opacity: .3 }], { duration: 420, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }).onfinish = end; }, 2100);
  timer = setTimeout(() => { timer = 0; pump(); }, 260);
}
// ---------- 연속 처치 (파티가 함께 이어감) ----------
let combo = 0, left = 0; const SAY = [[50, '전설이에요!'], [30, '멈출 수 없어!'], [20, '대단해요!'], [10, '좋아요!'], [0, '연속 처치']];
export function kill() { combo++; left = 3.2; if (combo < 3) return; const c = $('#combo'), s = SAY.find(q => combo >= q[0]); c.innerHTML = `<b>${combo}</b><span>${s[1]}</span><i><u></u></i>`; c.className = 'on' + (combo >= 30 ? ' c3' : combo >= 20 ? ' c2' : combo >= 10 ? ' c1' : ''); if (!calm) c.firstChild.animate([{ transform: 'scale(1.7) rotate(-6deg)' }, { transform: 'none' }], { duration: 180, easing: 'ease-out' }); }
export function tick(dt, hold) { if (left <= 0) return; if (!hold) left -= dt; const c = $('#combo'), u = c.querySelector('u'); if (u) u.style.transform = `scaleX(${Math.max(0, left / 3.2)})`; if (left <= 0) { combo = 0; c.className = ''; } }
// 카드를 쓰면 손에서 위로 날아오름
export function cast(slot) { const c = slot?.firstElementChild; if (calm || !c) return; const r = c.getBoundingClientRect(), g = c.cloneNode(true); g.removeAttribute('data-h'); g.className = 'card flyc'; Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); document.body.append(g); g.animate([{ transform: 'none', opacity: 1, filter: 'brightness(1)' }, { transform: 'translateY(-46px) scale(1.08)', opacity: 1, filter: 'brightness(1.9)', offset: .35 }, { transform: 'translateY(-120px) scale(.55)', opacity: 0, filter: 'brightness(2.4)' }], { duration: 380, easing: 'ease-out' }).onfinish = () => g.remove(); }
export function reset() { prev = null; queue.length = 0; combo = left = 0; S.fresh = {}; $('#loot').innerHTML = ''; $('#combo').className = ''; $('#cine').className = ''; $('#cine').innerHTML = ''; }
// ---------- 큰 순간: 대장간에서 카드가 완성될 때, 뽑기 캡슐이 열릴 때 ----------
export function forged(id, lv, from) {
  if (calm) return; const fz = from?.length > 1, col = CARDS[id].curse ? '#a05ad0' : ELEM[CARDS[id].elem][1], el = $('#reveal'); play('forge');
  put(el, `<div class="fg ${fz ? 'two' : 'one'}" style="--e:${col}"><div class="rays"></div>${(from || []).map((c, i) => `<div class="src s${i}">${cardH(c.id, c.lv, 'tabindex="-1"')}</div>`).join('')}<div class="ham">${ic('axe', '#ffb45c', 96)}</div><div class="fin">${cardH(id, lv, 'tabindex="-1"', '', 1)}</div><h2>${fz ? '융합 성공!' : '강화 성공!'}</h2></div>`, 'on', 2700);
  setTimeout(() => { burst(innerWidth / 2, innerHeight * .46, col, 60, 620); play('win'); }, fz ? 900 : 700);
}
export function gacha(text) {
  const bad = /꽝|다음 기회|저주/.test(text), jack = /잭팟|대박/.test(text), el = $('#reveal'); if (calm) return; const c = bad ? '#8a86a0' : jack ? '#ffd35c' : '#ff7ab0';
  put(el, `<div class="cap2 ${bad ? 'bad' : ''}" style="--e:${c}"><div class="rays"></div><div class="ball"><i></i><i></i></div><h2></h2></div>`, 'on', 2700); el.querySelector('h2').textContent = text; [0, 180, 360, 540].forEach(d => setTimeout(() => play('tick'), d)); setTimeout(() => { burst(innerWidth / 2, innerHeight * .46, c, jack ? 110 : bad ? 14 : 44, jack ? 760 : 460); play(jack ? 'jackpot' : bad ? 'no' : 'win'); }, 860);
}
