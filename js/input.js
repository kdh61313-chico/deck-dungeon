// 키보드, 마우스, 터치 입력을 한 가지 형태로 모읍니다.
import { data } from './save.js';
export const ACTS = [['up', '위로', 'KeyW'], ['down', '아래로', 'KeyS'], ['left', '왼쪽', 'KeyA'], ['right', '오른쪽', 'KeyD'], ['c0', '카드 1', 'Digit1'], ['c1', '카드 2', 'Digit2'], ['c2', '카드 3', 'Digit3'], ['c3', '카드 4', 'Digit4'], ['dodge', '회피', 'Space'], ['use', '사용', 'KeyE'], ['i0', '소모품 1', 'KeyQ'], ['i1', '소모품 2', 'KeyR'], ['grab', '들기, 던지기', 'KeyC'], ['ult', '합동 필살기', 'KeyX'], ['bag', '모험 수첩', 'Tab'], ['ping', '위치 핑', 'KeyG'], ['emote', '이모티콘', 'KeyT'], ['voice', '음성', 'KeyV']];
export const codeOf = a => data.keys[a] || ACTS.find(q => q[0] === a)[2];
export const keyName = a => { const c = codeOf(a); return ({ Space: '스페이스', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', ShiftLeft: 'Shift', ShiftRight: '오른 Shift', ControlLeft: 'Ctrl', AltLeft: 'Alt', Backquote: '`' })[c] || c.replace(/^(Key|Digit)/, '').replace('Numpad', '숫자패드 '); };
const RESV = ['Escape', 'Enter', 'F5', 'F11', 'F12', 'MetaLeft', 'MetaRight'];
export function rebind(a, code) { if (RESV.includes(code)) return false; const o = ACTS.find(q => q[0] !== a && codeOf(q[0]) === code); if (o) data.keys[o[0]] = codeOf(a); data.keys[a] = code; return true; }
export const inp = { pad: false,  mx: 0, my: 0, fire: false, sx: 0, sy: 0, touch: false, ax: 0, ay: 0, aiming: false };
export const isTouch = matchMedia('(pointer: coarse)').matches || q('touch');
function q(k) { return new URLSearchParams(location.search).has(k); }
const keys = new Set(), ARW = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
const typing = () => /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '');
const DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }, move = c => { const a = ACTS.find(q => DIR[q[0]] && codeOf(q[0]) === c); return a ? DIR[a[0]] : ACTS.some(q => codeOf(q[0]) === c) ? null : ARW[c]; };
export function setup(cv, act, playing, ui = () => false) {
  const upd = () => { let x = 0, y = 0; for (const k of keys) { const m = move(k); if (m) { x += m[0]; y += m[1]; } } inp.mx = Math.sign(x); inp.my = Math.sign(y); };
  addEventListener('keydown', e => {
    if (e.isComposing || e.defaultPrevented) return; if (e.code === 'Escape') { act('esc'); return; } if (typing()) return; if (ui() && ['Enter', 'Space'].includes(e.code) && document.activeElement?.closest?.('#panel,#pend,#modal,#screen')) return;
    if (e.code === 'Enter') { if (playing()) { e.preventDefault(); act('chat'); } return; } if (!playing()) return;
    if (move(e.code)) { keys.add(e.code); upd(); e.preventDefault(); return; } if (e.repeat) return;
    const q = ACTS.find(q => codeOf(q[0]) === e.code)?.[0], m = q ? /^c\d/.test(q) ? ['card', +q[1]] : /^i\d/.test(q) ? ['item', +q[1]] : [q] : { KeyF: ['use'], KeyI: ['bag'], KeyJ: ['fire'] }[e.code]; if (m) { e.preventDefault(); if (m[0] === 'fire') inp.fire = true; else act(...m); }
  });
  addEventListener('keyup', e => { keys.delete(e.code); if (e.code === 'KeyJ') inp.fire = false; upd(); });
  addEventListener('blur', () => { keys.clear(); upd(); inp.fire = false; });
  cv.addEventListener('mousemove', e => { inp.sx = e.clientX; inp.sy = e.clientY; });
  cv.addEventListener('mousedown', e => { if (inp.touch) return; document.activeElement?.blur?.(); inp.sx = e.clientX; inp.sy = e.clientY; if (e.button === 0) inp.fire = true; if (e.button === 2) act('dodge'); if (e.button === 1) { e.preventDefault(); act('ping'); } });
  addEventListener('mouseup', e => { if (e.button === 0) inp.fire = false; }); cv.addEventListener('contextmenu', e => e.preventDefault());
  if (!isTouch) return; inp.touch = true; document.body.classList.add('touch'); cv.addEventListener('contextmenu', e => e.preventDefault());
  const stick = (zone, base, cb) => {
    let id = null, ox = 0, oy = 0; const nub = base.firstElementChild, R = 42;
    const mv = e => { if (e.pointerId !== id) return; let x = e.clientX - ox, y = e.clientY - oy; const Z = +getComputedStyle(document.documentElement).getPropertyValue('--ui') || 1; const l = Math.hypot(x, y); if (l > R) { x *= R / l; y *= R / l; } nub.style.transform = `translate(${x / Z}px,${y / Z}px)`; cb(x / R, y / R, true); };
    zone.addEventListener('pointerdown', e => { if (id != null) return; id = e.pointerId; zone.setPointerCapture(id); const b = zone.getBoundingClientRect(); ox = e.clientX; oy = e.clientY; const Z = +getComputedStyle(document.documentElement).getPropertyValue('--ui') || 1; base.style.left = (ox - b.left) / Z + 'px'; base.style.top = (oy - b.top) / Z + 'px'; base.classList.add('on'); cb(0, 0, true); e.preventDefault(); });
    zone.addEventListener('pointermove', mv); const up = e => { if (e.pointerId !== id) return; id = null; nub.style.transform = ''; base.style.left = base.style.top = ''; base.classList.remove('on'); cb(0, 0, false); }; zone.addEventListener('pointerup', up); zone.addEventListener('pointercancel', up);
  };
  const $ = s => document.querySelector(s);
  stick($('#padL'), $('#padL .stick'), (x, y) => { const l = Math.hypot(x, y); inp.mx = l < .18 ? 0 : x; inp.my = l < .18 ? 0 : y; });
  stick($('#padR'), $('#padR .stick'), (x, y, on) => { inp.fire = on; inp.aiming = on && Math.hypot(x, y) > .25; if (inp.aiming) { inp.ax = x; inp.ay = y; } });
}
