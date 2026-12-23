// 화면 위에 뜨는 메뉴와 HUD (HTML)
import { CLASSES, PATHS, CARDS, MODS, GEAR, ARTS, CONS, RAR, ELEM, DIFF, ASC, ZONES, CHAPTERS, ENEMIES, EMOTES, QUICK, UNLOCKS, PRICE, UPCD, xpNeed, cardDesc, statText, gearName, kioskPrice } from './data.js';
import { data, unlocked } from './save.js';
import { icon, url, tone, cardArt, CI, MI, AI_ } from './sprites.js';
import { drawHero } from './anim.js';
import { PCOL } from './render.js';
export const $ = (s, r = document) => r.querySelector(s);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const html = (el, h) => { if (el._h !== h) { const sc = el.firstElementChild?.scrollTop; el._h = h; el.innerHTML = h; faces(performance.now() / 1000); if (sc && el.firstElementChild) el.firstElementChild.scrollTop = sc; } };
const face = (c, p, s = 64, act = 0) => `<canvas class="px" width="96" height="96" data-h="${c}:${p || ''}:${act}" style="width:${s}px;height:${s}px"></canvas>`;
// 메뉴 속 캐릭터도 숨을 쉬고 망토가 흔들리게 계속 다시 그립니다
export function faces(t) { document.querySelectorAll('canvas[data-h]').forEach(c => { const [k, p, a] = c.dataset.h.split(':'), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 96, 96); x.setTransform(2, 0, 0, 2, 0, 0); x.imageSmoothingEnabled = false; const q = (t * 1.1) % 1.6; drawHero(x, k, p, 23, 41, { aim: a === '1' ? .5 : .95, t, walk: a === '2' ? t * 9 : null, atk: a === '1' && q < .4 ? q / .4 : null, dir: 1 }); }); }
export const ic = (n, c, s = 24) => `<img class="${s % 48 ? 'sm' : 'px'}" src="${url(icon(n, c))}" width="${s}" height="${s}" alt="">`;
const ZI = { battle: ['swords', '#c3cbdc'], elite: ['skull', '#e05048'], event: ['ask', '#c79cff'], puzzle: ['puzzle', '#6fd8b8'], mini: ['dice', '#fff'], boss: ['crown', '#f2c14e'] }, CO = { hp: ['potion', '#e8483e'], mp: ['potion', '#4a7be0'], bomb: ['bomb', '#555'] }, GI = { w: { w: 'sword', a: 'arrow', m: 'orb', h: 'sun' }, a: 'armor', t: 'ring' }, DI = { w: ['shield', '#8fa4c8'], a: ['boots', '#c98a4a'], m: ['wind', '#c79cff'], h: ['orb', '#8fd4ff'] };
export const S = { panel: null, tab: 0, st: null, me: null, my: null, host: false, mode: 'story', diff: 'normal', asc: 0, voice: false, got: null };
let tt; export function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2600); }
export function log(m) { const d = document.createElement('div'); if (m.kind === 'chat') { const b = document.createElement('b'); b.style.color = PCOL[m.i]; b.textContent = m.name + ': '; d.append(b, m.text); } else { d.className = 'sys'; d.textContent = m.text; } const L = $('#log'); L.append(d); while (L.children.length > 6) L.firstChild.remove(); setTimeout(() => { d.style.opacity = 0; setTimeout(() => d.remove(), 700); }, 8000); }

