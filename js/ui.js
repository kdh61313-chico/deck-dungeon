// 화면 위에 뜨는 메뉴와 HUD (HTML)
import { CLASSES, PATHS, CARDS, MODS, GEAR, ARTS, CONS, RAR, ELEM, DIFF, ASC, ZONES, CHAPTERS, ENEMIES, EMOTES, QUICK, UNLOCKS, PRICE, UPCD, xpNeed, cardDesc, statText, gearName, kioskPrice } from './data.js';
import { data, unlocked } from './save.js';
import { hero } from './sprites.js';
import { PCOL } from './render.js';
export const $ = (s, r = document) => r.querySelector(s);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const html = (el, h) => { if (el._h !== h) { const sc = el.firstElementChild?.scrollTop; el._h = h; el.innerHTML = h; el.querySelectorAll('canvas[data-h]').forEach(c => { const [k, p] = c.dataset.h.split(':'), im = hero(k, p); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); }); if (sc && el.firstElementChild) el.firstElementChild.scrollTop = sc; } };
const face = (c, p, s = 48) => `<canvas class="px" data-h="${c}:${p || ''}" style="width:${s}px;height:${s}px"></canvas>`;
export const S = { panel: null, tab: 0, st: null, me: null, my: null, host: false, mode: 'story', diff: 'normal', asc: 0, voice: false, got: null };
let tt; export function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2600); }
export function log(m) { const d = document.createElement('div'); if (m.kind === 'chat') { const b = document.createElement('b'); b.style.color = PCOL[m.i]; b.textContent = m.name + ': '; d.append(b, m.text); } else { d.className = 'sys'; d.textContent = m.text; } const L = $('#log'); L.append(d); while (L.children.length > 6) L.firstChild.remove(); setTimeout(() => { d.style.opacity = 0; setTimeout(() => d.remove(), 700); }, 8000); }

