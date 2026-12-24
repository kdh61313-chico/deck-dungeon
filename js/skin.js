// 픽셀 테두리: 창, 단추, 카드 틀을 작은 그림으로 그려 9조각으로 늘려 씁니다
import { ELEM } from './data.js';
import { tone } from './color.js';
const S = 3, make = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n * S; const x = c.getContext('2d'); f((i, j, w, h, col) => { if (col) { x.fillStyle = col; x.fillRect(i * S, j * S, w * S, h * S); } else x.clearRect(i * S, j * S, w * S, h * S); }, n); return `url(${c.toDataURL()})`; };
const ring = (r, n, k, c) => { r(k, k, n - k * 2, 1, c); r(k, n - 1 - k, n - k * 2, 1, c); r(k, k, 1, n - k * 2, c); r(n - 1 - k, k, 1, n - k * 2, c); };
// 창: 짙은 남보라 바탕, 금테 두 줄, 네 귀퉁이 장식
const panel = (fill = '#171128', gold = '#e0a83e') => make(24, (r, n) => {
  r(1, 0, n - 2, n, '#0a0716'); r(0, 1, n, n - 2, '#0a0716'); r(1, 1, n - 2, n - 2, gold); r(1, n - 2, n - 2, 1, tone(gold, -.4)); r(n - 2, 1, 1, n - 2, tone(gold, -.25)); r(2, 2, n - 4, n - 4, '#0f0a1e'); r(3, 3, n - 6, n - 6, tone(fill, .13)); r(4, 4, n - 8, n - 8, fill);
  for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const X = a ? n - 7 : 0, Y = b ? n - 7 : 0, q = (i, j, w, h, c) => r(a ? n - i - w : i, b ? n - j - h : j, w, h, c); q(0, 0, 7, 7, '#0a0716'); q(1, 1, 5, 5, gold); q(1, 1, 5, 1, tone(gold, .5)); q(1, 1, 1, 5, tone(gold, .5)); q(2, 2, 3, 3, '#5a1e2c'); q(2, 2, 2, 2, '#e4573a'); q(2, 2, 1, 1, '#ffd0a8'); q(6, 0, 1, 1, '#0a0716'); q(7, 2, 3, 1, gold); q(2, 7, 1, 3, gold); q(0, 0, 1, 1, null); }
});
const button = c => make(12, (r, n) => { r(1, 0, n - 2, n, '#0a0716'); r(0, 1, n, n - 2, '#0a0716'); r(1, 1, n - 2, n - 2, c); r(1, 1, n - 2, 1, tone(c, .45)); r(1, 2, 1, n - 5, tone(c, .2)); r(1, n - 3, n - 2, 2, tone(c, -.42)); r(1, 1, 1, 1, tone(c, .1)); r(n - 2, 1, 1, 1, tone(c, .1)); });
const card = c => make(14, (r, n) => { ring(r, n, 0, '#0a0716'); ring(r, n, 1, c); r(1, 1, n - 2, 1, tone(c, .5)); r(1, n - 2, n - 2, 1, tone(c, -.35)); ring(r, n, 2, tone(c, -.55)); for (const a of [1, n - 4]) for (const b of [1, n - 4]) { r(a, b, 3, 3, tone(c, .15)); r(a + 1, b + 1, 1, 1, '#fff6dc'); } for (const a of [0, n - 1]) for (const b of [0, n - 1]) r(a, b, 1, 1, null); });
const bar = make(10, (r, n) => { r(1, 0, n - 2, n, '#0a0716'); r(0, 1, n, n - 2, '#0a0716'); r(1, 1, n - 2, n - 2, '#c79a4a'); r(1, 1, n - 2, 1, '#ffe2a0'); r(1, n - 2, n - 2, 1, '#7a5628'); r(2, 2, n - 4, n - 4, '#0a0716'); r(3, 3, n - 6, n - 6, null); });
const slot = make(12, (r, n) => { r(1, 0, n - 2, n, '#0a0716'); r(0, 1, n, n - 2, '#0a0716'); r(1, 1, n - 2, n - 2, '#4a3c6a'); r(1, 1, n - 2, 1, '#6e5c94'); r(1, n - 2, n - 2, 1, '#2c2244'); r(2, 2, n - 4, n - 4, '#211a34'); });
export function skin() {
  const V = { panel: panel(), page: panel('#191330'), b: button('#4a3a70'), go: button('#e0502f'), gh: button('#2f2648'), ok: button('#3f9a56'), bar, slot, 'cf-ult': card('#ffd86a'), 'cf-curse': card('#8a4ab8'), 'cf-mod': card('#e07ab4'), 'cf-art': card('#e8b040') }; for (const k in ELEM) V['cf-' + k] = card(k === 'phys' ? '#a8b4cc' : ELEM[k][1]); for (const k in V) document.documentElement.style.setProperty('--f-' + k, V[k]);
}