const LOGO = '<h1 aria-label="덱 던전"><i>덱</i><i>던</i><i>전</i></h1>';
export function title(code, run) {
  html($('#screen'), `<div class="title">${LOGO}<p class="sub">카드를 모아 함께 돌파하는 협동 로그라이트</p><div class="menu">
  <input id="name" maxlength="10" value="${esc(data.name)}" placeholder="내 이름" aria-label="내 이름">
  ${code ? `<button class="go big" data-t="join">방 ${esc(code)}에 들어가기</button>` : ''}<button class="${code ? '' : 'go big'}" data-t="host">${ic('gate', '#ffb45c')}친구와 할 방 만들기</button>
  <div class="row"><input id="code" maxlength="5" placeholder="방 코드 5자리" value="${esc(code || '')}" autocapitalize="characters" autocomplete="off" aria-label="방 코드"><button data-t="join">들어가기</button></div>
  ${run ? `<button data-t="cont">${ic('glass', '#e8c05a')}이어하기 (${run})</button>` : ''}<div class="row two"><button data-t="solo">${ic('sword')}혼자 하기</button><button data-t="help">${ic('ask', '#c79cff')}조작법</button></div></div>
  <p class="foot">해금 ${data.lv}/${UNLOCKS.length} · 클리어 ${data.wins}회${data.best ? ` · 무한 모드 ${data.best}웨이브` : ''} · 베타</p></div>`);
}
export function busy(t) { html($('#screen'), `<div class="title">${LOGO}<p class="sub">${esc(t)}</p><div class="menu"><button data-t="cancel">취소</button></div></div>`); }
export function lobby(solo) {
  const st = S.st, my = st.ps.find(p => p.i === S.my); if (!my) return; const need = st.ps.filter(p => p.i !== S.my && !p.ready && p.on).length;
  html($('#screen'), `<div class="lobby box"><div class="code"><h2>${solo ? '혼자 하기' : '대기실'}</h2>${solo ? '' : `<b>${esc(S.code)}</b><button data-t="copy">초대 링크 복사</button>`}<button data-t="leave" style="margin-left:auto">나가기</button></div>
  <div class="seats"${solo ? " hidden" : ""}>${(solo ? [S.my] : [0, 1, 2, 3]).map(i => { const p = st.ps.find(p => p.i === i); return p ? `<div class="seat" style="--c:${PCOL[i]}">${face(p.cls, '', 96, p.ready ? 2 : 0)}<b>${esc(p.name)}</b>${CLASSES[p.cls].name}<br><span class="ok">${i === 0 && !solo ? '방장' : p.ready ? '준비 완료' : '&nbsp;'}</span></div>` : '<div class="seat"><br><br>빈자리</div>'; }).join('')}</div>
  <h3 style="margin:0">직업 고르기</h3><div class="classes">${Object.entries(CLASSES).map(([k, c]) => `<button data-c="${k}" class="${my.cls === k ? 'sel' : ''}">${face(k, '', 96, my.cls === k ? 1 : 0)}<b style="color:${c.color}">${c.name}</b><small>${c.desc}<br>회피: ${c.dodge}</small></button>`).join('')}</div>
  ${S.host ? `<div class="opts"><label>모드<select id="mode"><option value="story">모험 (챕터 3개)</option><option value="endless" ${data.wins ? '' : 'disabled'} ${S.mode === 'endless' ? 'selected' : ''}>무한 모드${data.wins ? '' : ' (첫 클리어 뒤 열림)'}</option></select></label>
  <label>난이도<select id="diff">${Object.entries(DIFF).map(([k, d]) => `<option value="${k}" ${S.diff === k ? 'selected' : ''}>${d.name}${k === 'hard' ? ' (친구 공격에도 피해)' : ''}</option>`).join('')}</select></label>
  <label>고난도 단계<select id="asc">${ASC.slice(0, data.asc + 1).map((a, i) => `<option value="${i}" ${S.asc === i ? 'selected' : ''}>${i}단계: ${a}</option>`).join('')}</select></label></div><button class="go" data-t="start" ${need ? 'disabled' : ''}>${need ? `${need}명의 준비를 기다리는 중` : '출발!'}</button>` : `<button class="go" data-t="ready">${my.ready ? '준비 취소' : '준비 완료'}</button><p style="margin:0;color:var(--dim);text-align:center">모두 준비하면 방장이 시작해요.</p>`}</div>`);
}
export function vote() {
  const v = S.st.votes, mine = v.by[S.my];
  html($('#screen'), `<div class="vote"><h2>다음 구역을 골라 주세요</h2><p style="margin:0;color:var(--dim)">가장 많은 표를 받은 곳으로 함께 이동해요. 동점이면 무작위예요.</p><div class="opts">${v.opts.map((o, i) => `<button data-v="${i}" class="${mine === i ? 'sel' : ''}"><em>${ic(...(ZI[o] || ZI.battle), 96)}</em><b>${ZONES[o][0]}</b><small>${ZONES[o][1]}</small><span class="dots">${Object.entries(v.by).filter(([, x]) => x === i).map(([p]) => `<i style="background:${PCOL[p]}"></i>`).join('')}</span></button>`).join('')}</div></div>`);
}
const unName = ([k, id]) => k === 'card' ? `카드 "${CARDS[id].name}"` : k === 'path' ? `전직 "${PATHS[id].name}"` : `개조 카드 "${MODS[id].name}"`;
export function result() {
  const o = S.st.over, m = Math.floor(o.stats.time / 60), s = Math.floor(o.stats.time % 60);
  html($('#screen'), `<div class="res box"><h2 style="color:${o.win ? 'var(--gold)' : 'var(--red)'}">${o.win ? (o.star ? '별을 되찾았다!' : '던전 클리어!') : o.mode === 'endless' ? `${o.stats.wave}웨이브에서 전멸` : '전멸…'}</h2><p style="margin:0;color:var(--dim)">전투 시간 ${m}분 ${s}초 · 방 ${o.stats.rooms}개 · 보스 ${o.stats.bosses}마리</p>
  <table><tr><th>이름</th><th>직업</th><th>준 피해</th><th>회복</th><th>처치</th><th>쓰러짐</th></tr>${o.tally.map(t => `<tr><td style="color:${PCOL[t.i]}">${esc(t.name)}</td><td>${t.path ? PATHS[t.path].name : CLASSES[t.cls].name}</td><td>${Math.round(t.dmg).toLocaleString()}</td><td>${Math.round(t.heal)}</td><td>${t.kills}</td><td>${t.down}</td></tr>`).join('')}</table>
  <div>경험치 +${o.xp}${data.lv < UNLOCKS.length ? ` · 다음 해금까지 ${Math.max(0, xpNeed(data.lv) - data.xp)}` : ''}${(S.got || []).map(g => `<div class="un">새로 해금: ${unName(g)}</div>`).join('')}</div>
  ${S.host ? '<button class="go" data-t="lobby">대기실로 돌아가기</button>' : '<p style="margin:0;color:var(--dim)">방장이 대기실로 돌아가면 다시 할 수 있어요.</p>'}<button data-t="leave">나가기</button></div>`);
}
export const clearScreen = () => html($('#screen'), '');

