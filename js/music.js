// 배경음악: 곡마다 화음, 가락, 베이스, 북을 적어 두고 실시간으로 연주합니다. 전투가 시작되면 북과 가락이 겹쳐집니다.
const hz = n => 440 * 2 ** ((n - 69) / 12), SC = { min: [0, 2, 3, 5, 7, 8, 10], dor: [0, 2, 3, 5, 7, 9, 10], phr: [0, 1, 4, 5, 7, 8, 10], maj: [0, 2, 4, 5, 7, 9, 11], lyd: [0, 2, 4, 6, 7, 9, 11], har: [0, 2, 3, 5, 7, 8, 11] };
const P = s => s.trim().split(/\s+/).map(v => v === '.' ? null : v === '-' ? '-' : +v);
// lead는 8분음표마다 음계의 몇 번째 음인지, '-'는 앞 음을 이어 감. ch는 마디마다 화음의 뿌리
const T = {
  title: { bpm: 84, root: 50, sc: 'dor', ch: [0, 5, 3, 4, 0, 5, 6, 4], arp: P('0 2 4 7 4 2 4 2'), lead: P(`4 - - 3 4 - 7 -  5 - - 4 2 - - .  3 - - 2 3 - 5 -  4 - - - - - . .  7 - - 6 7 - 9 -  8 - 7 - 5 - - .  6 - 5 - 4 - 3 -  4 - - - - - . .`), voice: 'horn', bass: P('0 . . 0 . . 4 .'), dr: ['k . . . s . . .', '. . h . . . h .'], bell: 1, always: 1 },
  town: { bpm: 104, root: 55, sc: 'maj', ch: [0, 4, 5, 3, 0, 4, 3, 4], arp: P('0 4 2 4 0 4 2 4'), lead: P(`4 . 5 4 2 - . 2  1 . 2 4 1 - . .  2 . 4 5 7 - 5 .  4 - 2 . 3 - . .  4 . 5 4 7 - . 7  8 . 7 5 4 - . .  3 . 5 4 2 . 1 .  0 - - . . . . .`), voice: 'flute', bass: P('0 . 4 . 0 . 4 .'), dr: ['k . . . k . . .', '. . h . . . h h'], always: 1 },
  c0: { bpm: 96, root: 52, sc: 'min', ch: [0, 5, 2, 6, 0, 5, 3, 4], arp: P('0 4 7 9 7 4 2 4'), lead: P(`7 - - . 9 - 8 -  7 - 5 - 4 - - .  6 - - . 7 - 6 -  4 - - - . . 4 5  7 - - . 9 - 11 -  9 - 7 - 5 - - .  8 - 7 - 5 - 3 -  4 - - - - - . .`), voice: 'lead', bass: P('0 . 0 0 . 0 0 .'), dr: ['k . . k s . . .', 'h . h . h . h h'], bell: 1 },
  c1: { bpm: 116, root: 45, sc: 'phr', ch: [0, 0, 1, 0, 5, 4, 1, 0], arp: P('0 0 4 0 2 0 4 1'), lead: P(`7 - 8 7 5 - 4 -  5 - - - . . 4 5  8 - 9 8 7 - 5 -  7 - - - - - . .  9 - 8 - 7 - 5 4  5 - 7 - 4 - - .  8 - 7 5 4 - 1 -  0 - - - - - . .`), voice: 'brass', bass: P('0 0 . 0 0 . 0 1'), dr: ['k . k . s . . k', 'h h h h h h h h'] },
  c2: { bpm: 108, root: 53, sc: 'lyd', ch: [0, 1, 4, 5, 0, 1, 3, 4], arp: P('0 2 4 6 7 6 4 2'), lead: P(`4 - 6 - 7 - - 8  9 - - - 8 - 7 -  8 - - 7 6 - 4 -  5 - - - - - . .  7 - 8 - 9 - - 11  10 - 9 - 8 - - .  7 - 6 - 5 - 6 -  8 - - - 7 - . .`), voice: 'flute', bass: P('0 . 0 . 4 . 0 .'), dr: ['k . . . s . k .', 'h . h h h . h h'], bell: 1 },
  c3: { bpm: 88, root: 49, sc: 'har', ch: [0, 5, 3, 4, 0, 1, 4, 4], arp: P('0 2 4 6 9 6 4 2'), lead: P(`7 - - - 6 - 7 -  9 - - - 7 - - .  8 - - 7 5 - 4 -  6 - - - - - . .  7 - - - 9 - 11 -  12 - - - 11 - - .  9 - 8 - 6 - 4 -  6 - - - - - . .`), voice: 'horn', bass: P('0 . . 0 . . 0 .'), dr: ['k . . k . . s .', 'h . h . h . h .'], bell: 1 },
  boss: { bpm: 146, root: 45, sc: 'har', ch: [0, 0, 5, 4, 0, 3, 1, 4], arp: P('0 4 7 4 9 7 4 2'), lead: P(`7 - 7 6 7 - 9 -  7 - 5 4 5 - - .  9 - 9 8 9 - 11 -  8 - 6 - 4 - - .  7 . 7 6 7 . 9 11  12 - 11 - 10 - 9 -  8 - 9 8 5 - 8 -  6 - - - 8 - - -`), voice: 'brass', bass: P('0 0 7 0 0 7 0 6'), dr: ['k . s k k . s .', 'h h h h h h h h'], always: 1 },
  star: { bpm: 156, root: 49, sc: 'har', ch: [0, 5, 3, 4, 0, 5, 1, 4], arp: P('0 7 4 9 7 11 9 4'), lead: P(`11 - 9 - 7 - 9 -  12 - - 11 9 - - .  10 - 9 7 5 - 7 -  8 - - - 6 - - .  11 - 13 - 14 - 13 11  12 - - 11 9 - 7 -  8 - 9 - 8 - 5 -  6 - 8 - 11 - - -`), voice: 'horn', bass: P('0 7 0 7 0 7 0 6'), dr: ['k . s . k k s .', 'h h h h h h h h'], bell: 1, always: 1 },
  end: { bpm: 76, root: 55, sc: 'maj', ch: [0, 4, 5, 3, 0, 4, 3, 0], arp: P('0 2 4 7 9 7 4 2'), lead: P(`4 - - - 5 - 4 -  2 - - - - - 1 2  4 - - - 7 - 5 -  4 - 3 - 3 - - .  4 - - - 7 - 9 -  8 - - 7 5 - - .  5 - 4 - 3 - 1 -  0 - - - - - - .`), voice: 'horn', bass: P('0 . . . 4 . . .'), dr: ['. . . . . . . .', '. . h . . . h .'], bell: 1, always: 1 },
};
for (const k in T) T[k].dr = T[k].dr.map(s => s.trim().split(/\s+/));
let ac, out, lp, calm, fight, echo, noise, cur = '', step = 0, next = 0, mel = null;
export function initMusic(ctx, dest, nz) {
  ac = ctx; noise = nz; out = ac.createGain(); lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 16000; calm = ac.createGain(); fight = ac.createGain(); fight.gain.value = 0; echo = ac.createDelay(1); const fb = ac.createGain(), wet = ac.createGain(), el = ac.createBiquadFilter(); el.type = 'lowpass'; el.frequency.value = 2600; fb.gain.value = .34; wet.gain.value = .3; echo.connect(el).connect(fb).connect(echo); el.connect(wet).connect(out); calm.connect(out); fight.connect(out); out.connect(lp).connect(dest);
}
const deg = (t, d, o = 0) => { const s = SC[t.sc]; return hz(t.root + o * 12 + s[((d % 7) + 7) % 7] + Math.floor(d / 7) * 12); };
function osc(type, f, at, len, g, bus, o = {}) {
  const a = ac.createGain(), n = [], s = ac.currentTime + at, A = o.a ?? .008, R = o.r ?? .08; a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(g, s + A); a.gain.setTargetAtTime(g * (o.sus ?? .7), s + A, o.d ?? .12); a.gain.setTargetAtTime(0, s + len, R / 2.5); let dst = a; if (o.cut) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(o.cut * (o.env || 1), s); q.frequency.exponentialRampToValueAtTime(o.cut, s + .18); q.Q.value = o.q || .8; q.connect(a); dst = q; }
  for (const d of o.det || [0]) { const w = ac.createOscillator(); w.type = type; w.frequency.value = f; w.detune.value = d; if (o.vib) { const v = ac.createOscillator(), vg = ac.createGain(); v.frequency.value = 5.2; vg.gain.setValueAtTime(0, s); vg.gain.linearRampToValueAtTime(o.vib, s + .3); v.connect(vg).connect(w.detune); v.start(s); v.stop(s + len + R + .1); } w.connect(dst); w.start(s); w.stop(s + len + R + .1); n.push(w); }
  a.connect(bus); if (o.echo) a.connect(echo);
}
const V = {
  lead: (f, at, l, b) => osc('square', f, at, l, .085, b, { cut: 2400, env: 1.8, vib: 9, echo: 1, r: .12, det: [-4, 5] }), brass: (f, at, l, b) => osc('sawtooth', f, at, l, .085, b, { a: .025, cut: 1900, env: 2.2, det: [-7, 7], vib: 6, echo: 1, r: .1 }),
  horn: (f, at, l, b) => osc('sawtooth', f, at, l, .085, b, { a: .06, cut: 1250, env: 1.5, det: [-6, 6], vib: 8, echo: 1, r: .3 }), flute: (f, at, l, b) => { osc('triangle', f, at, l, .2, b, { a: .03, vib: 10, echo: 1, r: .14 }); osc('sine', f * 2, at, l * .6, .035, b, { a: .02 }); },
};
function hit(k, at, bus, soft) {
  const s = ac.currentTime + at, a = ac.createGain(); if (k === 'k') { const o = ac.createOscillator(); o.frequency.setValueAtTime(150, s); o.frequency.exponentialRampToValueAtTime(42, s + .13); a.gain.setValueAtTime(soft ? .4 : .75, s); a.gain.exponentialRampToValueAtTime(.001, s + .26); o.connect(a).connect(bus); o.start(s); o.stop(s + .28); return; }
  const b = ac.createBufferSource(), f = ac.createBiquadFilter(), sn = k === 's'; b.buffer = noise; f.type = sn ? 'bandpass' : 'highpass'; f.frequency.value = sn ? 1900 : 7600; f.Q.value = .6; a.gain.setValueAtTime(sn ? .42 : .11, s); a.gain.exponentialRampToValueAtTime(.001, s + (sn ? .17 : .05)); b.connect(f).connect(a).connect(bus); b.start(s, Math.random() * .2); b.stop(s + .2); if (sn) osc('triangle', 190, at, .05, .2, bus, { r: .05 });
}
export function pickTrack(sc) { return sc.end ? 'end' : sc.boss ? sc.ch === 3 ? 'star' : 'boss' : sc.ch < 0 ? 'title' : sc.ch === 4 ? 'town' : 'c' + sc.ch; }
export function tickMusic(sc) {
  const k = pickTrack(sc), now = ac.currentTime; if (k !== cur) { out.gain.cancelScheduledValues(now); if (cur) { out.gain.setTargetAtTime(0, now, .12); if (next && now < next + .5 && !tickMusic.w) { tickMusic.w = now + .45; } } if (tickMusic.w && now < tickMusic.w) return; tickMusic.w = 0; cur = k; step = 0; next = now + .08; out.gain.setTargetAtTime(1, now, .15); }
  const t = T[cur], full = t.always || sc.fight; fight.gain.setTargetAtTime(full ? 1 : 0, now, full ? .25 : .9); calm.gain.setTargetAtTime(full ? .85 : 1, now, .4); lp.frequency.setTargetAtTime(sc.dim ? 620 : sc.low ? 1500 : 16000, now, .18); if (next < now - .1) next = now + .05; const e = 60 / t.bpm / 2;
  while (next < now + .5) {
    const at = next - now, i = step % 64, bar = i >> 3, b = i & 7, c = t.ch[bar], sw = 0; if (!b) for (const d of [0, 2, 4]) osc('sawtooth', deg(t, c + d), at, e * 7.6, .034, calm, { a: .25, r: .6, cut: 760, det: [-8, 8], sus: .9 });
    osc('triangle', deg(t, c + t.arp[b], 1), at + sw, e * .7, t.bell ? .075 : .1, calm, { r: .16, sus: .25, echo: 1 }); if (t.bell && (b === 0 || b === 5)) osc('sine', deg(t, c + (b ? 4 : 7), 2), at, .1, .055, calm, { r: 1.1, sus: .4, echo: 1 });
    const q = t.bass[b]; if (q != null) { osc('triangle', deg(t, c + q, -1), at, e * .82, .3, full ? fight : calm, { r: .06 }); osc('square', deg(t, c + q, -1), at, e * .7, .06, fight, { cut: 520, r: .05 }); }
    const n = t.lead[i]; if (typeof n === 'number' && (step >= 64 || t.always)) { let l = 1; while (t.lead[i + l] === '-') l++; V[t.voice](deg(t, n, t.root > 50 ? 0 : 1), at, e * l * .94, t.always || step % 256 < 128 ? t.always ? calm : fight : fight); }
    for (const d of t.dr) { const h = d[b]; if (h !== '.') hit(h, at, fight, t.bpm < 90); } if (bar === 7 && b > 5 && full && t.bpm > 90) { hit('s', at, fight); hit('s', at + e / 2, fight); } next += e; step++;
  }
}
