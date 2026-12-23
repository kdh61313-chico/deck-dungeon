// 구운 장면 보관함. 없는 장면은 워커에 맡기고, 도착할 때까지 그 캐릭터의 직전 장면을 보여 줍니다.
import { heroModel, foeModel, propModel } from './cast.js';
import { toCanvas } from './model.js';
const F = { h: heroModel, e: foeModel, p: propModel }, cache = new Map(), slots = new Map(), kinds = new Map(), wait = new Set(), pool = []; let turn = 0, spent = 0;
export const stats = { hit: 0, miss: 0, get size() { return cache.size; }, get workers() { return pool.length; } };
const put = (k, c) => { cache.set(k, c); wait.delete(k); if (cache.size > 3600) { let n = 600; for (const q of cache.keys()) { if (!n--) break; cache.delete(q); } } return c; };
try {
  for (let i = 0; i < Math.min(3, Math.max(1, (navigator.hardwareConcurrency || 2) - 1)); i++) {
    const w = new Worker(new URL('./baker.js', import.meta.url), { type: 'module' });
    w.onmessage = e => { if (!e.data) return pool.push(w); put(e.data[0], toCanvas(e.data[1])); }; w.onerror = () => { const j = pool.indexOf(w); if (j >= 0) pool.splice(j, 1); wait.clear(); };
  }
} catch { /* 워커를 못 쓰는 브라우저는 아래에서 직접 굽습니다 */ }
export const budget = () => { spent = 0; };
export function frame(f, kind, key, slot, args) {
  const k = f + kind + '|' + key; let c = cache.get(k);
  if (c) stats.hit++; else {
    stats.miss++; const old = slots.get(slot), prev = old?.kind === kind ? old.c : kinds.get(f + kind);
    if (prev && (pool.length || spent > 6)) { if (pool.length && !wait.has(k) && wait.size < 40) { wait.add(k); pool[turn++ % pool.length].postMessage([k, f, args]); } if (!old || old.c !== prev) slots.set(slot, { kind, c: prev }); return prev; }
    const t = performance.now(); c = put(k, F[f](...args).bake()); spent += performance.now() - t; kinds.set(f + kind, c);
  }
  const s = slots.get(slot); if (s) { s.kind = kind; s.c = c; } else { if (slots.size > 400) slots.clear(); slots.set(slot, { kind, c }); } return c;
}