const ownName = c => c.own === 'x' ? '저주' : PATHS[c.own] ? PATHS[c.own].name + (c.ult ? ' 궁극' : '') + ' 카드' : CLASSES[c.own].name + ' 카드';
const art = (n, c, el, big, ult) => `<span class="art"><img class="px" src="${url(cardArt(n, c, el, ult ? 1 : 0))}" width="${big ? 192 : 96}" height="${big ? 104 : 52}" alt=""></span>`;
const cardH = (id, lv, attr = '', extra = '', big) => { const c = CARDS[id], col = c.curse ? '#a05ad0' : ELEM[c.elem][1]; return `<button class="card${c.ult ? ' ult' : ''}" ${attr} style="--e:${col}"><span class="c">${c.cost}</span>${art(CI[id] || 'orb', col, c.curse ? 'arc' : c.elem, big, c.ult)}<b>${c.name}${lv ? ' +' + lv : ''}</b><small>${cardDesc(id, lv)}</small>${extra}</button>`; };
const it = (i, c, name, desc, tail = '') => `<div class="it" style="--e:${c}"><span class="ico">${i}</span><b>${name}</b><span>${desc}</span>${tail}</div>`;
const artIt = (a, tail) => it(ic(...AI_[a], 48), '#f2c14e', ARTS[a].name, ARTS[a].desc, tail), sold = '<div class="it sold"><span>품절</span></div>', G = `<img class="sm coin" src="${url(icon('coin', '#c08a2a'))}" width="18" height="18" alt="골드">`;
const cIt = (c, d, tail) => { const col = CARDS[c.id].curse ? '#a05ad0' : ELEM[CARDS[c.id].elem][1]; return it(ic(CI[c.id] || 'orb', col, 48), col, CARDS[c.id].name + (c.lv ? ' +' + c.lv : ''), d, tail); };
let pendId = 0, pendAt = 0;
export function pend() {
  const q = S.me?.pend, el = $('#pend'), show = q && S.st?.phase === 'play' && !(S.st.room.lock && S.st.room.kind !== 'mini') && S.panel !== 'kiosk'; el.hidden = !show; if (!show) { return; }
  if (q.id !== pendId) { pendId = q.id; pendAt = performance.now(); }
  const cls = S.me.cls, opt = (o, i) => o.c ? cardH(o.c, o.lv, `data-p="${i}"`, `<i>${ownName(CARDS[o.c])} · ${ELEM[CARDS[o.c].elem][0]} · 쿨타임 ${CARDS[o.c].cd}초</i>`, 1) : o.m ? `<button class="card" data-p="${i}" style="--e:#ff9ad0">${art(MI[o.m] || 'cog', '#ff9ad0', 'arc', 1)}<b>${MODS[o.m].name}</b><small>${MODS[o.m].desc}</small><i>개조 카드 · 무기 슬롯에 장착</i></button>` : o.a ? `<button class="card" data-p="${i}" style="--e:#f2c14e">${art(...AI_[o.a], 'holy', 1)}<b>${ARTS[o.a].name}</b><small>${ARTS[o.a].desc}</small><i>아티팩트 · 이번 판 내내 유지</i></button>` : `<button class="card" data-p="${i}" style="--e:#ffe95c"><span class="art" style="--a:#5a4a7a;--a2:#1c1630">${face(cls, o.path, 96, 1)}</span><b>${PATHS[o.path].name}</b><small>${PATHS[o.path].desc}<br>${statText(Object.fromEntries(Object.entries(PATHS[o.path].stat).filter(([k]) => !['rage', 'ls', 'react', 'summon', 'buffdur'].includes(k))))}</small><i>첫 카드: ${CARDS[PATHS[o.path].cards[0]].name}<br>궁극 카드: ${CARDS[PATHS[o.path].ult].name}</i></button>`;
  html(el, `<div class="pendbox"><h2>${esc(q.title)}</h2>${q.text ? `<p>${esc(q.text)}</p>` : ''}${q.kind === 'event' ? `<div class="ev">${q.opts.map((o, i) => `<button data-p="${i}">${esc(o.text)}</button>`).join('')}</div>` : `<div class="pick">${q.opts.map(opt).join('')}</div>`}${q.skip ? `<button data-p="-1">${q.skip}</button>` : ''}</div>`);
}
export const pendReady = () => performance.now() - pendAt > 450;

