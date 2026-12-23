// 작은 입체 모델을 픽셀 아트로 구워 내는 렌더러. 타원체와 상자를 투영하고, 색 단계(램프)와 외곽선을 입힙니다.
// 좌표는 [앞, 오른쪽, 위] (게임 단위). 1단위 = 2픽셀.
import { tone } from './color.js';
const S = Math.sin(.6), C = Math.cos(.6), TAU = Math.PI * 2;
const mix = (a, i, b, j) => [a[0] * i + b[0] * j, a[1] * i + b[1] * j, a[2] * i + b[2] * j], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const u32 = h => (255 << 24 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)) >>> 0;
const ramps = {}, ramp = h => ramps[h] ||= { r: Uint32Array.from([-.66, -.46, -.24, 0, .15, .34, .62].map(k => u32(tone(h, k)))), k: u32(tone(h, -.86)), rim: u32(tone(h, .3)) };
export class Model {
  constructor(yaw, sc = 1) { const c = Math.cos(yaw), s = Math.sin(yaw); this.sc = sc; this.o = [0, 0, 0]; this.b = [[c, s * S, s * C], [-s, c * S, c * C], [0, -C, S]]; this.p = []; }
  v(d) { const b = this.b; return [0, 1, 2].map(i => b[0][i] * d[0] + b[1][i] * d[1] + b[2][i] * d[2]); }
  pt(p) { const v = this.v(p); return [v[0] + this.o[0], v[1] + this.o[1], v[2] + this.o[2]]; }
  // 관절: 위치를 옮기고 좌우 회전, 앞으로 숙이기, 옆으로 기울이기를 적용
  in(p, [y = 0, l = 0, r = 0], fn) { const O = this.o, B = this.b; this.o = this.pt(p); let [F, R, U] = B; const a = Math.cos(y), b = Math.sin(y); [F, R] = [mix(F, a, R, b), mix(R, a, F, -b)]; const c = Math.cos(l), d = Math.sin(l); [F, U] = [mix(F, c, U, -d), mix(U, c, F, d)]; const e = Math.cos(r), f = Math.sin(r); [R, U] = [mix(R, e, U, -f), mix(U, e, R, f)]; this.b = [F, R, U]; fn(this); this.o = O; this.b = B; return this; }
  ax(dir) { if (!dir) return this.b; const a = norm(this.v(dir)), h = Math.abs(dir[2]) > .9 * Math.hypot(...dir) ? this.b[0] : this.b[2], b = norm(cross(h, a)); return [a, b, cross(a, b)]; }
  E(p, r, c, dir, g) { if (typeof r === 'number') r = [r, r, r]; this.p.push({ c: this.pt(p), a: this.ax(dir), r, h: c, g }); return this; }
  B(p, r, c, dir, g) { this.p.push({ c: this.pt(p), a: this.ax(dir), r, h: c, g, box: 1 }); return this; }
  // 원뿔: p에서 q까지 반지름이 a에서 b로 변함. fl은 앞뒤 납작한 정도
  N(p, q, a, b, c, g, fl = 1) { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d); this.p.push({ c: this.pt([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]), a: this.ax(d), r: [l / 2, Math.max(a, b), Math.max(a, b) * fl], cone: [(a + b) / 2, (b - a) / l], fl, h: c, g }); return this; }
  L(p, q, a, b, c, g) { return this.N(p, q, a, b, c, g).E(p, a, c, null, g).E(q, b, c, null, g); }
  raster() { // 화면 없이 픽셀만 계산 (워커에서도 실행됨)
    const k = 2 * this.sc; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of this.p) { const { a, r } = q, e = i => q.box || q.cone ? Math.abs(a[0][i]) * r[0] + Math.abs(a[1][i]) * r[1] + Math.abs(a[2][i]) * r[2] : Math.hypot(a[0][i] * r[0], a[1][i] * r[1], a[2][i] * r[2]); q.x = q.c[0] * k; q.y = q.c[1] * k; q.ex = e(0) * k; q.ey = e(1) * k; x0 = Math.min(x0, q.x - q.ex); x1 = Math.max(x1, q.x + q.ex); y0 = Math.min(y0, q.y - q.ey); y1 = Math.max(y1, q.y + q.ey); }
    x0 = Math.floor(x0) - 2; y0 = Math.floor(y0) - 2; const W = Math.ceil(x1) + 2 - x0, H = Math.ceil(y1) + 2 - y0, N = W * H, Z = new Float32Array(N).fill(-1e9), Lv = new Float32Array(N), rim = new Uint8Array(N), id = new Int16Array(N).fill(-1), cols = [];
    for (const q of this.p) {
      const { a, r, c } = q; let ci = cols.indexOf(q.h); if (ci < 0) ci = cols.push(q.h) - 1; const ia = Math.max(0, Math.floor(q.x - q.ex - x0)), ib = Math.min(W - 1, Math.ceil(q.x + q.ex - x0)), ja = Math.max(0, Math.floor(q.y - q.ey - y0)), jb = Math.min(H - 1, Math.ceil(q.y + q.ey - y0));
      let m00 = 0, m01 = 0, m02 = 0, m11 = 0, m12 = 0, m22 = 0; if (!q.box && !q.cone) for (let i = 0; i < 3; i++) { const w = 1 / Math.max(.3, r[i]) ** 2, e = a[i]; m00 += e[0] * e[0] * w; m01 += e[0] * e[1] * w; m02 += e[0] * e[2] * w; m11 += e[1] * e[1] * w; m12 += e[1] * e[2] * w; m22 += e[2] * e[2] * w; }
      for (let j = ja; j <= jb; j++) for (let i = ia; i <= ib; i++) {
        const px = (i + .5 + x0) / k - c[0], py = (j + .5 + y0) / k - c[1]; let d, nx, ny, nz;
        if (q.box) { let hi = 1e9, lo = -1e9, n = null, sg = 1; for (let e = 0; e < 3; e++) { const A = a[e], o = A[0] * px + A[1] * py, f = A[2], R = Math.max(.3, r[e]); if (Math.abs(f) < 1e-4) { if (Math.abs(o) > R) { hi = -1e9; break; } continue; } const t1 = (R - o) / f, t2 = (-R - o) / f, u = Math.max(t1, t2); if (u < hi) { hi = u; n = A; sg = f > 0 ? 1 : -1; } lo = Math.max(lo, Math.min(t1, t2)); } if (hi < lo || !n) continue; d = hi; nx = n[0] * sg; ny = n[1] * sg; nz = n[2] * sg; }
        else if (q.cone) { // 옆면은 이차방정식, 위아래는 평면
          const [A, B, D] = a, [r0, kk] = q.cone, h = r[0], zo = A[0] * px + A[1] * py, zd = A[2], xo = B[0] * px + B[1] * py, xd = B[2], yo = (D[0] * px + D[1] * py) / q.fl, yd = D[2] / q.fl, Ro = r0 + kk * zo, Rd = kk * zd, qa = xd * xd + yd * yd - Rd * Rd, qb = xo * xd + yo * yd - Ro * Rd, qc = xo * xo + yo * yo - Ro * Ro, ds = qb * qb - qa * qc; d = -1e9;
          if (ds >= 0 && Math.abs(qa) > 1e-6) for (const t of [(-qb + Math.sqrt(ds)) / qa, (-qb - Math.sqrt(ds)) / qa]) { const z = zo + zd * t; if (t > d && z <= h && z >= -h && Ro + Rd * t >= 0) { d = t; const X = xo + xd * t, Y = yo + yd * t, k = -kk * (Ro + Rd * t); nx = B[0] * X + D[0] * Y / q.fl + A[0] * k; ny = B[1] * X + D[1] * Y / q.fl + A[1] * k; nz = B[2] * X + D[2] * Y / q.fl + A[2] * k; } }
          if (Math.abs(zd) > 1e-4) for (const e of [1, -1]) { const t = (e * h - zo) / zd; if (t > d && Math.hypot(xo + xd * t, yo + yd * t) <= r0 + kk * e * h) { d = t; nx = A[0] * e; ny = A[1] * e; nz = A[2] * e; } }
          if (d < -1e8) continue; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; }
        else { const b = m02 * px + m12 * py, cc = m00 * px * px + 2 * m01 * px * py + m11 * py * py - 1, D = b * b - m22 * cc; if (D < 0) continue; d = (-b + Math.sqrt(D)) / m22; nx = m00 * px + m01 * py + m02 * d; ny = m01 * px + m11 * py + m12 * d; nz = m02 * px + m12 * py + m22 * d; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; }
        const n = j * W + i, z = d + c[2]; if (z <= Z[n]) continue; Z[n] = z; id[n] = ci; const L = nx * -.5 + ny * -.62 + nz * .6; Lv[n] = q.g ? 3.3 + nz * 2.5 : 1.5 + L * 3.6 + (L > .93 ? 1 : 0); rim[n] = !q.g && nx > .55 && nz < .62 && ny < .5 ? 1 : 0;
      }
    }
    const da = new Uint32Array(N), R = cols.map(ramp), gap = 2.4 * Math.max(.8, this.sc);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const n = j * W + i, q = id[n]; if (q < 0) { let o = -1, bz = -1e9; if (i > 0 && id[n - 1] >= 0 && Z[n - 1] > bz) { bz = Z[n - 1]; o = id[n - 1]; } if (i < W - 1 && id[n + 1] >= 0 && Z[n + 1] > bz) { bz = Z[n + 1]; o = id[n + 1]; } if (j > 0 && id[n - W] >= 0 && Z[n - W] > bz) { bz = Z[n - W]; o = id[n - W]; } if (j < H - 1 && id[n + W] >= 0 && Z[n + W] > bz) o = id[n + W]; if (o >= 0) da[n] = R[o].k; continue; }
      let l = Lv[n]; const z = Z[n]; if ((i > 0 && Z[n - 1] - z > gap) || (i < W - 1 && Z[n + 1] - z > gap) || (j > 0 && Z[n - W] - z > gap) || (j < H - 1 && Z[n + W] - z > gap)) l -= 2.2; l += (i + j) % 2 ? .13 : -.13;
      da[n] = rim[n] && l < 3 && l > .4 ? R[q].rim : R[q].r[Math.max(0, Math.min(6, Math.round(l)))];
    }
    return { w: W, h: H, ax: -x0, ay: -y0, d: da };
  }
  bake() { return toCanvas(this.raster()); }
}
export function toCanvas({ w, h, ax, ay, d }) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer), w, h), 0, 0); c.ax = ax; c.ay = ay; return c; }
// 맞았을 때 쓰는 흰 실루엣은 필요할 때만 만듦
const white = c => c.white ||= (() => { const w = document.createElement('canvas'), x = w.getContext('2d'); w.width = c.width; w.height = c.height; x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, w.width, w.height); return w; })();
export const blit = (c, im, x, y, wh) => c.drawImage(wh ? white(im) : im, x - im.ax / 2, y - im.ay / 2, im.width / 2, im.height / 2);
// 두 자세의 중간 자세. 부위 순서가 같으므로 하나씩 섞고, 한쪽에만 있는 부위는 가까운 쪽을 따름
const lp = (a, b, k) => a + (b - a) * k, lv = (a, b, k) => a.map((v, i) => lp(v, b[i], k));
export function tween(a, b, k) {
  if (k <= .01) return a; if (k >= .99) return b; const A = a.p, B = b.p, near = k > .5 ? B : A, n = Math.min(A.length, B.length), o = [];
  for (let i = 0; i < n; i++) { const p = A[i], q = B[i]; o.push(!p.box !== !q.box || !p.cone !== !q.cone ? near[i] : { ...near[i], c: lv(p.c, q.c, k), a: p.a.map((v, j) => { const w = lv(v, q.a[j], k), l = Math.hypot(...w); return l < .2 ? near[i].a[j] : w.map(e => e / l); }), r: lv(p.r, q.r, k), cone: p.cone && lv(p.cone, q.cone, k) }); }
  a.p = o.concat(near.slice(n)); return a;
}