export function title(code, run) {
  html($('#screen'), `<div class="title"><div class="heroes">${['w', 'a', 'm', 'h'].map(c => face(c, '', 56)).join('')}</div><h1>덱 던전</h1><p>카드를 모아 던전을 돌파하는 협동 로그라이트<br>베타 버전</p><div class="box">
  <label>내 이름<input id="name" maxlength="10" value="${esc(data.name)}" placeholder="친구들에게 보일 이름"></label>
  ${code ? `<button class="go" data-t="join">방 ${esc(code)}에 들어가기</button>` : ''}<button class="${code ? '' : 'go'}" data-t="host">친구와 할 방 만들기</button>
  <div class="row"><input id="code" maxlength="5" placeholder="방 코드 5자리" value="${esc(code || '')}" autocapitalize="characters" autocomplete="off" aria-label="방 코드"><button data-t="join">코드로 들어가기</button></div>
  <button data-t="solo">혼자 하기</button>${run ? `<button data-t="cont">저장된 판 이어하기 (${run})</button>` : ''}<button data-t="help">조작법과 규칙</button></div>
  <p>해금 ${data.lv}/${UNLOCKS.length} · 클리어 ${data.wins}회${data.best ? ` · 무한 모드 ${data.best}웨이브` : ''}</p></div>`);
}
export function busy(t) { html($('#screen'), `<div class="title"><h1>덱 던전</h1><p>${esc(t)}</p><div class="box"><button data-t="cancel">취소</button></div></div>`); }
export function lobby(solo) {
  const st = S.st, my = st.ps.find(p => p.i === S.my); if (!my) return; const need = st.ps.filter(p => p.i !== S.my && !p.ready && p.on).length;
  html($('#screen'), `<div class="lobby box"><div class="code"><h2>${solo ? '혼자 하기' : '대기실'}</h2>${solo ? '' : `<b>${esc(S.code)}</b><button data-t="copy">초대 링크 복사</button>`}<button data-t="leave" style="margin-left:auto">나가기</button></div>
  <div class="seats">${[0, 1, 2, 3].map(i => { const p = st.ps.find(p => p.i === i); return p ? `<div class="seat" style="--c:${PCOL[i]}">${face(p.cls)}<b>${esc(p.name)}</b>${CLASSES[p.cls].name}<br><span class="ok">${i === 0 && !solo ? '방장' : p.ready ? '준비 완료' : '&nbsp;'}</span></div>` : `<div class="seat">${solo ? '' : '<br>빈자리'}</div>`; }).join('')}</div>
  <h3 style="margin:0">직업 고르기</h3><div class="classes">${Object.entries(CLASSES).map(([k, c]) => `<button data-c="${k}" class="${my.cls === k ? 'sel' : ''}">${face(k)}<b style="color:${c.color}">${c.name}</b><small>${c.desc}<br>회피: ${c.dodge}</small></button>`).join('')}</div>
  ${S.host ? `<div class="opts"><label>모드<select id="mode"><option value="story">모험 (챕터 3개)</option><option value="endless" ${data.wins ? '' : 'disabled'} ${S.mode === 'endless' ? 'selected' : ''}>무한 모드${data.wins ? '' : ' (첫 클리어 뒤 열림)'}</option></select></label>
  <label>난이도<select id="diff">${Object.entries(DIFF).map(([k, d]) => `<option value="${k}" ${S.diff === k ? 'selected' : ''}>${d.name}${k === 'hard' ? ' (친구 공격에도 피해)' : ''}</option>`).join('')}</select></label>
  <label>고난도 단계<select id="asc">${ASC.slice(0, data.asc + 1).map((a, i) => `<option value="${i}" ${S.asc === i ? 'selected' : ''}>${i}단계: ${a}</option>`).join('')}</select></label></div><button class="go" data-t="start" ${need ? 'disabled' : ''}>${need ? `${need}명의 준비를 기다리는 중` : '출발!'}</button>` : `<button class="go" data-t="ready">${my.ready ? '준비 취소' : '준비 완료'}</button><p style="margin:0;color:var(--dim);text-align:center">모두 준비하면 방장이 시작해요.</p>`}</div>`);
}
export function vote() {
  const v = S.st.votes, mine = v.by[S.my];
  html($('#screen'), `<div class="vote"><h2>다음 구역을 골라 주세요</h2><p style="margin:0;color:var(--dim)">가장 많은 표를 받은 곳으로 함께 이동해요. 동점이면 무작위예요.</p><div class="opts">${v.opts.map((o, i) => `<button data-v="${i}" class="${mine === i ? 'sel' : ''}"><em>${ZONES[o][2]}</em><b>${ZONES[o][0]}</b><small>${ZONES[o][1]}</small><span class="dots">${Object.entries(v.by).filter(([, x]) => x === i).map(([p]) => `<i style="background:${PCOL[p]}"></i>`).join('')}</span></button>`).join('')}</div></div>`);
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
const cardH = (id, lv, attr = '', extra = '') => { const c = CARDS[id], e = ELEM[c.elem]; return `<button class="card" ${attr} style="--e:${c.curse ? '#a05ad0' : e[1]}"><span class="c">${c.cost}</span><b>${c.name}${lv ? ' +' + lv : ''}</b><small>${cardDesc(id, lv)}</small>${extra}</button>`; };
let pendId = 0, pendAt = 0;
export function pend() {
  const q = S.me?.pend, el = $('#pend'), show = q && S.st?.phase === 'play' && !(S.st.room.lock && S.st.room.kind !== 'mini') && S.panel !== 'kiosk'; el.hidden = !show; if (!show) { return; }
  if (q.id !== pendId) { pendId = q.id; pendAt = performance.now(); }
  const cls = S.me.cls, opt = (o, i) => o.c ? cardH(o.c, o.lv, `data-p="${i}"`, `<i>${ownName(CARDS[o.c])} · ${ELEM[CARDS[o.c].elem][0]} · 쿨타임 ${CARDS[o.c].cd}초</i>`) : o.m ? `<button class="card" data-p="${i}" style="--e:#ff9ad0"><b>${MODS[o.m].name}</b><small>${MODS[o.m].desc}</small><i>개조 카드 · 무기 슬롯에 장착</i></button>` : o.a ? `<button class="card" data-p="${i}" style="--e:#ffd35c"><b>${ARTS[o.a].name}</b><small>${ARTS[o.a].desc}</small><i>아티팩트 · 이번 판 내내 유지</i></button>` : `<button class="card" data-p="${i}" style="--e:#ffe95c">${face(cls, o.path)}<b>${PATHS[o.path].name}</b><small>${PATHS[o.path].desc}<br>${statText(Object.fromEntries(Object.entries(PATHS[o.path].stat).filter(([k]) => !['rage', 'ls', 'react', 'summon', 'buffdur'].includes(k))))}</small><i>첫 카드: ${CARDS[PATHS[o.path].cards[0]].name}<br>궁극 카드: ${CARDS[PATHS[o.path].ult].name}</i></button>`;
  html(el, `<div class="pendbox box"><h2>${esc(q.title)}</h2>${q.text ? `<p>${esc(q.text)}</p>` : ''}${q.kind === 'event' ? `<div class="ev">${q.opts.map((o, i) => `<button data-p="${i}">${esc(o.text)}</button>`).join('')}</div>` : `<div class="pick">${q.opts.map(opt).join('')}</div>`}${q.skip ? `<button data-p="-1">${q.skip}</button>` : ''}</div>`);
}
export const pendReady = () => performance.now() - pendAt > 450;

export function panel() {
  const el = $('#panel'), k = S.panel; el.hidden = !k; if (!k) return; const m = S.me, st = S.st, head = (t, r = '') => `<header><h2>${t}</h2>${r}<button data-x="1">닫기</button></header>`;
  if (k === 'emote') return html(el, `<div class="box emo">${EMOTES.map((e, i) => `<button data-em="${i}">${e}</button>`).join('')}</div>`);
  if (k === 'help') return html(el, `<div class="panel box">${head('조작법과 규칙')}<h3>PC</h3><dl class="keys"><dt>WASD, 방향키</dt><dd>이동</dd><dt>마우스 왼쪽</dt><dd>조준하고 기본 공격</dd><dt>1, 2, 3, 4</dt><dd>손에 든 카드 사용</dd><dt>스페이스, 마우스 오른쪽</dt><dd>직업별 회피</dd><dt>Q, R</dt><dd>소모품 사용</dd><dt>E</dt><dd>키오스크, 포털 등 사용</dd><dt>Tab</dt><dd>덱과 장비 보기</dd><dt>Enter / T / G</dt><dd>채팅 / 이모티콘 / 위치 핑</dd></dl><h3>모바일</h3><p>가로 화면을 추천해요. 왼쪽을 밀어 이동하고, 오른쪽을 누르면 가까운 적을 자동으로 조준해 공격해요. 밀면 그 방향으로 쏴요.</p><h3>규칙</h3><p>카드를 쓰면 마나가 들고, 같은 이름의 카드는 쿨타임을 함께 써요. 쓴 자리는 덱에서 바로 채워지고, 덱을 다 쓰면 다시 섞여요.</p><p>방을 깨면 보상을 골라요. 문으로 다음 방에 가고, 마지막 방의 포털로 다음 구역에 가요. 쓰러진 친구는 구역 첫 방의 키오스크에서 돈을 내고 살려요.</p><h3>속성 연계</h3><dl class="keys"><dt>얼음 + 강타</dt><dd>파쇄: 큰 피해</dd><dt>불 + 바람</dt><dd>확산: 주변으로 불이 번짐</dd><dt>얼음 + 번개</dt><dd>감전: 여러 적에게 번개</dd><dt>빛 + 모든 공격</dt><dd>낙인: 때린 사람이 회복</dd></dl></div>`);
  if (k === 'set') return html(el, `<div class="panel box" style="max-width:420px">${head('설정')}<label>효과음<input type="range" id="vol" min="0" max="1" step=".05" value="${data.vol}"></label><label>배경음<input type="range" id="mus" min="0" max="1" step=".05" value="${data.mus}"></label>${S.code && !S.solo ? `<div class="row"><span>방 코드 <b class="gold">${esc(S.code)}</b></span><button data-t="copy">초대 링크 복사</button></div>` : ''}<button data-t="help">조작법과 규칙</button><button data-t="leave">게임에서 나가기</button></div>`);
  if (!m) return; const pr = n => kioskPrice(n, st.asc), gi = (id, tail = '') => { const g = GEAR[id]; return `<div class="it" style="--e:${RAR[g.rar][1]}"><b>${gearName(id, m.cls)}</b><span>${RAR[g.rar][0]} ${{ w: '무기', a: '갑옷', t: '장신구' }[g.slot]}${g.slots ? ` · 개조 슬롯 ${g.slots}칸` : ''}<br>${statText(g.s) || g.desc}</span>${tail}</div>`; };
  const dead = st.ps.find(p => p.i === S.my)?.dead, send = `<h3>친구에게 돈 보내기</h3><div class="row">${st.ps.filter(p => p.i !== S.my).map(p => `<span style="color:${PCOL[p.i]}">${esc(p.name)}</span>${[10, 50].map(n => `<button data-g="${p.i}:${n}" ${m.gold < n ? 'disabled' : ''}>${n}골드</button>`).join('')}`).join('') || '<p>함께하는 친구가 없어요.</p>'}</div>`;
  if (k === 'kiosk') {
    const K = m.kiosk, b = (a, i, n, t = '구매', no) => `<button data-b="${a}" data-n="${i}" ${no || m.gold < pr(n) ? 'disabled' : ''}>${t} ${pr(n)}G</button>`, rv = st.ps.filter(p => p.dead && p.on);
    return html(el, `<div class="panel box">${head('키오스크', `<span class="gold">${m.gold}골드</span>`)}${rv.length ? `<h3>동료 부활</h3><div class="grid">${rv.map(p => `<div class="it" style="--e:${PCOL[p.i]}"><b>${esc(p.name)}</b><span>체력 60%로 돌아와요. 이용할 때마다 비싸져요.</span>${b('rev', p.i, PRICE.revive(st.revives), '부활')}</div>`).join('')}</div>` : ''}
    ${dead ? '<p>유령 상태에서는 부활만 살 수 있어요.</p>' : `<h3>아티팩트</h3><div class="grid">${K.arts.map((a, i) => a ? `<div class="it" style="--e:#ffd35c"><b>${ARTS[a].name}</b><span>${ARTS[a].desc}</span>${b('art', i, PRICE.art)}</div>` : '<div class="it"><span>품절</span></div>').join('')}</div>
    <h3>장착템 (같은 부위는 교체돼요)</h3><div class="grid">${K.gear.map((g, i) => g ? gi(g, b('gear', i, GEAR[g].price)) : '<div class="it"><span>품절</span></div>').join('')}</div>
    <h3>소모품과 뽑기</h3><div class="grid">${Object.entries(CONS).map(([c, v]) => `<div class="it"><b>${v.icon} ${v.name}</b><span>${v.desc}</span>${b('con', c, v.price, '구매', m.cons.length >= 2)}</div>`).join('')}<div class="it" style="--e:#ff7ab0"><b>🎰 랜덤 뽑기</b><span>${K.last || '꽝부터 잭팟까지, 뭐가 나올까요?'}</span>${b('gacha', 0, PRICE.gacha, '뽑기')}</div></div>
    <h3>카드 강화와 제거</h3><div class="grid">${m.deck.map((c, i) => `<div class="it" style="--e:${CARDS[c.id].curse ? '#a05ad0' : ELEM[CARDS[c.id].elem][1]}"><b>${CARDS[c.id].name}${c.lv ? ' +' + c.lv : ''}</b><span>${cardDesc(c.id, c.lv)}</span><div class="row">${CARDS[c.id].curse || c.lv > 1 ? '' : b('up', i, PRICE.up(c.lv), '강화')}${b('rm', i, PRICE.rm(K.rm), '제거', m.deck.length <= 4)}</div></div>`).join('')}</div>`}${send}</div>`);
  }
  if (k === 'bag') return html(el, `<div class="panel box">${head('덱과 장비', `<span class="gold">${m.gold}골드</span>`)}<p>${m.path ? PATHS[m.path].name + '. ' + PATHS[m.path].desc : CLASSES[m.cls].name + '. 챕터 1 보스를 잡으면 전직해요.'}</p>
    <h3>장비</h3><div class="grid">${['w', 'a', 't'].map(s => m.gear[s] ? gi(m.gear[s]) : `<div class="it"><span>${{ a: '갑옷', t: '장신구' }[s]} 없음</span></div>`).join('')}</div>
    <h3>개조 카드 (${m.mods.filter(q => q.on).length}/${m.slots}칸)</h3>${m.mods.length ? `<div class="grid">${m.mods.map((o, i) => `<div class="it" style="--e:${o.on ? '#ff9ad0' : '#5b4c82'}"><b>${MODS[o.id].name}</b><span>${MODS[o.id].desc}</span><button data-m="${i}">${o.on ? '빼기' : '끼우기'}</button></div>`).join('')}</div>` : '<p>방 보상으로 얻을 수 있어요.</p>'}
    <h3>아티팩트</h3>${m.arts.length ? `<div class="grid">${m.arts.map(a => `<div class="it" style="--e:#ffd35c"><b>${ARTS[a].name}</b><span>${ARTS[a].desc}</span></div>`).join('')}</div>` : '<p>엘리트와 보스를 잡거나 키오스크에서 살 수 있어요.</p>'}
    <h3>덱 (${m.deck.length}장)</h3><div class="grid">${m.deck.map(c => `<div class="it" style="--e:${ELEM[CARDS[c.id].elem][1]}"><b>${CARDS[c.id].name}${c.lv ? ' +' + c.lv : ''}</b><span>마나 ${CARDS[c.id].cost} · 쿨타임 ${(CARDS[c.id].cd * UPCD[c.lv]).toFixed(1)}초<br>${cardDesc(c.id, c.lv)}</span></div>`).join('')}</div>${send}</div>`);
}

// ---------- HUD ----------
let handKey = '';
export function hud(v, near) {
  const st = S.st, me = S.me, my = v.p.find(p => p[0] === S.my); if (!st || !me || !my) return; const [, , , , hp, mhp, sh, fl, mana10, dcd] = my, mana = mana10 / 10, dead = fl & 1;
  html($('#party'), st.ps.map(p => { const q = v.p.find(q => q[0] === p.i), h = q ? Math.max(0, q[4]) : 0; return `<div class="mate ${p.on ? '' : 'off'}" style="--c:${PCOL[p.i]}"><span><b>${p.voice ? '🎤' : ''}${esc(p.name)}</b>${p.on ? p.dead ? '👻' : p.wait ? '고르는 중' : h : '끊김'}</span><i><u style="width:${q ? Math.round(h / q[5] * 100) : 0}%"></u></i></div>`; }).join(''));
  const b = $('#boss'); b.hidden = !v.bo; if (v.bo) { b.children[0].textContent = ENEMIES[v.bo[0]].name; b.children[1].firstElementChild.style.width = v.bo[1] / 10 + '%'; }
  const hint = v.mg ? `${v.h || ''} ${v.mg[2] ? '준비…' : v.mg[1] + '초'}` : v.h || (dead ? '유령이 됐어요. 친구가 키오스크에서 살려줄 수 있어요. (공격 버튼: 놀래키기)' : st.room.lock || !st.rooms[st.cur]?.d ? '' : near || ''); const H = $('#hint'); if (H.textContent !== hint) H.textContent = hint;
  html($('#info'), `${st.mode === 'endless' ? `무한 모드 · ${st.wave}웨이브` : `${CHAPTERS[st.chapter].name} ${st.zone >= 3 ? '보스' : st.zone + 1 + '/3'}`}<br><b>${me.gold}골드</b>${st.shards ? ` · 🔮 ${st.shards}/3` : ''}`);
  const vit = $('#vit'), [hu, hs, ht] = vit.children[0].children, [mu, mt] = vit.children[1].children; hu.style.width = Math.max(0, hp / mhp * 100) + '%'; hs.style.width = Math.min(100, sh / mhp * 100) + '%'; ht.textContent = `${Math.max(0, hp)}${sh ? '+' + sh : ''} / ${mhp}`; mu.style.width = mana / me.mm * 100 + '%'; mt.textContent = `마나 ${Math.floor(mana)}/${me.mm}`;
  const cards = me.hand.map(i => i == null ? null : me.deck[i]), key = JSON.stringify(cards), hd = $('#hand');
  if (key !== handKey) { handKey = key; html(hd, cards.map((c, i) => c ? cardH(c.id, c.lv, `data-h="${i}"`, `<span class="k">${i + 1}</span><span class="cd"></span><span class="ct"></span>`) : '<div class="card"></div>').join('')); }
  cards.forEach((c, i) => { const el = hd.children[i]; if (!c || !el) return; const d = CARDS[c.id], cd = v.c?.[c.id] || 0; el.classList.toggle('low', mana < d.cost || !!dead); el.children[el.children.length - 2].style.height = cd ? Math.min(100, cd / (d.cd * UPCD[c.lv]) * 100) + '%' : 0; const t = cd > .05 ? cd < 1 ? cd.toFixed(1) : Math.ceil(cd) : ''; const ct = el.lastElementChild; if (ct.textContent !== String(t)) ct.textContent = t; });
  const D = $('#bDodge'), C = CLASSES[me.cls]; html(D, `<em>${{ w: '🛡️', a: '💨', m: '✨', h: '🫧' }[me.cls]}</em>${C.dodge}`); D.style.setProperty('--cd', Math.min(100, dcd / 10 / C.dodgeCd * 100) + '%');
  [0, 1].forEach(i => { const e = $('#bI' + i), c = me.cons[i]; e.hidden = !c; if (c) html(e, `<em>${CONS[c].icon}</em>${CONS[c].name.split(' ')[0]}`); }); $('#bUse').hidden = !near;
}
export function minimap() {
  const st = S.st, c = $('#mini'), x = c.getContext('2d'); x.clearRect(0, 0, 150, 90); if (st.rooms.length < 2) return; const vis = st.rooms.map((r, i) => ({ ...r, i })).filter(r => r.s || (!r.hid && st.rooms.some(q => q.s && Math.abs(q.x - r.x) + Math.abs(q.y - r.y) === 1 && r.n.length))), xs = vis.map(r => r.x), ys = vis.map(r => r.y), a = Math.min(...xs), b = Math.max(...xs), d = Math.min(...ys), e = Math.max(...ys), s = Math.min(24, 146 / (b - a + 1), 118 / (e - d + 1)), h = s * .72, ox = 148 - (b - a + 1) * s, oy = 2;
  const IC = { start: '🏪', event: '❓', puzzle: '🧩', mini: '🎲', elite: '💀', boss: '👑', exit: '🌀', secret: '🔮' };
  for (const r of vis) { const X = ox + (r.x - a) * s, Y = oy + (r.y - d) * h; x.fillStyle = '#17131f'; x.fillRect(X, Y, s - 1, h - 1); x.fillStyle = r.i === st.cur ? '#ffd35c' : r.d ? '#6b5c96' : '#3a3052'; x.fillRect(X + 1.5, Y + 1.5, s - 4, h - 4); if (IC[r.k]) { x.font = '10px sans-serif'; x.textAlign = 'center'; x.fillText(IC[r.k], X + s / 2 - .5, Y + h / 2 + 3.5); } }
}
export function initQuick() { $('#quick').innerHTML = QUICK.map(q => `<button type="button" data-q="${esc(q)}">${esc(q)}</button>`).join(''); }
export { unlocked };
