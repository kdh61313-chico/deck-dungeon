// 숙적: 도망치고, 강해지고, 다음 판에 다시 찾아오는 적. 그리고 판마다 달라지는 모험 빙고
import { josa, CHAPTERS, ENEMIES, AFF, BING, NEMT, NEMN, LINES } from './data.js';
import { PW, PH, CX, CY, ri, pick, shuffle, clamp } from './map.js';
const KINDS = () => [0, 1, 2, 5, 6].flatMap(i => CHAPTERS[i].foes).filter(k => ENEMIES[k].cost >= 2 && !['bomb', 'burrow', 'roll'].includes(ENEMIES[k].ai) && ENEMIES[k].spd > 0), num = v => Math.max(0, Math.min(9999, v | 0));
const SHARED = { rooms: 1, goal: 1, chal: 1, elite: 1, boss: 1, curse: 1, puzzle: 1, nem: 1 }; // 파티 전원에게 한꺼번에 쌓이는 기록은 한 번만 셈

export class Rival {
  // ---------- 숙적 ----------
  fixNem(o) { // 저장된 숙적 확인
    const n = { w: num(o?.w) }; if (!o?.k || !KINDS().includes(o.k)) return n; const af = (Array.isArray(o.af) ? o.af : []).filter(k => AFF[k] && k !== 'split').slice(0, 3);
    return { ...n, k: o.k, name: String(o.name || '').slice(0, 24), lv: Math.max(1, Math.min(9, num(o.lv))), af: af.length ? af : ['swift'], win: num(o.win), esc: num(o.esc), who: String(o.who || '').slice(0, 10), last: String(o.last || '').slice(0, 24) };
  }
  newNem() { const old = this.nem || { w: 0 }, nm = pick(NEMN); return { w: old.w || 0, k: pick(KINDS()), name: old.last && Math.random() < .4 ? `${old.last}의 ${pick(['사촌', '제자', '빚쟁이', '열혈 팬'])}, ${nm}`.slice(0, 24) : `${pick(NEMT)} ${nm}`, lv: 1, af: shuffle(Object.keys(AFF).filter(k => k !== 'split')).slice(0, 1), win: 0, esc: 0, who: '', last: '' }; }
  nemSay() { const n = this.nem; return n.win && n.who ? pick([`${n.who}! 또 누우러 왔냐?`, `지난번에 ${n.who} 녀석, 참 맛있게 쓰러지던데.`]) : n.esc ? pick(['그때 놓친 걸 후회하게 해 주지!', '상처가 쑤실 때마다 너희 생각이 나더라.', `벌써 ${n.esc}번째 도망… 아니, 작전상 후퇴였다!`]) : pick(['거기, 통행료 내고 가시지.', '너희 이름, 내 수첩에 적어 두마.', '오늘따라 손이 근질근질하군.']); }
  tryNem(r) { if (this.mode !== 'story' || this.nemSeen || r.kind !== 'fight' || this.zone < (this.nemAt || 2)) return; this.nemSeen = 1; if (!this.nem?.k) this.nem = this.newNem(); this.nemIn = 2.6; this.dirty(); }
  tickNem(dt, r) {
    if (this.nemIn > 0 && (this.nemIn -= dt) <= 0) { const [x, y] = this.spot(100); this.nemOut = 0; this.nem.q = this.nemSay(); this.dirty(); this.f('nem', 0); this.f('snd', 'roar'); this.freeze = Math.max(this.freeze, .9); for (const p of this.live()) p.inv = Math.max(p.inv, 1.4); this.spawn(this.nem.k, x, y, .5, 'nem'); }
    const e = this.enemies.find(e => e.nem); if (!e) return;
    if ((this.chapter < 2 || this.nem.lv < 3) && !e.run && e.hp < e.mhp * .4) { e.run = 4.2; e.shieldT = this.time + .9; e.st = {}; this.f('nem', 1); this.f('txt', e.x | 0, e.y - 30 | 0, '도망친다! 잡아!', 'smash'); this.f('snd', 'no'); }
    if (e.run && (e.run -= dt) <= 0) { this.enemies.splice(this.enemies.indexOf(e), 1); const n = this.nem; n.esc++; this.growNem(); n.q = pick(['다음엔 두 배로 갚아 주마!', '두고 보자! 진짜로!', '오늘은 봐준 거다!']); this.dirty(); this.f('burst', e.x | 0, e.y | 0, '#8a7fa8', 22); this.f('nem', 2); this.say(`${josa(n.name, '이', '가')} 달아났어요. 더 강해져서 돌아올 거예요.`); }
  }
  growNem() { const n = this.nem; n.lv = Math.min(9, n.lv + 1); if (n.lv % 2 && n.af.length < 3) { const k = pick(Object.keys(AFF).filter(k => k !== 'split' && !n.af.includes(k))); if (k) n.af.push(k); } }
  nemWin(p) { const e = this.enemies.find(e => e.nem), n = this.nem; if (!e || !n?.k) return; n.win++; n.who = p.name; if (!this.nemUp) { this.nemUp = 1; this.growNem(); } this.f('txt', e.x | 0, e.y - 30 | 0, pick(['하하! 약하군!', '한 명 처리!', '수첩에 줄 하나 그었다.']), 'smash'); this.dirty(); }
  nemDead() {
    const n = this.nem, lv = n.lv; this.nem = { w: (n.w || 0) + 1, last: n.name.split(' ').pop(), was: n.name, wk: n.k, lv0: lv }; this.f('nem', 3); this.f('snd', 'win'); this.freeze = Math.max(this.freeze, .35); this.addGem(5 + lv * 2);
    for (const p of this.on()) { this.addGold(p, 40 + lv * 12); this.queueArt(p); this.inc(p, 'nem'); } this.say(`숙적 ${josa(n.name, '을', '를')} 끝장냈어요!`); this.dirty();
  }
  // ---------- 모험 빙고 ----------
  newBing() { const n = Math.max(1, this.on().length), L = shuffle(Object.keys(BING).filter(k => (k !== 'toss' || n > 1) && (k !== 'nem' || this.mode === 'story'))), hard = L.filter(k => BING[k].door).slice(0, 4), rest = L.filter(k => !BING[k].door).slice(0, 5); this.bing = shuffle([...hard, ...rest]).map(k => [k, 0, BING[k].n(n, this.steps > 7)]); this.bingL = []; this.bingW = 0; }
  bingo(k, v, p) {
    const c = this.bing?.find(c => c[0] === k); if (!c || c[1] >= c[2] || this.phase !== 'play' || (SHARED[k] && p && p !== this.on()[0])) return; c[1] = Math.min(c[2], c[1] + v); this.bingC = 1; if (c[1] < c[2]) return;
    const i = this.bing.indexOf(c); this.f('bing', i); this.f('snd', 'buff'); this.dirty(); const got = LINES.map((_, j) => j).filter(j => !this.bingL.includes(j) && LINES[j].every(i => this.bing[i][1] >= this.bing[i][2])); this.addGem(1);
    for (const j of got) { this.bingL.push(j); const t = ++this.bingW, full = this.bingL.length === 8; for (const q of this.on()) { this.inc(q, 'bing'); if (full) { this.queueAw(q, '빙고 완성: 각성'); this.queueArt(q); this.addGold(q, 150); } else if (t % 3 === 1) { this.addGold(q, 60 + this.chapter * 20); this.queueCard(q, { up: 1 }); } else if (t % 3 === 2) this.queueAw(q, '빙고 보상: 각성'); else this.queueArt(q); } this.after(.5, () => this.f('line', t, full ? 1 : 0)); }
  }
  tickBing(dt) { if (this.bingC && (this.bingT = (this.bingT || 0) - dt) <= 0) { this.bingT = 3; this.bingC = 0; this.dirty(); } }
}
