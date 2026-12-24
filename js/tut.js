// 첫 판 훈련과, 처음 만나는 방에서 한 번만 나오는 안내
import { data, store } from './save.js';
import { inp, keyName } from './input.js';
import { GLYPH } from './pad.js';
import { play } from './audio.js';
import { at } from './uifx.js';
const $ = s => document.querySelector(s), key = (...a) => a.map(k => `<kbd>${inp.pad ? GLYPH[k] || k : keyName(k)}</kbd>`).join('');
const STEP = [
  ['움직여 보세요', () => inp.touch ? '화면 왼쪽을 밀어요' : inp.pad ? '<kbd>왼쪽 스틱</kbd>' : key('up', 'left', 'down', 'right')], ['기본 공격을 해 보세요', () => inp.touch ? '화면 오른쪽을 눌러요' : inp.pad ? '<kbd>RT</kbd> 오른쪽 스틱으로 조준' : '<kbd>마우스 왼쪽</kbd> 누르고 있으면 계속'],
  ['위험하면 피하세요', () => inp.touch ? '아래쪽 회피 단추' : key('dodge')], ['문을 골라 들어가세요', () => '보상이 그려진 문 앞에 서요'], ['카드를 써서 싸우세요', () => inp.touch ? '아래 카드를 눌러요' : key('c0', 'c1', 'c2', 'c3') + ' 마나가 들어요'], ['방의 적을 모두 쓰러뜨리세요', () => '보상 카드는 셋 중 하나만!'], ['모험 수첩을 펼쳐 보세요', () => inp.touch ? '오른쪽 위 카드 단추' : key('bag') + ' 덱과 지도를 볼 수 있어요'],
];
const TIP = { shop: '키오스크가 있는 방이에요. 아티팩트를 사고, 약한 카드는 빼서 덱을 다듬어 보세요.', forge: '모루에서 카드 두 장을 한 장으로 합칠 수 있어요. 첫 이용은 무료예요.', elite: '강한 적이 나와요. 이기면 아티팩트를 얻어요!', curse: '저주를 받을수록 돈과 룬석이 25%씩 늘어요. 감당할 수 있을 만큼만!', casino: '돈을 걸고 친구와 겨뤄 보세요. 잃어도 책임은 안 져요.', puzzle: '발판을 다 같이 밟아야 해요. 숫자나 순서를 잘 보세요.', rest: '모닥불에서 쉬어 가세요. 체력을 회복할 수 있어요.', event: '선택에 따라 이득도, 손해도 볼 수 있어요. 글을 잘 읽어 보세요.', mini: '친구끼리 겨루는 놀이방이에요. 이기면 돈을 더 받아요.', camp: '보스 바로 앞이에요. 정비를 마치고 들어가세요.', boss: '바닥의 붉은 표시는 곧 공격이 떨어질 자리예요. 회피를 아끼지 마세요!' };
let n = -1, prog = 0, tm = 0, zone = '';
const box = () => $('#quest'), show = (h, c) => { const b = box(); b.innerHTML = h; b.className = ''; void b.offsetWidth; b.className = 'on ' + c; };
const paint = () => { const [t, d] = STEP[n]; show(`<small>훈련 ${n + 1}/${STEP.length}</small><b>${t}</b><p>${d()}</p><i><u></u></i><button class="qs" data-tutskip="1">훈련 건너뛰기</button>`, 'tut'); };
export const start = () => { n = -1; zone = ''; if (!data.tut) { n = 0; prog = 0; setTimeout(() => n >= 0 && paint(), 2600); } };
export function skip() { n = -1; data.tut = 1; store(); box().className = ''; }
export const stop = () => { n = -1; clearTimeout(tm); if (box()) box().className = ''; };
function done() { play('step'); const b = box(); b.classList.add('ok'); at(b, '#7df09a', 22); n++; prog = 0; if (n >= STEP.length) { n = -1; data.tut = 1; data.gem += 5; store(); setTimeout(() => { show('<small>훈련 완료</small><b>이제 진짜 모험가예요!</b><p>축하 선물로 룬석 5개를 받았어요.</p>', 'tip'); play('win'); setTimeout(stop, 4200); }, 700); } else setTimeout(() => n >= 0 && paint(), 620); }
const add = v => { if (prog >= 1) return; prog += v; const u = $('#quest u'); if (u) u.style.width = Math.min(100, prog * 100) + '%'; if (prog >= 1) { prog = 1; done(); } };
export function tick(dt, moving, st) { if (n < 0 || !box().classList.contains('on') || box().classList.contains('ok')) return; if (n === 0 && moving) add(dt / 1.1); if (n === 1 && inp.fire) add(dt / 1); if (n === 3 && st.zone > 0 && st.rtype !== 'start') add(1); if (n === 5 && !st.room.lock && st.rtype !== 'start') add(1); }
export function did(k) { if (n < 0 || box().classList.contains('ok')) return; if (n === 2 && k === 'dodge') add(1); if (n === 4 && k === 'card') add(.5); if (n === 6 && k === 'bag') add(1); }
export function room(st) { const k = st.chapter + ':' + st.zone + st.rtype; if (k === zone) return; zone = k; if (n >= 0 || !TIP[st.rtype] || data.tip[st.rtype]) return; data.tip[st.rtype] = 1; store(); clearTimeout(tm); tm = setTimeout(() => { if (n >= 0) return; show(`<small>처음 만나는 방</small><p>${TIP[st.rtype]}</p>`, 'tip'); play('open'); tm = setTimeout(() => { if (n < 0) box().className = ''; }, 7500); }, st.rtype === 'boss' ? 3200 : 1500); }
