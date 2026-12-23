// 키보드, 마우스, 터치 입력을 한 가지 형태로 모읍니다.
export const inp = { mx: 0, my: 0, fire: false, sx: 0, sy: 0, touch: false, ax: 0, ay: 0, aiming: false };
export const isTouch = matchMedia('(pointer: coarse)').matches || q('touch');
function q(k) { return new URLSearchParams(location.search).has(k); }
const keys = new Set(), MOVE = { KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
const typing = () => /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '');
export function setup(cv, act, playing) {
  const upd = () => { let x = 0, y = 0; for (const k of keys) if (MOVE[k]) { x += MOVE[k][0]; y += MOVE[k][1]; } inp.mx = Math.sign(x); inp.my = Math.sign(y); };
  addEventListener('keydown', e => {
    if (e.isComposing) return; if (e.code === 'Escape') { act('esc'); return; } if (typing()) return;
    if (e.code === 'Enter') { if (playing()) { e.preventDefault(); act('chat'); } return; } if (!playing()) return;
    if (MOVE[e.code]) { keys.add(e.code); upd(); e.preventDefault(); return; } if (e.repeat) return;
    const m = { Space: ['dodge'], Digit1: ['card', 0], Digit2: ['card', 1], Digit3: ['card', 2], Digit4: ['card', 3], KeyQ: ['item', 0], KeyR: ['item', 1], KeyE: ['use'], KeyF: ['use'], Tab: ['bag'], KeyI: ['bag'], KeyG: ['ping'], KeyT: ['emote'], KeyV: ['voice'], KeyC: ['grab'], KeyJ: ['fire'] }[e.code]; if (m) { e.preventDefault(); if (m[0] === 'fire') inp.fire = true; else act(...m); }
  });
  addEventListener('keyup', e => { keys.delete(e.code); if (e.code === 'KeyJ') inp.fire = false; upd(); });
  addEventListener('blur', () => { keys.clear(); upd(); inp.fire = false; });
  cv.addEventListener('mousemove', e => { inp.sx = e.clientX; inp.sy = e.clientY; });
  cv.addEventListener('mousedown', e => { if (inp.touch) return; document.activeElement?.blur?.(); inp.sx = e.clientX; inp.sy = e.clientY; if (e.button === 0) inp.fire = true; if (e.button === 2) act('dodge'); if (e.button === 1) { e.preventDefault(); act('ping'); } });
  addEventListener('mouseup', e => { if (e.button === 0) inp.fire = false; }); cv.addEventListener('contextmenu', e => e.preventDefault());
  if (!isTouch) return; inp.touch = true; document.body.classList.add('touch'); cv.addEventListener('contextmenu', e => e.preventDefault());
  const stick = (zone, base, cb) => {
    let id = null, ox = 0, oy = 0; const nub = base.firstElementChild, R = 42;
    const mv = e => { if (e.pointerId !== id) return; let x = e.clientX - ox, y = e.clientY - oy; const l = Math.hypot(x, y); if (l > R) { x *= R / l; y *= R / l; } nub.style.transform = `translate(${x}px,${y}px)`; cb(x / R, y / R, true); };
    zone.addEventListener('pointerdown', e => { if (id != null) return; id = e.pointerId; zone.setPointerCapture(id); const b = zone.getBoundingClientRect(); ox = e.clientX; oy = e.clientY; base.style.left = ox - b.left + 'px'; base.style.top = oy - b.top + 'px'; base.classList.add('on'); cb(0, 0, true); e.preventDefault(); });
    zone.addEventListener('pointermove', mv); const up = e => { if (e.pointerId !== id) return; id = null; nub.style.transform = ''; base.style.left = base.style.top = ''; base.classList.remove('on'); cb(0, 0, false); }; zone.addEventListener('pointerup', up); zone.addEventListener('pointercancel', up);
  };
  const $ = s => document.querySelector(s);
  stick($('#padL'), $('#padL .stick'), (x, y) => { const l = Math.hypot(x, y); inp.mx = l < .18 ? 0 : x; inp.my = l < .18 ? 0 : y; });
  stick($('#padR'), $('#padR .stick'), (x, y, on) => { inp.fire = on; inp.aiming = on && Math.hypot(x, y) > .25; if (inp.aiming) { inp.ax = x; inp.ay = y; } });
}
