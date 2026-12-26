// 결과 시상식: 이번 판의 기록에서 각자에게 가장 어울리는 상을 하나씩
const L = [ // [이름, 설명, 점수, 최소값]
  ['걸어다니는 재앙', t => `혼자 피해 ${Math.round(t.dmg).toLocaleString()}`, t => t.dmg, 1500, 1.15], ['생명의 은인', t => `${Math.round(t.heal)}만큼 살려냄`, t => t.heal, 150, 1.5], ['바닥 청소부', t => `${t.down}번이나 드러누움`, t => t.down, 2, 1.6], ['몸으로 막는 편', (t, c) => `${c.hit}번 맞고도 버팀`, (t, c) => c.hit, 25, 1.25],
  ['구르기 중독', (t, c) => `회피만 ${c.dodge}번`, (t, c) => c.dodge, 40, 1.2], ['카드 낭비왕', (t, c) => `카드 ${c.cards}장을 뿌림`, (t, c) => c.cards, 60, 1.15], ['불꽃놀이 장인', (t, c) => `폭발통으로 ${c.keg}마리`, (t, c) => c.keg, 3, 1.4], ['인간 투포환', (t, c) => `친구를 ${c.toss}번 던짐`, (t, c) => c.toss, 2, 1.6],
  ['도박장 단골', (t, c) => `내기 ${c.bet}번`, (t, c) => c.bet, 3, 1.6], ['키오스크 VIP', (t, c) => `${c.spent}골드를 씀`, (t, c) => c.spent, 200, 1.2], ['동전 청소기', (t, c) => `동전 ${c.coins}개 싹쓸이`, (t, c) => c.coins, 40, 1.2], ['배신의 아이콘', (t, c) => `${c.betray}번 배신함`, (t, c) => c.betray, 1, 2], ['부활 전도사', (t, c) => `친구를 ${c.revive}번 살림`, (t, c) => c.revive, 1, 1.8],
  ['운명의 주인공', (t, c) => `공명 ${c.reso}번`, (t, c) => c.reso, 1, 1.2], ['막타 장인', t => `${t.kills}마리 처치`, t => t.kills, 60, 1.1], ['불사신', () => '한 번도 안 쓰러짐', t => t.down ? 0 : 1, 1, 1.02],
];
export function awards(o) {
  const T = o.tally, out = {}, opt = []; for (const t of T) L.forEach((a, k) => { const v = +a[2](t, t.cnt || {}) || 0; if (v < a[3]) return; const all = T.map(q => +a[2](q, q.cnt || {}) || 0), avg = all.reduce((x, y) => x + y, 0) / T.length; if (T.length > 1 && v < Math.max(...all)) return; opt.push([(T.length > 1 ? v / Math.max(avg, a[3] * .4) : v / a[3]) * a[4], t, k]); });
  const used = new Set(); for (const [, t, k] of opt.sort((a, b) => b[0] - a[0])) if (!out[t.i] && !used.has(k)) { used.add(k); out[t.i] = [L[k][0], L[k][1](t, t.cnt || {})]; } for (const t of T) out[t.i] ||= ['든든한 동료', '묵묵히 제 몫을 함']; return out;
}