export function panel() {
  const el = $('#panel'), k = S.panel; el.hidden = !k; if (!k) return; const m = S.me, st = S.st, head = (t, r = '') => `<header><h2>${t}</h2>${r}<button data-x="1">닫기</button></header>`;
  if (k === 'emote') return html(el, `<div class="box emo">${EMOTES.map((e, i) => `<button data-em="${i}">${e}</button>`).join('')}</div>`);
  if (k === 'help') return html(el, `<div class="panel box">${head('조작법과 규칙')}<h3>PC</h3><dl class="keys"><dt>WASD, 방향키</dt><dd>이동</dd><dt>마우스 왼쪽</dt><dd>조준하고 기본 공격</dd><dt>1, 2, 3, 4</dt><dd>손에 든 카드 사용</dd><dt>스페이스, 마우스 오른쪽</dt><dd>직업별 회피</dd><dt>Q, R</dt><dd>소모품 사용</dd><dt>E</dt><dd>키오스크, 포털 등 사용</dd><dt>Tab</dt><dd>덱과 장비 보기</dd><dt>Enter / T / G</dt><dd>채팅 / 이모티콘 / 위치 핑</dd></dl><h3>모바일</h3><p>가로 화면을 추천해요. 왼쪽을 밀어 이동하고, 오른쪽을 누르면 가까운 적을 자동으로 조준해 공격해요. 밀면 그 방향으로 쏴요.</p><h3>규칙</h3><p>카드를 쓰면 마나가 들고, 같은 이름의 카드는 쿨타임을 함께 써요. 쓴 자리는 덱에서 바로 채워지고, 덱을 다 쓰면 다시 섞여요.</p><p>방을 깨면 보상을 골라요. 문으로 다음 방에 가고, 마지막 방의 포털로 다음 구역에 가요. 쓰러진 친구는 구역 첫 방의 키오스크에서 돈을 내고 살려요.</p><h3>속성 연계</h3><dl class="keys"><dt>얼음 + 강타</dt><dd>파쇄: 큰 피해</dd><dt>불 + 바람</dt><dd>확산: 주변으로 불이 번짐</dd><dt>얼음 + 번개</dt><dd>감전: 여러 적에게 번개</dd><dt>빛 + 모든 공격</dt><dd>낙인: 때린 사람이 회복</dd></dl></div>`);
  if (k === 'set') return html(el, `<div class="panel box" style="max-width:420px">${head('설정')}<label>효과음<input type="range" id="vol" min="0" max="1" step=".05" value="${data.vol}"></label><label>배경음<input type="range" id="mus" min="0" max="1" step=".05" value="${data.mus}"></label>${S.code && !S.solo ? `<div class="row"><span>방 코드 <b class="gold">${esc(S.code)}</b></span><button data-t="copy">초대 링크 복사</button></div>` : ''}<button data-t="help">조작법과 규칙</button><button data-t="leave">게임에서 나가기</button></div>`);
  if (!m) return; const pr = n => kioskPrice(n, st.asc), gi = (id, tail = '') => { const g = GEAR[id]; return it(ic(g.slot === 'w' ? GI.w[m.cls] : GI[g.slot], RAR[g.rar][1], 48), RAR[g.rar][1], gearName(id, m.cls), `${RAR[g.rar][0]} ${{ w: '무기', a: '갑옷', t: '장신구' }[g.slot]}${g.slots ? ` · 개조 ${g.slots}칸` : ''}<br>${statText(g.s) || g.desc}`, tail); };
  const dead = st.ps.find(p => p.i === S.my)?.dead, send = `<h3>친구에게 돈 보내기</h3><div class="row">${st.ps.filter(p => p.i !== S.my).map(p => `<span style="color:${PCOL[p.i]}">${esc(p.name)}</span>${[10, 50].map(n => `<button data-g="${p.i}:${n}" ${m.gold < n ? 'disabled' : ''}>${n}${G}</button>`).join('')}`).join('') || '<p>함께하는 친구가 없어요.</p>'}</div>`;
  if (k === 'kiosk') {
    const K = m.kiosk, b = (a, i, n, t = '구매', no) => `<button data-b="${a}" data-n="${i}" ${no || m.gold < pr(n) ? 'disabled' : ''}>${t} ${pr(n)}${G}</button>`, rv = st.ps.filter(p => p.dead && p.on);
    return html(el, `<div class="panel box">${head('키오스크', `<span class="gold purse">${G}${m.gold}</span>`)}${rv.length ? `<h3>동료 부활</h3><div class="grid">${rv.map(p => it(ic('ghost', '#fff', 48), PCOL[p.i], esc(p.name), '체력 60%로 돌아와요. 이용할 때마다 비싸져요.', b('rev', p.i, PRICE.revive(st.revives), '부활'))).join('')}</div>` : ''}
    ${dead ? '<p>유령 상태에서는 부활만 살 수 있어요.</p>' : `<h3>아티팩트</h3><div class="grid">${K.arts.map((a, i) => a ? artIt(a, b('art', i, PRICE.art)) : sold).join('')}</div>
    <h3>장착템 (같은 부위는 교체돼요)</h3><div class="grid">${K.gear.map((g, i) => g ? gi(g, b('gear', i, GEAR[g].price)) : sold).join('')}</div>
    <h3>소모품과 뽑기</h3><div class="grid">${Object.entries(CONS).map(([c, v]) => it(ic(...CO[c], 48), '#8fb4d8', v.name, v.desc, b('con', c, v.price, '구매', m.cons.length >= 2))).join('')}${it(ic('dice', '#fff', 48), '#ff7ab0', '랜덤 뽑기', K.last || '꽝부터 잭팟까지, 뭐가 나올까요?', b('gacha', 0, PRICE.gacha, '뽑기'))}</div>
    <h3>카드 강화와 제거</h3><div class="grid">${m.deck.map((c, i) => cIt(c, cardDesc(c.id, c.lv), `<div class="row">${CARDS[c.id].curse || c.lv > 1 ? '' : b('up', i, PRICE.up(c.lv), '강화')}${b('rm', i, PRICE.rm(K.rm), '제거', m.deck.length <= 4)}</div>`)).join('')}</div>`}${send}</div>`);
  }
  if (k === 'bag') return html(el, `<div class="panel box">${head('덱과 장비', `<span class="gold purse">${G}${m.gold}</span>`)}<p>${m.path ? PATHS[m.path].name + '. ' + PATHS[m.path].desc : CLASSES[m.cls].name + '. 챕터 1 보스를 잡으면 전직해요.'}</p>
    <h3>장비</h3><div class="grid">${['w', 'a', 't'].map(s => m.gear[s] ? gi(m.gear[s]) : `<div class="it"><span>${{ a: '갑옷', t: '장신구' }[s]} 없음</span></div>`).join('')}</div>
    <h3>개조 카드 (${m.mods.filter(q => q.on).length}/${m.slots}칸)</h3>${m.mods.length ? `<div class="grid">${m.mods.map((o, i) => it(ic(MI[o.id] || 'cog', '#ff9ad0', 48), o.on ? '#ff9ad0' : '#566078', MODS[o.id].name, MODS[o.id].desc, `<button data-m="${i}">${o.on ? '빼기' : '끼우기'}</button>`)).join('')}</div>` : '<p>방 보상으로 얻을 수 있어요.</p>'}
    <h3>아티팩트</h3>${m.arts.length ? `<div class="grid">${m.arts.map(a => artIt(a)).join('')}</div>` : '<p>엘리트와 보스를 잡거나 키오스크에서 살 수 있어요.</p>'}
    <h3>덱 (${m.deck.length}장)</h3><div class="grid">${m.deck.map(c => cIt(c, `마나 ${CARDS[c.id].cost} · 쿨타임 ${(CARDS[c.id].cd * UPCD[c.lv]).toFixed(1)}초<br>${cardDesc(c.id, c.lv)}`)).join('')}</div>${send}</div>`);
}

