// 사람 모양 뼈대와 무기. 하체(L)와 상체(U)를 따로 구워서 걷기와 공격이 함께 자연스럽게 이어집니다.
import { Model } from './model.js';
const sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2;
export const SK = '#ffcf9f', DK = '#241a2c', ST = '#d2ddf2', GD = '#ffc53c', WD = '#a0622f';
export const pol = (a, r, u) => [cos(a) * r, sin(a) * r, u];
export const STRIDE = 7; // 발이 앞뒤로 뻗는 거리. 한 걸음 주기에 STRIDE*4만큼 나아가야 발이 미끄러지지 않음
// 디딘 발은 일정한 속도로 뒤로 밀리고, 든 발은 빠르게 앞으로 나감 → [앞뒤, 높이, 든 정도]
export const gait = (w, A = STRIDE) => { const u = ((w / TAU) % 1 + 1) % 1; if (u < .5) return [A * (1 - 4 * u), 0, 0]; const k = (u - .5) * 2, e = k * k * (3 - 2 * k), l = sin(k * PI); return [A * (2 * e - 1), l * 3.8, l]; };
export const bobAt = w => Math.abs(sin(w)) * 1.7;
// o: w 걷기 위상, t 숨쉬기, tw 몸통 회전, le 숙이기, ro 기울이기, rh·lh 손, lu 내딛기(-1~1), yv 도는 방향, part 'L'|'U'
export function hum(m, P, o) {
  const w = o.w, mv = w != null, L = o.part !== 'U', U = o.part !== 'L', sq = (o.sq || 0) * 2, h = 6.8 - sq * .7 + (o.part ? 0 : mv ? bobAt(w) : sin(o.t || 0) * .3), lr = P.lr || 1.75, A = P.stride || STRIDE;
  const back = sin(o.yaw ?? 1) < -.12, tw = (o.tw || 0) + (mv ? cos(w) * .3 : 0), tilt = [tw, (o.le || 0) + (mv ? .17 : 0), (o.ro || 0) + (mv ? sin(w) * .05 : 0)];
  if (L) m.in([0, 0, 0], [(o.ly || 0) + (o.lu ? (o.dir || 1) * .15 : 0), 0, 0], m => {
    const foot = s => { if (mv) return gait(w + (s > 0 ? 0 : PI), A); if (o.lu) { const f = s * (o.dir === -1 ? 1 : -1); return [f * 5.4 * o.lu + .4, 0, 0]; } if (o.air) return [s * 2.4 - 1, 2.6 + s, .6]; return [s * .7 + .2, 0, 0]; };
    if (!P.robe) for (const s of [-1, 1]) { const [ff, fu, li] = foot(s), r = s * (2.1 + (o.lu ? .9 : 0)), bk = Math.min(0, ff), k = [ff * .52 + 1.3 + li * 2.4, r, 3.9 - sq * .3 + fu * .7], f = [ff - li * 1.4, r, 1.5 + fu]; m.L([0, s * 1.9, h], k, lr, lr * .88, P.leg).L(k, f, lr * .9, lr * .8, P.boot); m.in(f, [0, li * .7 - bk * .05, 0], m => m.E([1.1, 0, -.4 - bk * .06], [2.5, 1.65, 1.35], P.boot)); }
    else { const g = foot(1), q = foot(-1), sw = mv ? (g[0] + q[0]) * .1 : 0, sd = mv ? sin(w) : 0, sp = mv ? .5 : 0; const bt = k => [(mv ? -k * 1.7 : 0) + sw * k + (o.lu || 0) * k, sd * .8 * k, h + 1.4 - k * (h + .9)]; m.N(bt(0), bt(.72), 2.7, 4.3 + sp, P.c, 0, .92).N(bt(.72), bt(.86), 4.4 + sp, 4.8 + sp, P.c2, 0, .92).N(bt(.86), bt(1), 4.9 + sp, 5.2 + sp, P.trim, 0, .92); m.B([bt(.4)[0] + 3.1, bt(.4)[1], h - 2], [2.4, .8, .4], P.trim, [.32, 0, -1]); for (const [s, f] of [[1, g], [-1, q]]) m.E([f[0] * .75 + 1.4, s * 1.9, 1 + f[1] * .5], [2.4, 1.6, 1.2], P.boot); }
  });
  const cape = m => { let pv; const lag = o.yv || 0, wv = mv ? w * 2 : o.t || 0; for (let i = 0; i < 9; i++) { const q = sin(wv - i * .62) * i * (mv ? .13 : .08), at = [-2.8 - i * (mv ? .72 : .3) - q - (o.lu ? i * .25 : 0), q * .4 - lag * i * i * .09 - (o.tw || 0) * i * .4, 7.6 - i * (mv ? 1.12 : 1.38)]; if (i) m.B([(at[0] + pv[0]) / 2, (at[1] + pv[1]) / 2, (at[2] + pv[2]) / 2], [Math.hypot(at[0] - pv[0], at[2] - pv[2]) / 2 + .35, 3 + i * .24, .45], i === 8 ? P.trim : P.cape, [at[0] - pv[0], 0, at[2] - pv[2]]); pv = at; } };
  if (P.cape && (o.part ? back === U : 1)) m.in([0, 0, h], tilt, cape);
  if (U) m.in([0, 0, h], tilt, m => {
    m.E([0, 0, .6], [2.7, 3.1, 2], P.robe ? P.c : P.leg).E([0, 0, 4.4], [2.8, 3.7, 3.7], P.c).E([.5, 0, 5], [2.75, 2.3, 3], P.c2 || P.c).E([0, 0, 1.7], [3.1, 3.5, .85], P.trim).E([2.9, 0, 1.7], [.7, .9, .9], GD);
    P.back?.(m, o); const R = o.rh || [2.5, 5, 1.5], Lh = o.lh || [2.5, -5, 1.5], ar = P.ar || 1.35;
    for (const [s, q] of [[1, R], [-1, Lh]]) { const a = [0, s * 3.9, 6.5 + (o.sh || 0)], d = Math.hypot(q[0] - a[0], q[1] - a[1], q[2] - a[2]), b = Math.max(.3, 2.6 - d * .22), e = [(a[0] + q[0]) / 2 - b * .8, (a[1] + q[1]) / 2 + s * b * .7, (a[2] + q[2]) / 2 - b * .7]; m.L(a, e, ar * 1.12, ar, P.slv || P.c).L(e, q, ar, ar * .9, P.arm || P.slv || P.c).E(q, ar * 1.15, P.glove || SK); if (P.pad) m.E([a[0], a[1] + s * .4, a[2] + .6], [2.1, 2, 1.7], P.pad); }
    m.in([.7 + (mv ? cos(w * 2) * .25 : 0), 0, 11.4], [-tw * .8 + (o.hy || 0), -tilt[1] * .75 + (o.nod || 0), -tilt[2] * .6], m => { P.head(m, o); P.hat?.(m); }); o.wr?.(m, R); o.wl?.(m, Lh);
  }); return m;
}
export const face = (m, c = SK, e = DK, r = 4, bl) => { m.E([0, 0, 0], [r, r * .97, r], c); for (const s of [-1, 1]) if (bl) m.E([r * .93, s * r * .4, -.1], [.5, .95, .35], e); else m.E([r * .9, s * r * .4, -.1], [.6, .68, 1.15], e).E([r * .9 + .5, s * r * .4 - .25, .5], [.3, .35, .4], '#fff', null, 1); };
// ---------- 무기 ----------
const on = (h, d) => { const l = Math.hypot(...d), u = d.map(v => v / l); return k => [h[0] + u[0] * k, h[1] + u[1] * k, h[2] + u[2] * k]; };
export const sword = (d, n = 15, c = '#e6effe', g) => (m, h) => { const at = on(h, d); m.L(at(-2.5), at(1.6), .7, .7, WD).E(at(-3), 1, GD).E(at(2), [.8, 3, 1.1], GD, d); for (let i = 0; i < 6; i++) m.E(at(3 + (n - 3) * (i + .5) / 6), [(n - 3) / 9, i === 5 ? .95 : 1.45, .55], i % 2 && g ? g : c, d, g && 1); m.E(at(n + .6), [1.8, .7, .4], c, d, g && 1); };
export const axe = d => (m, h) => { const at = on(h, d), l = Math.hypot(...d); m.L(at(-3), at(13), .8, .8, WD); const a = at(11), up = Math.abs(d[2] / l) > .7 ? [1, 0, 0] : [0, 0, 1]; for (const s of [-1, 1]) m.E([a[0] + up[0] * s * 2.6, a[1], a[2] + up[2] * s * 2.6], [3.2, .8, 2.6], ST, d).E([a[0] + up[0] * s * 4.4, a[1], a[2] + up[2] * s * 4.4], [3.4, .5, 1.2], '#ff7a5a', d); };
export const bow = (pull, c = '#b86c32', big = 1) => (m, h) => { for (let i = -6; i <= 6; i++) { const a = i / 6 * 1.15; m.E([h[0] - 7 * big + cos(a) * 7.6 * big, h[1], h[2] + sin(a) * 8.4 * big], [.8, .75, .95], Math.abs(i) > 4 ? GD : c); } const t = [h[0] - 3.6 * big, h[1], 7.6 * big], g = [h[0] - 3.6 * big - Math.max(0, pull), h[1], h[2]]; for (const s of [-1, 1]) m.L([t[0], t[1], h[2] + s * t[2]], g, .3, .3, '#fff6e0'); if (pull >= 0) { m.L([g[0], h[1], h[2]], [h[0] + 4, h[1], h[2]], .35, .35, '#d8b888').E([h[0] + 5, h[1], h[2]], [1.5, .7, .7], '#eef4ff').E([g[0] + 1, h[1], h[2]], [1.3, .3, 1], '#ff5a4a'); } };
export const staff = (d, gem = '#c08aff', orb = 1.9) => (m, h) => { const at = on(h, d); m.L(at(-7), at(9), .75, .85, WD).E(at(9), [.8, 1.7, 1.7], GD, d); for (const s of [-1, 1]) m.L(at(9.4), [at(12)[0], at(12)[1] + s * 2.1, at(12)[2]], .6, .4, GD); m.E(at(12), orb, gem, null, 1); };
export const mace = d => (m, h) => { const at = on(h, d), q = at(9.5); m.L(at(-4), at(8), .7, .7, '#e8d8b0').E(q, [2.4, 2.1, 2.1], GD).E(q, [1.2, 3.2, .8], GD, d).E(q, [3.4, .8, .8], '#fff3b0', d).E([q[0] + 1.4, q[1], q[2]], 1.2, '#fff8d0', null, 1); };
export const shield = (c, t, tilt = 0) => (m, h) => m.in([h[0] + 1.6, h[1] - .6, h[2] + .8], [tilt, 0, 0], m => { m.E([0, 0, 0], [.9, 4.5, 5.4], t).E([.5, 0, .1], [.9, 3.6, 4.5], c).E([1.2, 0, .3], [.6, .8, 3.3], t).E([1.2, 0, 1], [.6, 2.6, .8], t).E([1.5, 0, 1], 1.1, GD); });
export const spear = d => (m, h) => { const at = on(h, d); m.L(at(-8), at(12), .65, .65, WD).E(at(12), [1, 1.5, 1.5], GD, d).E(at(15), [3.6, 1.3, .6], '#eaf4ff', d); };
export const dagger = (d, c = '#e6f4ff') => (m, h) => { const at = on(h, d); m.L(at(-1.8), at(1), .6, .6, '#3a2c4c').E(at(1.4), [.6, 1.7, .8], GD, d); for (let i = 0; i < 3; i++) m.E(at(3 + i * 2), [1.8, 1.15 - i * .25, .5], c, d); };
// 기계공의 포: 놋쇠 통과 파이프
export const gun = (d, hot = 0) => (m, h) => { const at = on(h, d); m.L(at(-2), at(4), 1.7, 1.7, '#8a93ab').N(at(4), at(10), 1.5, 2.3, '#c98a3c').E(at(10.4), [.7, 2.5, 2.5], '#ffd27a', d).E(at(11), [.5, 1.6, 1.6], hot ? '#fff0a0' : '#33203a', d, hot); m.E([at(1)[0], at(1)[1], at(1)[2] + 2], [1.6, 1, 1], '#58e0d0', null, 1).E(at(-3), [1.4, 1.2, 1.2], '#6a4630'); };
export const wing = (m, s, c, f, n = 5, L = 11, u0 = 6) => { for (let i = 0; i < n; i++) { const a = .75 - i * .33 + f, l = L * (1 - i * .13), k = [-2.6 - i * .2, s * (2 + cos(a) * l * .5), u0 + sin(a) * l * .5]; m.E(k, [l * .55, 1.7, .6], i % 2 ? c : '#ffffff', [-.25, s * cos(a), sin(a)]); } };
export { Model };
