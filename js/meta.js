// 판과 판 사이의 성장: 마을 건물, 숙련도, 펫, 꾸미기, 업적, 오늘의 던전, 주간 의뢰
import { CLASSES, CARDS, PATHS, MODS, GEAR, ARTS, EVENTS, UNLOCKS, MUTS, PETS, PETS_RARE, ENEMIES, DAILY_DIFF, xpNeed } from './data.js';
import { SKINS, HATS } from './hero.js';
import { data, store } from './save.js';

// 건물은 능력치를 올리지 않고 선택지만 늘립니다. un: 새로 열리는 카드·장비·이벤트
export const BLD = {
  forge: { name: '대장간', prop: 'bforge', desc: '던전에 새로운 개조 카드와 장비가 나오게 해요.', lv: [[25, ['mod:echo', 'gear:w9']], [70, ['mod:golden', 'art:twin']], [150, ['mod:chaos', 'event:fusebox']]] },
  yard: { name: '훈련장', prop: 'byard', desc: '직업마다 새 카드를 배우고 시작 덱을 골라요.', lv: [[25, ['card:w11', 'card:a11', 'card:m11', 'card:h11']], [70, ['card:w12', 'card:a12', 'card:m12', 'card:h12']], [150, [], '숙련도가 50% 빨리 올라요']] },
  tavern: { name: '술집', prop: 'btavern', desc: '파티 의뢰를 받고, 던전에서 더 많은 사람을 만나요.', lv: [[25, ['event:clone', 'gear:a6']], [70, ['gear:t7'], '의뢰 보상이 1.5배가 돼요'], [150, [], '주간 의뢰가 하나 더 늘어요']] },
  den: { name: '펫 우리', prop: 'bden', desc: '알을 품어서 던전에 함께 갈 펫을 얻어요.', lv: [[15, ['event:hatchery'], '알을 살 수 있어요'], [60, [], '알이 더 빨리 깨어나요 (방 12개 → 8개)'], [130, [], '희귀한 펫이 자주 나와요']] },
  tailor: { name: '의상실', prop: 'btailor', desc: '모자와 옷, 카드 뒷면을 모아요. 능력치는 그대로예요.', lv: [[15, [], '모자를 팔아요'], [50, [], '옷과 카드 뒷면을 팔아요'], [120, [], '특별한 모자와 옷을 팔아요']] },
};
export const bl = k => data.bld[k] | 0;
const kindName = { card: '카드', path: '전직', mod: '개조', gear: '장비', art: '아티팩트', event: '이벤트' }, src = { card: CARDS, path: PATHS, mod: MODS, gear: GEAR, art: ARTS, event: EVENTS };
export const unText = u => { const [k, id] = Array.isArray(u) ? u : u.split(':'), o = src[k][id]; return `${kindName[k]} "${o.name || o.pre + ' 무기'}"`; };
export const unlocked = () => [...UNLOCKS.slice(0, data.lv).map(u => u.join(':')), ...Object.entries(BLD).flatMap(([k, b]) => b.lv.slice(0, bl(k)).flatMap(l => l[1]))];
// 잠긴 것의 여는 방법. 열려 있으면 빈 글자
export function lockText(kind, id) {
  const i = UNLOCKS.findIndex(u => u[0] === kind && u[1] === id); if (i >= 0) return i >= data.lv ? `모험가 레벨 ${i + 1}에 열려요` : '';
  for (const k in BLD) { const n = BLD[k].lv.findIndex(l => l[1].includes(`${kind}:${id}`)); if (n >= 0) return bl(k) <= n ? `${BLD[k].name} ${n + 1}단계에서 열려요` : ''; } return '';
}
// ---------- 숙련도 ----------
const mNeed = l => 60 + l * 45;
export function mastery(c) { let x = data.mast[c] | 0, l = 0; while (l < 10 && x >= mNeed(l)) x -= mNeed(l++); return { lv: l, xp: x, need: mNeed(Math.min(9, l)), full: l >= 10 }; }
export const MREW = { 2: '두 번째 시작 덱', 4: '칭호', 6: '세 번째 시작 덱', 8: '장인의 모자 (직업 공통 왕관)', 10: '전설 칭호' };
export const deckOpen = (c, i) => i === 0 || mastery(c).lv >= (i === 1 ? 2 : 6);
// ---------- 꾸미기 ----------
const HP = { party: 12, cat: 15, cap: 15, leaf: 12, bunny: 20, pot: 20, duck: 35, horn: 35, halo: 50 }, HL = { duck: 3, horn: 3, halo: 3 }, SP = { mint: 25, sakura: 25, night: 30, frost: 30, clerk: 40, lava: 45, star: 70, gold: 90 }, SL = { lava: 3, star: 3, gold: 3 };
export const BACKS = { night: { name: '밤하늘', c: ['#241c4a', '#8f6cff'], cost: 0 }, leaf: { name: '새잎', c: ['#1f4a34', '#8ef0a0'], cost: 15 }, ember: { name: '잿불', c: ['#4a1c1c', '#ff8a4a'], cost: 15 }, frost: { name: '얼음꽃', c: ['#1c3c5c', '#a4e6ff'], cost: 20 }, kiosk: { name: '키오스크 사은품', c: ['#0f4a44', '#ffc53c'], cost: 25 }, royal: { name: '황금 문장', c: ['#5a3a0c', '#ffe08a'], cost: 60 } };
export const SHOP = [...Object.keys(HATS).filter(k => HP[k]).map(k => ({ id: 'hat:' + k, name: HATS[k].name, cost: HP[k], lv: HL[k] || 1 })), ...Object.keys(SKINS).map(k => ({ id: 'skin:' + k, name: SKINS[k].name, cost: SP[k] || 40, lv: SL[k] || 2 })), ...Object.keys(BACKS).filter(k => BACKS[k].cost).map(k => ({ id: 'back:' + k, name: BACKS[k].name, cost: BACKS[k].cost, lv: 2 }))];
export const own = id => data.own.includes(id) || id === 'back:night' || (id === 'hat:crown' && Object.keys(CLASSES).some(c => mastery(c).lv >= 8));
export const look = () => (own('skin:' + data.skin) ? data.skin : '') + '.' + (own('hat:' + data.hat) ? data.hat : '');
// ---------- 업적 (채우면 룬석과 가끔 칭호) ----------
const A = (id, name, desc, k, n, gem, title) => ({ id, name, desc, k, n, gem, title });
export const ACH = [
  A('first', '첫걸음', '던전에 한 번 다녀오기', 'runs', 1, 5), A('win1', '던전 정복자', '모험을 끝까지 깨기', 'wins', 1, 20, '정복자'), A('win10', '단골손님', '모험을 10번 깨기', 'wins', 10, 60, '단골손님'), A('star', '별을 되찾은 자', '숨은 보스 잡기', 'stars', 1, 40, '별의 친구'),
  A('kill', '몬스터 사냥꾼', '적 500마리 처치', 'kills', 500, 15), A('kill2', '던전 청소부', '적 5,000마리 처치', 'kills', 5000, 50, '청소부'), A('elite', '정예 사냥꾼', '엘리트 방 15개 깨기', 'elite', 15, 20), A('curse', '저주 수집가', '저주의 방 10개 깨기', 'curse', 10, 30, '저주받은 자'),
  A('boss', '보스 킬러', '보스 15마리 잡기', 'boss', 15, 30), A('ceo', '본사 항의 방문', '키오스크 회사 사장 잡기', 'b_ceo', 1, 25, '블랙컨슈머'), A('allboss', '보스 도감 완성', '서로 다른 보스 6마리 잡기', 'bosses', 6, 50, '보스 박사'),
  A('fuse', '융합 연구원', '카드 20번 융합하기', 'fuse', 20, 25, '융합 박사'), A('set', '세트 장인', '아티팩트 세트 3개짜리를 5번 완성', 'set', 5, 25), A('cards', '손이 빠르다', '카드 2,000장 사용', 'cards', 2000, 20),
  A('rich', '던전 재벌', '한 판에서 500골드 들고 있기', 'maxgold', 500, 20, '재벌'), A('spent', '키오스크 VIP', '키오스크에서 5,000골드 쓰기', 'spent', 5000, 30, 'VIP'), A('jack', '잭팟!', '뽑기에서 잭팟 터뜨리기', 'jackpot', 1, 30, '행운아'), A('bet', '타고난 도박꾼', '내기에서 20번 따기', 'bet', 20, 20, '도박꾼'),
  A('rev', '생명의 은인', '친구를 10번 부활시키기', 'revive', 10, 25, '은인'), A('toss', '인간 투포환', '친구를 50번 던지기', 'toss', 50, 20, '투포환 선수'), A('betray', '믿을 사람 없다', '친구를 5번 배신하기', 'betray', 5, 20, '배신자'), A('mini', '미니게임 왕', '미니게임 10번 이기기', 'mini', 10, 20),
  A('reso', '운명의 만남', '공명 15번 일으키기', 'reso', 15, 30, '공명자'), A('goal', '해결사', '방 목표 60번 달성', 'goal', 60, 30, '해결사'),
  A('alt', '샛길 탐험가', '독버섯 숲과 태엽 공장의 보스 5번 처치', 'alt', 5, 35, '샛길 탐험가'),
  A('nem', '원수는 외나무다리', '숙적 5번 처치', 'nem', 5, 40, '숙적 사냥꾼'), A('bing', '빙고!', '빙고 25줄', 'bing', 25, 30, '빙고왕'),
  A('ult', '환상의 호흡', '합동 필살기 20번 쓰기', 'ult', 20, 25, '환상의 짝꿍'), A('chal', '도전 중독', '방 도전 과제 30번 성공', 'chal', 30, 30, '도전자'), A('keg', '불꽃놀이 장인', '폭발통으로 적 60마리 처치', 'keg', 60, 25, '폭발 전문가'),
  A('shard', '별 조각 탐험가', '숨은 별의 조각 9개 찾기', 'shard', 9, 30, '탐험가'), A('daily', '매일 던전 출근', '오늘의 던전 7일 도전', 'dailies', 7, 40, '개근상'), A('wave', '버티기의 달인', '무한 모드 15웨이브', 'wave', 15, 40, '버티는 자'), A('pets', '펫 대가족', '펫 5마리 모으기', 'pets', 5, 30, '펫 집사'),
];
export function stat(k) {
  if (k === 'wins') return data.wins; if (k === 'runs') return data.runs; if (k === 'stars') return data.star; if (k === 'wave') return data.best; if (k === 'pets') return Object.keys(data.pets).length; if (k === 'dailies') return data.daily.n | 0; if (k === 'bosses') return Object.keys(data.sum).filter(b => b.startsWith('b_')).length; return data.sum[k] | 0;
}
export const titles = () => [...ACH.filter(a => a.title && data.ach[a.id]).map(a => a.title), ...Object.keys(CLASSES).flatMap(c => { const l = mastery(c).lv; return [l >= 4 && `숙련된 ${CLASSES[c].name}`, l >= 10 && `전설의 ${CLASSES[c].name}`].filter(Boolean); })];
export function checkAch() { const got = []; for (const a of ACH) if (!data.ach[a.id] && stat(a.k) >= a.n) { data.ach[a.id] = 1; data.gem += a.gem; got.push(a); } if (got.length) store(); return got; }
// ---------- 오늘의 던전, 주간 의뢰 (날짜로 정해져서 친구들과 같은 내용) ----------
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const shuf = (seed, l) => { let h = hash(seed); l = [...l]; for (let i = l.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9 >>> 0; const j = h % (i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const p2 = n => String(n).padStart(2, '0');
export const today = (d = new Date()) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export function weekKey(d = new Date()) { const t = new Date(d.getFullYear(), d.getMonth(), d.getDate()); t.setDate(t.getDate() - (t.getDay() + 6) % 7); return today(t); } // 월요일에 바뀜
export const daily = (day = today()) => ({ day, diff: DAILY_DIFF, mut: shuf('day' + day, Object.keys(MUTS)).slice(0, 2) });
const Q = [['kills', '적 처치', 400, 25], ['boss', '보스 잡기', 4, 30], ['elite', '엘리트 방 깨기', 6, 25], ['curse', '저주의 방 깨기', 4, 30], ['fuse', '카드 융합', 6, 25], ['mini', '미니게임 승리', 4, 20], ['puzzle', '퍼즐 풀기', 4, 20], ['spent', '키오스크에서 골드 쓰기', 1200, 25], ['revive', '친구 부활시키기', 4, 25], ['toss', '친구 던지기', 20, 20], ['rooms', '방 깨기', 30, 25], ['ult', '합동 필살기 쓰기', 6, 25], ['goal', '방 목표 달성', 15, 25], ['nem', '숙적 처치', 1, 30], ['bing', '빙고 줄 채우기', 6, 25], ['reso', '공명 일으키기', 3, 25], ['chal', '방 도전 과제 성공', 10, 25], ['bet', '내기에서 따기', 5, 25]];
export function quests() { const w = weekKey(); if (data.week.w !== w) data.week = { w, p: {}, got: [] }; return shuf('week' + w, Q).slice(0, bl('tavern') >= 3 ? 4 : 3).map(([k, name, n, gem]) => ({ k, name, n, gem: Math.round(gem * (bl('tavern') >= 2 ? 1.5 : 1)), v: Math.min(n, data.week.p[k] | 0), got: data.week.got.includes(k) })); }
export function claim(k) { const q = quests().find(q => q.k === k); if (!q || q.got || q.v < q.n) return false; data.week.got.push(k); data.gem += q.gem; store(); return q.gem; }
// ---------- 펫 ----------
export const eggNeed = () => bl('den') >= 2 ? 8 : 12, eggCost = 20, petLv = id => data.pets[id] ? Math.min(5, 1 + Math.floor(data.pets[id].xp / 25)) : 0;
export function buyEgg() { if (bl('den') < 1 || data.gem < eggCost || data.eggs.length >= 2) return false; data.gem -= eggCost; data.eggs.push({ n: 0 }); store(); return true; }
function growPets(rooms, got) {
  if (data.pet && data.pets[data.pet]) { const a = petLv(data.pet); data.pets[data.pet].xp += rooms; if (petLv(data.pet) > a) got.push({ t: 'pet', id: data.pet, text: `${PETS[data.pet].name} ${petLv(data.pet)}단계로 성장!` }); }
  for (const e of data.eggs) e.n += rooms; for (const e of data.eggs.filter(e => e.n >= eggNeed())) {
    const rare = Math.random() < (bl('den') >= 3 ? .4 : .12), all = Object.keys(PETS), pool = all.filter(k => PETS_RARE.includes(k) === rare), fresh = pool.filter(k => !data.pets[k]), L = fresh.length ? fresh : pool, id = L[Math.random() * L.length | 0];
    if (data.pets[id]) { data.pets[id].xp += 25; data.gem += 5; got.push({ t: 'pet', id, text: `${PETS[id].name}가 또 왔어요! 성장 +25, 룬석 +5` }); } else { data.pets[id] = { xp: 0 }; data.pet ||= id; got.push({ t: 'pet', id, text: `알에서 ${PETS[id].name}가 태어났어요!` }); }
  } data.eggs = data.eggs.filter(e => e.n < eggNeed());
}
// ---------- 사기 ----------
export function build(k) { const l = BLD[k].lv[bl(k)]; if (!l || data.gem < l[0]) return false; data.gem -= l[0]; data.bld[k] = bl(k) + 1; store(); return true; }
export function buyLook(id) { const s = SHOP.find(s => s.id === id); if (!s || own(id) || data.gem < s.cost || bl('tailor') < s.lv) return false; data.gem -= s.cost; data.own.push(id); wear(id); return true; }
export function wear(id) { const [k, v] = id.split(':'); if (v && !own(id)) return; data[k] = data[k] === v && k !== 'back' ? '' : v; store(); }
export const prof = () => ({ un: unlocked(), look: look(), title: titles().includes(data.title) ? data.title : '', back: data.back || 'night', pet: data.pet, petLv: petLv(data.pet), hid: Object.keys(CLASSES).filter(c => CLASSES[c].hidden && data.hid[c]), mast: Object.fromEntries(Object.keys(CLASSES).map(c => [c, mastery(c).lv])), dk: Object.fromEntries(Object.keys(CLASSES).map(c => [c, deckOpen(c, data.dk[c] | 0) ? data.dk[c] | 0 : 0])), rec: { wins: data.wins, best: data.best, asc: data.asc, daily: data.daily.d === today() ? data.daily.best : 0, ach: Object.keys(data.ach).length } });
// ---------- 한 판이 끝난 뒤 ----------
export function reward(o, me) {
  const got = [], t = o.tally.find(t => t.i === me), c = t?.cnt || {}; data.runs++; data.xp += o.xp; data.gem += o.gem; data.hi = Math.max(data.hi, o.score);
  while (data.lv < UNLOCKS.length && data.xp >= xpNeed(data.lv)) { data.xp -= xpNeed(data.lv); const u = UNLOCKS[data.lv++]; got.push({ t: 'un', u, text: unText(u) }); }
  if (o.win) { data.wins++; if (o.mode === 'story') data.asc = Math.max(data.asc, Math.min(10, o.asc + 1)); if (o.star) data.star++; } if (o.mode === 'endless') data.best = Math.max(data.best, o.stats.wave);
  if (t) {
    const a = mastery(t.cls).lv; data.mast[t.cls] = (data.mast[t.cls] | 0) + Math.round(o.xp * (bl('yard') >= 3 ? 1.5 : 1)); const b = mastery(t.cls).lv; if (b > a) got.push({ t: 'mast', cls: t.cls, text: `${CLASSES[t.cls].name} 숙련도 ${b}${[2, 4, 6, 8, 10].filter(n => n > a && n <= b).map(n => `, ${MREW[n]}`).join('')}` });
    for (const k in c) data.sum[k] = k === 'maxgold' ? Math.max(data.sum[k] | 0, c[k]) : (data.sum[k] | 0) + c[k]; data.sum.kills = (data.sum.kills | 0) + t.kills;
    for (const k in CLASSES) { const h = CLASSES[k].hidden; if (h && !data.hid[k] && (data.sum[h.k] | 0) >= h.n) { data.hid[k] = 1; got.push({ t: 'cls', cls: k, text: `숨은 직업 "${CLASSES[k].name}" 해금!` }); } }
  }
  quests(); const wp = data.week.p; for (const [k] of Q) wp[k] = (wp[k] | 0) + (k === 'rooms' ? o.stats.rooms : k === 'boss' || k === 'elite' || k === 'curse' || k === 'puzzle' ? Math.max(0, ...o.tally.map(t => t.cnt[k] | 0)) : o.tally.reduce((a, t) => a + (k === 'kills' ? t.kills : t.cnt[k] | 0), 0)); // 파티가 함께 채움
  if (o.mode === 'daily' && o.day) { const d = data.daily, bonus = d.got !== o.day; if (d.d !== o.day) { d.d = o.day; d.best = 0; } d.best = Math.max(d.best, o.score); if (bonus) { d.got = o.day; d.n = (d.n | 0) + 1; const g = o.win ? 25 : 10; data.gem += g; got.push({ t: 'gem', text: `오늘의 던전 도전 보상 룬석 +${g}` }); } }
  growPets(o.stats.rooms, got); for (const a of checkAch()) got.push({ t: 'ach', text: `업적 "${a.name}" 룬석 +${a.gem}${a.title ? `, 칭호 "${a.title}"` : ''}` }); for (const q of quests()) if (!q.got && q.v >= q.n) { got.push({ t: 'quest', text: `주간 의뢰 완료: ${q.name}. 술집에서 받으세요` }); } store(); return got;
}