// ---------- HUD ----------
let handKey = '';
export function hud(v, near) {
  const st = S.st, me = S.me, my = v.p.find(p => p[0] === S.my); if (!st || !me || !my) return; const [, , , , hp, mhp, sh, fl, mana10, dcd] = my, mana = mana10 / 10, dead = fl & 1;
  html($('#party'), st.ps.map(p => { const q = v.p.find(q => q[0] === p.i), h = q ? Math.max(0, q[4]) : 0; return `<div class="mate ${p.on ? '' : 'off'}" style="--c:${PCOL[p.i]}">${face(p.cls, p.path, 48)}<span><b>${p.voice ? ic('mic', '#7df09a', 14) : ''}${esc(p.name)}</b>${p.on ? p.dead ? ic('ghost', '#fff', 16) : p.wait ? '고르는 중' : h : '끊김'}</span><i><u style="width:${q ? Math.round(h / q[5] * 100) : 0}%"></u></i></div>`; }).join(''));
  const b = $('#boss'); b.hidden = !v.bo; if (v.bo) { b.children[0].textContent = ENEMIES[v.bo[0]].name; b.children[1].firstElementChild.style.width = v.bo[1] / 10 + '%'; }
  const hint = v.mg ? `${v.h || ''} ${v.mg[2] ? '준비…' : v.mg[1] + '초'}` : v.h || (dead ? '유령이 됐어요. 친구가 키오스크에서 살려줄 수 있어요. (공격 버튼: 놀래키기)' : st.room.lock || !st.rooms[st.cur]?.d ? '' : near || ''); const H = $('#hint'); if (H.textContent !== hint) H.textContent = hint;
  html($('#info'), `${st.mode === 'endless' ? `무한 모드 · ${st.wave}웨이브` : `${CHAPTERS[st.chapter].name} ${st.zone >= 3 ? '보스' : st.zone + 1 + '/3'}`}<br><b class="purse">${G}${me.gold}</b>${st.shards ? ` ${ic('gem', '#c79cff', 18)}${st.shards}/3` : ''}`);
  const vit = $('#vit'), [hu, hs, ht] = vit.children[0].children, [mu, mt] = vit.children[1].children; hu.style.width = Math.max(0, hp / mhp * 100) + '%'; hs.style.width = Math.min(100, sh / mhp * 100) + '%'; ht.textContent = `${Math.max(0, hp)}${sh ? '+' + sh : ''} / ${mhp}`; vit.style.setProperty('--mm', me.mm); mu.style.width = mana / me.mm * 100 + '%'; mt.textContent = `마나 ${Math.floor(mana)}/${me.mm}`;
  const cards = me.hand.map(i => i == null ? null : me.deck[i]), key = JSON.stringify(cards), hd = $('#hand');
  if (key !== handKey) { handKey = key; html(hd, cards.map((c, i) => c ? cardH(c.id, c.lv, `data-h="${i}"`, `<span class="k">${i + 1}</span><span class="cd"></span><span class="ct"></span>`) : '<div class="card"></div>').join('')); }
  cards.forEach((c, i) => { const el = hd.children[i]; if (!c || !el) return; const d = CARDS[c.id], cd = v.c?.[c.id] || 0; el.classList.toggle('low', mana < d.cost || !!dead); el.children[el.children.length - 2].style.height = cd ? Math.min(100, cd / (d.cd * UPCD[c.lv]) * 100) + '%' : 0; const t = cd > .05 ? cd < 1 ? cd.toFixed(1) : Math.ceil(cd) : ''; const ct = el.lastElementChild; if (ct.textContent !== String(t)) ct.textContent = t; });
  const D = $('#bDodge'), C = CLASSES[me.cls]; html(D, `${ic(...DI[me.cls], 32)}${C.dodge}`); D.style.setProperty('--cd', Math.min(100, dcd / 10 / C.dodgeCd * 100) + '%');
  [0, 1].forEach(i => { const e = $('#bI' + i), c = me.cons[i]; e.hidden = !c; if (c) html(e, `${ic(...CO[c], 32)}${CONS[c].name.split(' ')[0]}`); }); $('#bUse').hidden = !near;
}
export function minimap() {
  const st = S.st, c = $('#mini'), x = c.getContext('2d'); x.clearRect(0, 0, 150, 90); if (st.rooms.length < 2) return; const vis = st.rooms.map((r, i) => ({ ...r, i })).filter(r => r.s || (!r.hid && st.rooms.some(q => q.s && Math.abs(q.x - r.x) + Math.abs(q.y - r.y) === 1 && r.n.length))), xs = vis.map(r => r.x), ys = vis.map(r => r.y), a = Math.min(...xs), b = Math.max(...xs), d = Math.min(...ys), e = Math.max(...ys), s = Math.min(24, 146 / (b - a + 1), 118 / (e - d + 1)), h = s * .72, ox = 148 - (b - a + 1) * s, oy = 2;
  const IC = { start: ['shop', '#6fd8b8'], event: ZI.event, puzzle: ZI.puzzle, mini: ZI.mini, elite: ZI.elite, boss: ZI.boss, exit: ['gate', '#8f5cff'], secret: ['gem', '#c79cff'] }; x.imageSmoothingEnabled = false;
  for (const r of vis) { const X = Math.round(ox + (r.x - a) * s), Y = Math.round(oy + (r.y - d) * h), w = Math.round(s - 2), k = Math.round(h - 2), cur = r.i === st.cur, f = cur ? '#c98a2a' : r.d ? '#4b5568' : '#232936'; x.fillStyle = '#0c0a10'; x.fillRect(X, Y, w, k); x.fillStyle = f; x.fillRect(X + 1, Y + 1, w - 2, k - 2); x.fillStyle = cur ? '#ffe08a' : tone(f, .25); x.fillRect(X + 1, Y + 1, w - 2, 1); if (IC[r.k]) x.imageSmoothingEnabled = true, x.drawImage(icon(...IC[r.k]), X + w / 2 - 7, Y + k / 2 - 7, 14, 14); }
}
export function initIcons() { for (const [a, n, c] of [['bag', 'bag'], ['chat', 'chat'], ['emote', 'smile'], ['voice', 'mic', '#8fb4d8'], ['set', 'cog']]) $(`[data-a=${a}]`).innerHTML = ic(n, c); $('#bUse').innerHTML = ic('use', '#fff', 32) + '사용'; }
export function initQuick() { $('#quick').innerHTML = QUICK.map(q => `<button type="button" data-q="${esc(q)}">${esc(q)}</button>`).join(''); }
export { unlocked };
