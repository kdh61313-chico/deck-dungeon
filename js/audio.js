// 파일 없이 합성하는 8비트풍 효과음과 배경음
import { data } from './save.js';
let ac, sfx, mus, noise; const last = {};
export function unlock() {
  if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); sfx = ac.createGain(); mus = ac.createGain(); sfx.connect(ac.destination); mus.connect(ac.destination); vol(); noise = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; setInterval(music, 200); }
  if (ac.state === 'suspended') ac.resume();
}
export function vol() { if (ac) { sfx.gain.value = data.vol * .5; mus.gain.value = data.mus * .16; } }
function tone(f, f2, t, type = 'square', g = .2, at = 0, out = sfx) { const o = ac.createOscillator(), a = ac.createGain(), s = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), s + t); a.gain.setValueAtTime(g, s); a.gain.exponentialRampToValueAtTime(.001, s + t); o.connect(a).connect(out); o.start(s); o.stop(s + t + .02); }
function hiss(t, f, g = .25, at = 0, f2 = f) { const b = ac.createBufferSource(), a = ac.createGain(), l = ac.createBiquadFilter(), s = ac.currentTime + at; b.buffer = noise; b.loop = true; l.type = 'lowpass'; l.frequency.setValueAtTime(f, s); l.frequency.exponentialRampToValueAtTime(Math.max(40, f2), s + t); a.gain.setValueAtTime(g, s); a.gain.exponentialRampToValueAtTime(.001, s + t); b.connect(l).connect(a).connect(sfx); b.start(s); b.stop(s + t + .02); }
const S = {
  slash: () => hiss(.12, 5000, .2, 0, 900), bow: () => { tone(700, 220, .08, 'triangle', .22); hiss(.05, 6000, .08); }, orb: () => tone(420, 820, .1, 'triangle', .2), ebow: () => tone(300, 160, .1, 'square', .06), hit: () => hiss(.06, 2200, .16, 0, 500),
  gun: () => { hiss(.09, 3000, .22, 0, 400); tone(240, 90, .07, 'square', .12); }, grab: () => tone(300, 460, .08, 'triangle', .18),
  nova: () => { hiss(.25, 2400, .22, 0, 200); tone(200, 60, .22, 'triangle', .25); }, boom: () => { hiss(.4, 1500, .4, 0, 80); tone(120, 35, .35, 'sine', .4); }, zap: () => { tone(1400, 200, .15, 'sawtooth', .12); tone(900, 1800, .08, 'square', .08, .04); }, shatter: () => { [1800, 2300, 2900].forEach((f, i) => tone(f, f * .6, .12, 'square', .07, i * .03)); },
  heal: () => [523, 659, 784].forEach((f, i) => tone(f, f, .14, 'triangle', .16, i * .06)), shield: () => tone(300, 620, .2, 'triangle', .22), buff: () => [440, 554, 659].forEach((f, i) => tone(f, f, .1, 'square', .07, i * .05)), guard: () => { tone(900, 600, .08, 'square', .1); hiss(.05, 4000, .1); }, dash: () => hiss(.16, 900, .2, 0, 4000), blink: () => tone(300, 1300, .12, 'sine', .22), roar: () => { tone(160, 60, .5, 'sawtooth', .22); hiss(.45, 700, .2, 0, 100); },
  pick: () => { tone(988, 988, .05, 'square', .07); tone(1319, 1319, .1, 'square', .07, .05); }, use: () => tone(500, 760, .1, 'triangle', .2), buy: () => [784, 988, 1319].forEach((f, i) => tone(f, f, .08, 'square', .08, i * .06)), no: () => tone(200, 130, .22, 'square', .12), die: () => { tone(400, 50, .7, 'sawtooth', .2); }, hurt: () => { tone(260, 90, .15, 'square', .18); }, foe: () => tone(500, 90, .12, 'square', .08), boo: () => { tone(300, 620, .25, 'sine', .22); tone(620, 240, .35, 'sine', .22, .25); }, ping: () => tone(1200, 1200, .12, 'sine', .2), chat: () => tone(880, 1040, .07, 'sine', .14), revive: () => [392, 523, 659, 1047].forEach((f, i) => tone(f, f, .2, 'triangle', .2, i * .09)),
  ui: () => tone(520, 700, .045, 'triangle', .09), tick: () => tone(880, 880, .025, 'triangle', .035), open: () => { tone(330, 495, .09, 'triangle', .1); tone(660, 660, .06, 'triangle', .06, .05); }, close: () => tone(495, 300, .08, 'triangle', .09),
  win: () => [523, 523, 659, 784, 1047].forEach((f, i) => tone(f, f, .2, 'square', .1, i * .12)), lose: () => [392, 349, 311, 262].forEach((f, i) => tone(f, f, .3, 'triangle', .2, i * .2)), card: () => tone(640, 960, .06, 'triangle', .16),
};
export function play(n) { if (!ac || ac.state !== 'running' || !S[n]) return; const t = performance.now(); if (t - (last[n] || 0) < 55) return; last[n] = t; S[n](); }
// 배경음: 챕터마다 다른 음계의 아르페지오
const SC = [[0, 3, 7, 10, 12, 15], [0, 1, 5, 7, 8, 12], [0, 4, 7, 9, 12, 16], [0, 3, 6, 9, 11, 14], [0, 4, 7, 9, 11, 16]], RT = [[45, 41, 48, 43], [40, 41, 38, 40], [48, 45, 41, 43], [37, 40, 36, 39], [48, 52, 53, 50]];
export const scene = { ch: -1, boss: false }; let next = 0, step = 0;
const hz = n => 440 * 2 ** ((n - 69) / 12);
function music() {
  if (!ac || ac.state !== 'running' || data.mus <= 0) return; if (next < ac.currentTime) next = ac.currentTime + .05; const c = scene.ch < 0 ? 4 : scene.ch, sp = scene.boss ? .13 : scene.ch < 0 ? .27 : .2;
  while (next < ac.currentTime + .45) { const r = RT[c][(step >> 4) % 4], s = SC[c], at = next - ac.currentTime; if (step % 4 === 0) tone(hz(r - 12), hz(r - 12), sp * 3.4, 'triangle', .7, at, mus); const i = [0, 2, 4, 1, 3, 5, 2, 4][(step + (step >> 5)) % 8]; if (step % 2 === 0 || scene.boss || (step >> 3) % 3 === 1) tone(hz(r + 12 + s[i]), hz(r + 12 + s[i]), sp * 1.2, 'square', .2, at, mus); if (scene.boss && step % 4 === 2) tone(120, 45, .1, 'sine', .8, at, mus); next += sp; step++; }
}
