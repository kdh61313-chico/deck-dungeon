// 게임패드와 키보드로 메뉴 고르기 (가장 가까운 단추로 이동)
import { inp } from './input.js';
const $ = s => document.querySelector(s), body = document.body, vis = e => e.offsetParent && !e.closest('[hidden]');
export const rootEl = () => ['#modal', '#pend', '#panel'].map($).find(e => e && !e.hidden && e.children.length) || ($('#screen').children.length && !$('#screen .lobby') ? $('#screen') : null);
const list = r => [...r.querySelectorAll('button:not(:disabled):not([tabindex="-1"]),input,textarea,summary')].filter(vis);
export function focusFirst(r = rootEl()) { if (!r) return; const L = list(r), e = L.find(b => b.classList.contains('go') && !b.closest('.top')) || L.find(b => !b.dataset.x && !b.closest('.tabs') && !b.closest('.top')) || L[0]; e?.focus({ preventScroll: false }); }
export function nav(dx, dy) {
  const r = rootEl(); if (!r) return false; body.classList.add('keynav'); const c = document.activeElement; if (!r.contains(c) || !vis(c)) { focusFirst(r); return true; }
  if (c.type === 'range' && dx) { c.value = Math.max(0, Math.min(1, +c.value + dx * .05)); c.dispatchEvent(new Event('input', { bubbles: true })); return true; }
  const a = c.getBoundingClientRect(); let b = null, bs = 1e9; for (const e of list(r)) { if (e === c) continue; const q = e.getBoundingClientRect(), gx = dx ? dx > 0 ? q.left - a.right : a.left - q.right : 0, gy = dy ? dy > 0 ? q.top - a.bottom : a.top - q.bottom : 0, cx = (q.left + q.right - a.left - a.right) / 2, cy = (q.top + q.bottom - a.top - a.bottom) / 2; if (dx && (cx * dx < 4 || gx < -Math.min(a.width, q.width) * .5) || dy && (cy * dy < 4 || gy < -Math.min(a.height, q.height) * .5)) continue; const off = dx ? Math.max(0, Math.max(q.top - a.bottom, a.top - q.bottom)) * 4 + Math.abs(cy) * .4 : Math.max(0, Math.max(q.left - a.right, a.left - q.right)) * 2.4 + Math.abs(cx) * .3, s = Math.max(0, dx ? gx : gy) + off; if (s < bs) { bs = s; b = e; } }
  if (b) { b.focus(); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } return true;
}
export const GLYPH = { c0: 'X', c1: 'Y', c2: 'B', c3: 'RB', dodge: 'A', use: 'LB', bag: 'VIEW', menu: 'MENU', i0: '↑', i1: '→', grab: '←', fire: 'RT', ult: 'LT' };
let was = [], rep = 0, ax = '', last = null; const dead = v => Math.abs(v) < .22 ? 0 : (v - Math.sign(v) * .22) / .78;
export function rumble(s = .5, ms = 120) { if (!inp.pad || !last) return; try { last.vibrationActuator?.playEffect('dual-rumble', { duration: ms, strongMagnitude: s, weakMagnitude: s * .7 }); } catch { } }
export function tick(now, { game, town, act, click, tab, back, any }) {
  const g = [...(navigator.getGamepads?.() || [])].find(p => p?.connected && p.buttons.length > 9); if (!g) { if (inp.pad) set(false); return; } last = g;
  const B = g.buttons.map(b => b.pressed || b.value > .4), hit = i => B[i] && !was[i], lx = dead(g.axes[0] || 0), ly = dead(g.axes[1] || 0), rx = dead(g.axes[2] || 0), ry = dead(g.axes[3] || 0), used = B.some(Boolean) || lx || ly || rx || ry; if (used && !inp.pad) set(true); if (!inp.pad) { was = B; return; } if (B.some((b, i) => b && !was[i]) && any()) { was = B; return; }
  const ui = rootEl(); if (ui) {
    inp.mx = inp.my = 0; inp.fire = inp.aiming = false; if (!ui.contains(document.activeElement)) focusFirst(ui); const dx = B[15] || lx > .5 ? 1 : B[14] || lx < -.5 ? -1 : 0, dy = B[13] || ly > .5 ? 1 : B[12] || ly < -.5 ? -1 : 0, k = dx + ',' + dy; if ((dx || dy) && (k !== ax || now > rep)) { nav(dy ? 0 : dx, dy); rep = now + (k !== ax ? 340 : 110); } ax = k;
    if (Math.abs(ry) > .1) { const s = ui.querySelector('[data-scroll]') || ui; s.scrollTop += ry * 14; } if (hit(0)) { const e = document.activeElement; if (ui.contains(e)) click(e); } if (hit(1)) back(); if (hit(4)) tab(-1, 0); if (hit(5)) tab(1, 0); if (hit(6)) tab(-1, 1); if (hit(7)) tab(1, 1); if (hit(9)) back(); if (hit(8)) act('bag');
  } else if (game) {
    inp.mx = lx; inp.my = ly; inp.aiming = Math.hypot(rx, ry) > .3; if (inp.aiming) { inp.ax = rx; inp.ay = ry; } inp.fire = !!B[7];
    if (hit(0)) act(town ? 'use' : 'dodge'); if (hit(6)) act(town ? 'use' : 'ult'); if (hit(4)) act(town ? 'class-' : 'use'); if (hit(5) && town) act('class+'); if (town) { if (hit(3)) act('gate'); if (hit(2)) act('hero'); } else [2, 3, 1, 5].forEach((b, i) => hit(b) && act('card', i));
    if (hit(12)) act('item', 0); if (hit(15)) act('item', 1); if (hit(14)) act('grab'); if (hit(13) || hit(11)) act('ping'); if (hit(10)) act('emote'); if (hit(8)) act('bag'); if (hit(9)) act('esc');
  } was = B;
}
export function set(on) { if (inp.pad === on) return; inp.pad = on; body.classList.toggle('pad', on); body.classList.toggle('keynav', on); if (!on) { inp.mx = inp.my = 0; inp.fire = inp.aiming = false; } }
addEventListener('mousemove', e => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 3) { set(false); body.classList.remove('keynav'); } });
