// 이 브라우저에 저장되는 기록: 이름, 해금, 최고 기록, 설정
import { UNLOCKS, xpNeed } from './data.js';
const KEY = 'deck-dungeon';
const rand = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(b => (b % 36).toString(36)).join(''); };
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
export const data = { pid: rand(16), name: '', xp: 0, lv: 0, wins: 0, asc: 0, best: 0, star: 0, vol: .5, mus: .35, shk: 1, q: 'auto', num: 1, ...(read(KEY) || {}) };
export const store = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { } };
store();
export const unlocked = () => UNLOCKS.slice(0, data.lv).map(u => u.join(':'));
export function reward(o) { // 한 판이 끝난 뒤 경험치와 해금
  const got = []; data.xp += o.xp;
  while (data.lv < UNLOCKS.length && data.xp >= xpNeed(data.lv)) { data.xp -= xpNeed(data.lv); got.push(UNLOCKS[data.lv++]); }
  if (o.win) { data.wins++; data.asc = Math.max(data.asc, Math.min(10, o.asc + 1)); if (o.star) data.star++; }
  if (o.mode === 'endless') data.best = Math.max(data.best, o.stats.wave);
  store(); return got;
}
export const saveRun = (s, code) => { try { localStorage.setItem(KEY + '-run', JSON.stringify({ s, code, at: Date.now() })); } catch { } };
export const loadRun = () => read(KEY + '-run');
export const clearRun = () => { try { localStorage.removeItem(KEY + '-run'); } catch { } };
