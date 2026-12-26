// 이 브라우저에 저장되는 기록: 이름, 마을, 해금, 수집품, 설정
const KEY = 'deck-dungeon';
const rand = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(b => (b % 36).toString(36)).join(''); };
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
export const BLANK = { name: '', xp: 0, lv: 0, wins: 0, asc: 0, best: 0, star: 0, runs: 0, gem: 0, bld: {}, mast: {}, dk: {}, hat: '', skin: '', title: '', back: '', own: [], eggs: [], pets: {}, pet: '', ach: {}, sum: {}, hid: {}, daily: { d: '', best: 0, got: '', n: 0 }, week: { w: '', p: {}, got: [] }, hi: 0, seen: 0, nem: {} };
const SET = { vol: .5, mus: .35, shk: 1, q: 'auto', num: 1, ui: 1, keys: {}, tut: 0, intro: 0, tip: {}, end: {} }, old = read(KEY) || {};
export const data = { pid: rand(16), ...structuredClone(BLANK), ...SET, ...old };
if (!old.bld && (old.xp || old.lv || old.wins)) { data.gem = Math.min(120, 20 + old.lv * 4 + old.wins * 10); data.moved = 1; } // 베타에서 하던 사람에게 룬석을 조금 줌
export const store = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { } };
store();
export const saveRun = (s, code) => { try { localStorage.setItem(KEY + '-run', JSON.stringify({ s, code, at: Date.now() })); } catch { } };
export const clearRun = () => { try { localStorage.removeItem(KEY + '-run'); } catch { } };
export const loadRun = () => { const r = read(KEY + '-run'); if (!r) return null; try { if (JSON.parse(r.s).v !== 2) throw 0; return r; } catch { clearRun(); return null; } };
// 백업 코드: 진행 상황만 담음 (기기 고유 번호와 설정은 빼고)
const sum = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36); };
export function backup() { const o = {}; for (const k in BLANK) o[k] = data[k]; const s = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))); return `DD2.${sum(s)}.${s}`; }
export function restore(code) {
  const [v, h, s] = String(code).replace(/\s/g, '').split('.'); if (v !== 'DD2' || !s || sum(s) !== h) return false;
  try { const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)))); for (const k in BLANK) if (k in o && typeof o[k] === typeof BLANK[k] && Array.isArray(o[k]) === Array.isArray(BLANK[k]) && o[k] !== null) data[k] = k === 'name' ? o[k].slice(0, 10) : o[k]; store(); return true; } catch { return false; }
}
