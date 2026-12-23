// 게임 데이터: 숫자를 바꿔 밸런스를 조절할 때는 이 파일만 고치면 됩니다.
export const TAU = Math.PI * 2;
export const ELEM = { phys: ['물리', '#e8e8f0'], smash: ['강타', '#ffb45c'], ice: ['얼음', '#7fe0ff'], fire: ['불', '#ff7a3c'], wind: ['바람', '#a8f0b0'], bolt: ['번개', '#ffe95c'], holy: ['빛', '#fff3b0'], arc: ['비전', '#c79cff'] };

export const CLASSES = {
  w: { name: '전사', hp: 135, spd: 84, color: '#e05a4e', wname: '검', basic: { type: 'slash', range: 36, arc: 1.9, dmg: 13, cd: .46, kb: 60 }, dodge: '방패 막기', dodgeCd: 3.2, desc: '앞에서 버티는 근접 직업. 강타로 얼어붙은 적을 깨뜨려요.', start: ['w1', 'w1', 'w2', 'w3', 'w5', 'w4'], paths: ['pal', 'ber', 'gla'] },
  a: { name: '궁수', hp: 100, spd: 94, color: '#58b368', wname: '활', basic: { type: 'proj', spr: 'arrow', speed: 300, life: .75, dmg: 11, cd: .4, r: 4 }, dodge: '구르기', dodgeCd: 2.2, desc: '빠르게 움직이며 멀리서 쏴요. 치명타와 덫을 써요.', start: ['a1', 'a1', 'a2', 'a3', 'a4', 'a6'], paths: ['sni', 'tra', 'ass'] },
  m: { name: '마법사', hp: 90, spd: 84, color: '#6b7bea', wname: '지팡이', basic: { type: 'proj', spr: 'orb', speed: 210, life: .95, dmg: 13, cd: .5, r: 5, elem: 'arc' }, dodge: '순간이동', dodgeCd: 3.2, desc: '불, 얼음, 번개로 넓은 범위를 공격해요. 속성 연계의 중심이에요.', start: ['m1', 'm1', 'm2', 'm3', 'm4', 'm6'], paths: ['ele', 'sum', 'chr'] },
  h: { name: '힐러', hp: 105, spd: 86, color: '#f0c850', wname: '성물', basic: { type: 'proj', spr: 'light', speed: 230, life: .85, dmg: 11, cd: .46, r: 5 }, dodge: '보호막', dodgeCd: 4.5, desc: '동료를 치료하고 보호해요. 빛 카드로 직접 싸울 수도 있어요.', start: ['h1', 'h2', 'h2', 'h4', 'h6', 'h7'], paths: ['pri', 'inq', 'bar'] },
};
export const PATHS = {
  pal: { cls: 'w', name: '성기사', desc: '빛으로 동료를 지켜요.', stat: { dr: .08, hp: .15 }, cards: ['pal1', 'pal2', 'pal3'], ult: 'pal4' },
  ber: { cls: 'w', name: '광전사', desc: '체력이 낮을수록 강해져요.', stat: { rage: .6, ls: .02 }, cards: ['ber1', 'ber2', 'ber3'], ult: 'ber4' },
  gla: { cls: 'w', name: '검투사', desc: '쉬지 않고 연속으로 공격해요.', stat: { aspd: .2, crit: .08 }, cards: ['gla1', 'gla2', 'gla3'], ult: 'gla4', lock: 1 },
  sni: { cls: 'a', name: '저격수', desc: '강력한 한 발을 노려요.', stat: { crit: .12, atk: .1 }, cards: ['sni1', 'sni2', 'sni3'], ult: 'sni4' },
  tra: { cls: 'a', name: '덫 사냥꾼', desc: '함정으로 싸움터를 지배해요.', stat: { cdr: .1, elem: .15 }, cards: ['tra1', 'tra2', 'tra3'], ult: 'tra4' },
  ass: { cls: 'a', name: '암살자', desc: '숨었다가 급습해요.', stat: { crit: .1, spd: .1 }, cards: ['ass1', 'ass2', 'ass3'], ult: 'ass4', lock: 1 },
  ele: { cls: 'm', name: '원소술사', desc: '속성 연계가 더 강해져요.', stat: { elem: .12, react: .35 }, cards: ['ele1', 'ele2', 'ele3'], ult: 'ele4' },
  sum: { cls: 'm', name: '소환사', desc: '소환수와 함께 싸워요.', stat: { mmax: 1, summon: .3 }, cards: ['sum1', 'sum2', 'sum3'], ult: 'sum4' },
  chr: { cls: 'm', name: '시간술사', desc: '시간을 늦추고 되돌려요.', stat: { cdr: .15, mregen: .15 }, cards: ['chr1', 'chr2', 'chr3'], ult: 'chr4', lock: 1 },
  pri: { cls: 'h', name: '사제', desc: '강력한 회복을 써요.', stat: { heal: .3 }, cards: ['pri1', 'pri2', 'pri3'], ult: 'pri4' },
  inq: { cls: 'h', name: '심판관', desc: '빛으로 적을 태워요.', stat: { elem: .2, crit: .06 }, cards: ['inq1', 'inq2', 'inq3'], ult: 'inq4' },
  bar: { cls: 'h', name: '음유시인', desc: '노래로 파티 전체를 강화해요.', stat: { spd: .08, mregen: .12, buffdur: .3 }, cards: ['bar1', 'bar2', 'bar3'], ult: 'bar4', lock: 1 },
};

export const CARDS = {};
// id, 이름, 소속, 마나, 쿨타임, 속성, 설명({0}=첫 효과의 수치), 효과[], 옵션
const C = (id, name, own, cost, cd, elem, desc, fx, o = {}) => { CARDS[id] = { id, name, own, cost, cd, elem, desc, fx, ...o }; };
const L = { lock: 1 }, U = { ult: 1 };
C('w1', '강타', 'w', 1, 2, 'smash', '앞을 세게 내려쳐 {0} 피해', [{ f: 'slash', range: 46, arc: 1.7, dmg: 28, kb: 170 }]);
C('w2', '돌진', 'w', 2, 5, 'smash', '돌진하며 부딪힌 적에게 {0} 피해', [{ f: 'dash', dist: 115, dmg: 30, r: 20, kb: 120 }]);
C('w3', '방패 올리기', 'w', 1, 6, 'phys', '보호막 {0} 획득', [{ f: 'shield', amt: 25, who: 'self' }]);
C('w4', '도발의 함성', 'w', 2, 9, 'phys', '적을 {1}초간 유인하고 받는 피해 감소', [{ f: 'taunt', r: 140, dur: 4 }, { f: 'buff', who: 'self', k: 'dr', v: .35, dur: 4 }]);
C('w5', '회전 베기', 'w', 2, 4, 'phys', '주변 모든 적에게 {0} 피해', [{ f: 'nova', r: 54, dmg: 32, kb: 80 }]);
C('w6', '대지 가르기', 'w', 3, 6, 'smash', '충격파가 적을 꿰뚫어 {0} 피해', [{ f: 'proj', n: 1, speed: 230, life: .75, dmg: 46, r: 13, pierce: 99, spr: 'wave', kb: 90 }]);
C('w7', '전투의 열기', 'w', 2, 11, 'phys', '6초간 공격 속도 40% 증가', [{ f: 'buff', who: 'self', k: 'aspd', v: .4, dur: 6 }]);
C('w8', '서리 검기', 'w', 2, 5, 'ice', '얼음 검기 3개, 각각 {0} 피해', [{ f: 'proj', n: 3, spread: .5, speed: 220, life: .6, dmg: 18, r: 8, pierce: 3, spr: 'ice' }], L);
C('w9', '방패 투척', 'w', 2, 5, 'smash', '적 4명 사이를 튕기며 {0} 피해', [{ f: 'chain', n: 4, range: 110, dmg: 28 }], L);
C('w10', '최후의 보루', 'w', 4, 16, 'phys', '파티 전체에 보호막 {0}', [{ f: 'shield', amt: 32, who: 'party' }], L);
C('a1', '속사', 'a', 1, 2.2, 'phys', '화살 4발 연사, 각각 {0} 피해', [{ f: 'proj', n: 1, burst: 4, gap: .08, speed: 320, life: .8, dmg: 10, r: 4, spr: 'arrow' }]);
C('a2', '관통 화살', 'a', 2, 4, 'phys', '모든 적을 꿰뚫어 {0} 피해', [{ f: 'proj', n: 1, speed: 420, life: .9, dmg: 40, r: 6, pierce: 99, spr: 'bigarrow' }]);
C('a3', '부채 화살', 'a', 2, 4, 'phys', '화살 7발을 펼쳐 각각 {0} 피해', [{ f: 'proj', n: 7, spread: 1.1, speed: 280, life: .55, dmg: 14, r: 4, spr: 'arrow' }]);
C('a4', '덫 설치', 'a', 2, 6, 'phys', '밟은 적을 묶고 {0} 피해', [{ f: 'trap', r: 34, dmg: 34, root: 1.8, n: 1 }]);
C('a5', '화염 화살', 'a', 2, 5, 'fire', '폭발하는 불화살, {0} 피해', [{ f: 'proj', n: 1, speed: 300, life: .8, dmg: 28, r: 6, boom: 38, spr: 'fire' }]);
C('a6', '질풍 걸음', 'a', 1, 7, 'wind', '바람으로 {0} 피해를 주고 4초간 빨라짐', [{ f: 'nova', r: 46, dmg: 14, kb: 180 }, { f: 'buff', who: 'self', k: 'spd', v: .4, dur: 4 }]);
C('a7', '집중', 'a', 2, 11, 'phys', '6초간 치명타 확률 40% 증가', [{ f: 'buff', who: 'self', k: 'crit', v: .4, dur: 6 }]);
C('a8', '돌풍 화살', 'a', 2, 5, 'wind', '적을 밀어내며 관통, {0} 피해', [{ f: 'proj', n: 1, speed: 300, life: .8, dmg: 28, r: 10, pierce: 99, kb: 220, spr: 'wind' }], L);
C('a9', '화살비', 'a', 4, 9, 'phys', '3초간 화살비, 0.3초마다 {0} 피해', [{ f: 'zone', at: 'aim', r: 52, dur: 3, tick: .3, dmg: 11, look: 'rain' }], L);
C('a10', '번개 화살', 'a', 3, 6, 'bolt', '적 5명에게 이어지는 번개, {0} 피해', [{ f: 'chain', n: 5, range: 120, dmg: 28 }], L);
C('m1', '화염구', 'm', 2, 3, 'fire', '폭발하는 불덩이, {0} 피해', [{ f: 'proj', n: 1, speed: 210, life: 1, dmg: 34, r: 7, boom: 42, spr: 'fire' }]);
C('m2', '얼음 창', 'm', 1, 2, 'ice', '적 3명을 꿰뚫어 {0} 피해', [{ f: 'proj', n: 1, speed: 290, life: .8, dmg: 21, r: 6, pierce: 2, spr: 'ice' }]);
C('m3', '연쇄 번개', 'm', 3, 5, 'bolt', '적 5명에게 이어지며 {0} 피해', [{ f: 'chain', n: 5, range: 115, dmg: 30 }]);
C('m4', '서리 폭발', 'm', 2, 6, 'ice', '주변 적을 얼리고 {0} 피해', [{ f: 'nova', r: 66, dmg: 20, freeze: .9 }]);
C('m5', '돌개바람', 'm', 2, 5, 'wind', '천천히 나아가며 여러 번 {0} 피해', [{ f: 'proj', n: 1, speed: 75, life: 2.2, dmg: 10, r: 16, pierce: 99, rehit: .3, kb: 30, spr: 'tornado' }]);
C('m6', '마력 보호막', 'm', 1, 7, 'arc', '보호막 {0} 획득', [{ f: 'shield', amt: 22, who: 'self' }]);
C('m7', '유성', 'm', 4, 9, 'fire', '큰 유성을 떨어뜨려 {0} 피해', [{ f: 'strike', r: 60, dmg: 88, delay: .8 }]);
C('m8', '눈보라', 'm', 4, 10, 'ice', '4초간 눈보라, 0.5초마다 {0} 피해', [{ f: 'zone', at: 'aim', r: 62, dur: 4, tick: .5, dmg: 12, look: 'snow' }], L);
C('m9', '마나 순환', 'm', 0, 14, 'arc', '마나 {0} 회복', [{ f: 'mana', amt: 4 }], L);
C('m10', '번개 폭풍', 'm', 5, 12, 'bolt', '번개 8개가 쏟아져 각각 {0} 피해', [{ f: 'strike', n: 8, scatter: 85, gap: .12, r: 30, dmg: 32, delay: .3 }], L);
C('h1', '치유의 빛', 'h', 2, 4, 'holy', '체력이 가장 낮은 동료를 {0} 회복', [{ f: 'heal', amt: 28, who: 'lowest' }]);
C('h2', '빛의 창', 'h', 1, 2, 'holy', '빛의 창을 던져 {0} 피해', [{ f: 'proj', n: 1, speed: 300, life: .8, dmg: 23, r: 6, pierce: 1, spr: 'light' }]);
C('h3', '치유의 샘', 'h', 3, 9, 'holy', '4초간 0.5초마다 {0} 회복하는 샘', [{ f: 'zone', at: 'self', r: 50, dur: 4, tick: .5, heal: 5, look: 'heal' }]);
C('h4', '심판', 'h', 2, 4, 'holy', '빛기둥이 내려와 {0} 피해', [{ f: 'strike', r: 38, dmg: 40, delay: .35 }]);
C('h5', '축복', 'h', 2, 9, 'holy', '6초간 파티 공격력 20% 증가', [{ f: 'buff', who: 'party', k: 'atk', v: .2, dur: 6 }]);
C('h6', '보호의 손길', 'h', 2, 8, 'holy', '파티 전체에 보호막 {0}', [{ f: 'shield', amt: 18, who: 'party' }]);
C('h7', '신성 폭발', 'h', 2, 5, 'holy', '주변에 {0} 피해, 파티를 {1} 회복', [{ f: 'nova', r: 58, dmg: 30 }, { f: 'heal', amt: 6, who: 'party' }]);
C('h8', '바람의 기도', 'h', 2, 8, 'wind', '{0} 피해를 주고 파티를 빠르게', [{ f: 'nova', r: 60, dmg: 20, kb: 200 }, { f: 'buff', who: 'party', k: 'spd', v: .25, dur: 4 }], L);
C('h9', '정화의 번개', 'h', 3, 6, 'bolt', '적 4명에게 이어지며 {0} 피해', [{ f: 'chain', n: 4, range: 115, dmg: 30 }], L);
C('h10', '대치유', 'h', 4, 12, 'holy', '파티 전체를 {0} 회복', [{ f: 'heal', amt: 36, who: 'party' }], L);

C('pal1', '신성 강타', 'pal', 2, 4, 'holy', '{0} 피해를 주고 자신을 {1} 회복', [{ f: 'slash', range: 52, arc: 2, dmg: 44, kb: 120 }, { f: 'heal', amt: 9, who: 'self' }]);
C('pal2', '수호 오라', 'pal', 3, 12, 'holy', '6초간 파티가 받는 피해 30% 감소', [{ f: 'buff', who: 'party', k: 'dr', v: .3, dur: 6 }]);
C('pal3', '빛의 방벽', 'pal', 2, 10, 'holy', '적의 탄을 막는 방벽을 5초간 설치', [{ f: 'zone', at: 'self', r: 48, dur: 5, tick: .5, wall: 1, look: 'wall' }]);
C('pal4', '천상의 방패', 'pal', 5, 24, 'holy', '파티 보호막 {0}, 주변에 {1} 피해', [{ f: 'shield', amt: 55, who: 'party' }, { f: 'nova', r: 90, dmg: 90, kb: 160 }], U);
C('ber1', '피의 분노', 'ber', 1, 9, 'phys', '체력 {0}을 쓰고 6초간 공격력 50% 증가', [{ f: 'pain', amt: 12 }, { f: 'buff', who: 'self', k: 'atk', v: .5, dur: 6 }]);
C('ber2', '처형', 'ber', 2, 4, 'smash', '{0} 피해. 체력 35% 이하인 적에게 2배', [{ f: 'slash', range: 50, arc: 1.6, dmg: 48, kb: 100, exec: 2 }]);
C('ber3', '피바람', 'ber', 3, 6, 'phys', '주변에 {0} 피해, 준 피해의 일부 회복', [{ f: 'nova', r: 62, dmg: 48, ls: .2 }]);
C('ber4', '광란', 'ber', 4, 24, 'phys', '8초간 공격력, 공격 속도 60%와 흡혈 증가', [{ f: 'buff', who: 'self', k: 'atk', v: .6, dur: 8 }, { f: 'buff', who: 'self', k: 'aspd', v: .6, dur: 8 }, { f: 'buff', who: 'self', k: 'ls', v: .12, dur: 8 }], U);
C('gla1', '연속 찌르기', 'gla', 2, 4, 'phys', '4번 연속으로 찔러 각각 {0} 피해', [{ f: 'slash', burst: 4, gap: .1, range: 54, arc: .9, dmg: 16, kb: 20 }]);
C('gla2', '반격 태세', 'gla', 2, 9, 'phys', '4초간 피해 절반, 맞으면 크게 반격', [{ f: 'buff', who: 'self', k: 'dr', v: .5, dur: 4 }, { f: 'buff', who: 'self', k: 'thorns', v: 35, dur: 4 }]);
C('gla3', '도약 강타', 'gla', 3, 6, 'smash', '뛰어들어 주변에 {1} 피해', [{ f: 'dash', dist: 130, aim: 1, dmg: 0, r: 1, leap: 1 }, { f: 'nova', r: 56, dmg: 52, kb: 140, delay: .22 }]);
C('gla4', '투기장의 왕', 'gla', 5, 22, 'phys', '2초간 주변을 10번 베어 각각 {0} 피해', [{ f: 'nova', burst: 10, gap: .2, r: 72, dmg: 24, kb: 10 }], U);
C('sni1', '조준 사격', 'sni', 3, 5, 'phys', '정확한 한 발, {0} 피해', [{ f: 'proj', n: 1, speed: 560, life: .8, dmg: 95, r: 5, spr: 'bigarrow' }]);
C('sni2', '약점 포착', 'sni', 2, 10, 'phys', '6초간 주변 적이 받는 피해 30% 증가', [{ f: 'nova', r: 190, dmg: 1, vuln: .3, vdur: 6 }]);
C('sni3', '철갑탄', 'sni', 3, 6, 'smash', '모두 꿰뚫어 {0} 피해', [{ f: 'proj', n: 1, speed: 480, life: .9, dmg: 60, r: 7, pierce: 99, kb: 120, spr: 'bigarrow' }]);
C('sni4', '종말의 한 발', 'sni', 6, 26, 'smash', '화면을 가르는 한 발, {0} 피해', [{ f: 'proj', n: 1, speed: 620, life: 1, dmg: 330, r: 14, pierce: 99, kb: 250, spr: 'wave' }], U);
C('tra1', '얼음 덫', 'tra', 2, 6, 'ice', '얼음 덫 3개, 각각 {0} 피해와 빙결', [{ f: 'trap', n: 3, r: 38, dmg: 26, freeze: 1.2 }]);
C('tra2', '폭발 덫', 'tra', 3, 7, 'fire', '폭발 덫 3개, 각각 {0} 피해', [{ f: 'trap', n: 3, r: 46, dmg: 46 }]);
C('tra3', '덩굴 그물', 'tra', 2, 8, 'phys', '4초간 적을 느리게, 0.5초마다 {0} 피해', [{ f: 'zone', at: 'aim', r: 66, dur: 4, tick: .5, dmg: 9, slow: .7, look: 'vine' }]);
C('tra4', '지뢰밭', 'tra', 5, 22, 'fire', '덫 10개를 뿌려 각각 {0} 피해', [{ f: 'trap', n: 10, r: 50, dmg: 60 }], U);
C('ass1', '은신', 'ass', 2, 10, 'phys', '3초간 숨고 공격력 80% 증가', [{ f: 'buff', who: 'self', k: 'stealth', v: 1, dur: 3 }, { f: 'buff', who: 'self', k: 'atk', v: .8, dur: 4 }]);
C('ass2', '그림자 급습', 'ass', 2, 4, 'phys', '조준한 곳으로 파고들며 {0} 피해', [{ f: 'dash', dist: 160, aim: 1, dmg: 54, r: 24 }]);
C('ass3', '칼날 부채', 'ass', 3, 5, 'phys', '사방으로 칼날 14개, 각각 {0} 피해', [{ f: 'proj', n: 14, spread: TAU, ring: 1, speed: 260, life: .55, dmg: 22, r: 5, pierce: 1, spr: 'arrow' }]);
C('ass4', '죽음의 무도', 'ass', 5, 22, 'phys', '적 사이를 오가며 12번, 각각 {0} 피해', [{ f: 'chain', n: 12, range: 220, dmg: 50, again: 1 }, { f: 'buff', who: 'self', k: 'stealth', v: 1, dur: 1.5 }], U);
C('ele1', '삼원소 탄', 'ele', 3, 5, 'fire', '얼음, 불, 번개 탄, 각각 {0} 피해', [{ f: 'proj', n: 1, off: -.18, speed: 240, life: .9, dmg: 26, r: 7, pierce: 2, spr: 'ice', elem: 'ice' }, { f: 'proj', n: 1, speed: 240, life: .9, dmg: 26, r: 7, boom: 36, spr: 'fire', elem: 'fire' }, { f: 'proj', n: 1, off: .18, speed: 240, life: .9, dmg: 26, r: 7, pierce: 2, spr: 'bolt', elem: 'bolt' }]);
C('ele2', '원소 폭주', 'ele', 2, 12, 'arc', '8초간 속성 피해 50% 증가', [{ f: 'buff', who: 'self', k: 'elem', v: .5, dur: 8 }]);
C('ele3', '서리불꽃', 'ele', 3, 7, 'ice', '얼음 {0} 피해 뒤 불 {1} 피해', [{ f: 'nova', r: 72, dmg: 26, elem: 'ice' }, { f: 'nova', r: 72, dmg: 34, elem: 'fire', delay: .4 }]);
C('ele4', '원소 대폭발', 'ele', 6, 24, 'fire', '모든 원소가 쏟아져 각각 {0} 피해', [{ f: 'strike', n: 5, scatter: 95, gap: .15, r: 48, dmg: 55, delay: .4, elem: 'ice' }, { f: 'strike', n: 5, scatter: 95, gap: .15, r: 48, dmg: 55, delay: .9, elem: 'bolt' }, { f: 'strike', n: 5, scatter: 95, gap: .15, r: 48, dmg: 55, delay: 1.4, elem: 'fire' }], U);
C('sum1', '골렘 소환', 'sum', 3, 9, 'smash', '18초간 싸우는 골렘, 타격당 {0} 피해', [{ f: 'summon', kind: 'golem', n: 1, dur: 18, dmg: 20 }]);
C('sum2', '정령 소환', 'sum', 2, 7, 'arc', '14초간 정령 2마리, 타격당 {0} 피해', [{ f: 'summon', kind: 'wisp', n: 2, dur: 14, dmg: 9 }]);
C('sum3', '정령의 축제', 'sum', 2, 10, 'arc', '소환수 8초 연장, 주변 적에게 {1} 피해', [{ f: 'feast', amt: 8 }, { f: 'nova', r: 60, dmg: 32 }]);
C('sum4', '고대 용 소환', 'sum', 6, 28, 'fire', '20초간 용 소환, 화염탄당 {0} 피해', [{ f: 'summon', kind: 'dragon', n: 1, dur: 20, dmg: 42 }], U);
C('chr1', '시간 감속', 'chr', 2, 8, 'arc', '5초간 적과 적의 탄을 느리게', [{ f: 'zone', at: 'aim', r: 80, dur: 5, tick: .5, slow: .7, look: 'time' }]);
C('chr2', '가속', 'chr', 2, 12, 'arc', '파티의 카드 쿨타임 {0}초 감소', [{ f: 'cdcut', amt: 4 }]);
C('chr3', '시간 되돌리기', 'chr', 1, 14, 'arc', '자신을 {0} 회복하고 마나 {1} 획득', [{ f: 'heal', amt: 30, who: 'self' }, { f: 'mana', amt: 3 }]);
C('chr4', '시간 정지', 'chr', 5, 26, 'arc', '모든 적을 4초간 멈추고 {0} 피해', [{ f: 'nova', r: 600, dmg: 40, freeze: 4 }], U);
C('pri1', '재생의 기도', 'pri', 2, 9, 'holy', '6초간 파티 체력을 초당 {0} 회복', [{ f: 'buff', who: 'party', k: 'regen', v: 5, dur: 6 }]);
C('pri2', '생명의 사슬', 'pri', 3, 6, 'holy', '적 4명에게 {0} 피해, 파티 {1} 회복', [{ f: 'chain', n: 4, range: 120, dmg: 28 }, { f: 'heal', amt: 14, who: 'party' }]);
C('pri3', '성역', 'pri', 4, 13, 'holy', '5초간 치유하며 적의 탄을 막는 성역', [{ f: 'zone', at: 'self', r: 66, dur: 5, tick: .5, heal: 6, wall: 1, look: 'heal' }]);
C('pri4', '기적', 'pri', 6, 28, 'holy', '파티를 {0} 회복하고 보호막 {1}', [{ f: 'heal', amt: 100, who: 'party' }, { f: 'shield', amt: 30, who: 'party' }], U);
C('inq1', '빛의 심판', 'inq', 3, 5, 'holy', '빛기둥 5개, 각각 {0} 피해', [{ f: 'strike', n: 5, scatter: 55, gap: .1, r: 34, dmg: 34, delay: .3 }]);
C('inq2', '속죄의 불꽃', 'inq', 2, 5, 'fire', '폭발하는 성화, {0} 피해', [{ f: 'proj', n: 1, speed: 240, life: .9, dmg: 42, r: 7, boom: 46, spr: 'fire' }]);
C('inq3', '단죄', 'inq', 2, 4, 'holy', '{0} 피해. 체력 35% 이하인 적에게 2배', [{ f: 'slash', range: 60, arc: 1.4, dmg: 42, exec: 2, kb: 60 }]);
C('inq4', '천벌', 'inq', 6, 24, 'holy', '빛기둥 16개가 적을 노려 각각 {0} 피해', [{ f: 'strike', n: 16, seek: 1, scatter: 100, gap: .1, r: 40, dmg: 50, delay: .3 }], U);
C('bar1', '용맹의 노래', 'bar', 2, 9, 'phys', '8초간 파티 공격력 25% 증가', [{ f: 'buff', who: 'party', k: 'atk', v: .25, dur: 8 }]);
C('bar2', '질주의 선율', 'bar', 2, 9, 'wind', '8초간 파티 이동, 공격 속도 20% 증가', [{ f: 'buff', who: 'party', k: 'spd', v: .2, dur: 8 }, { f: 'buff', who: 'party', k: 'aspd', v: .2, dur: 8 }]);
C('bar3', '불협화음', 'bar', 2, 6, 'wind', '{0} 피해를 주고 받는 피해 25% 증가', [{ f: 'nova', r: 74, dmg: 34, vuln: .25, vdur: 5, kb: 120 }]);
C('bar4', '영웅 교향곡', 'bar', 5, 28, 'holy', '10초간 파티의 모든 능력 상승, 마나 회복', [{ f: 'buff', who: 'party', k: 'atk', v: .4, dur: 10 }, { f: 'buff', who: 'party', k: 'aspd', v: .4, dur: 10 }, { f: 'buff', who: 'party', k: 'spd', v: .2, dur: 10 }, { f: 'buff', who: 'party', k: 'regen', v: 4, dur: 10 }, { f: 'mana', amt: 4, who: 'party' }], U);
C('curse', '저주', 'x', 2, 1, 'phys', '아무 효과도 없어요. 키오스크에서 제거하세요.', [], { curse: 1 });

// 무기 개조 카드 (공용)
export const MODS = {
  multi: { name: '다중 공격', desc: '발사체 +1, 피해 20% 감소. 검은 범위 증가', s: { multi: 1, basic: -.2 } },
  pierce: { name: '관통', desc: '발사체가 적 1명을 더 관통. 검은 사거리 증가', s: { pierce: 1 } },
  rapid: { name: '속사 장치', desc: '공격 속도 +20%', s: { aspd: .2 } },
  heavy: { name: '중화기', desc: '기본 공격 +30%, 공격 속도 -8%', s: { basic: .3, aspd: -.08 } },
  frost: { name: '서리 코팅', desc: '기본 공격이 25% 확률로 얼음 부여', s: { pIce: .25 } },
  flame: { name: '화염 코팅', desc: '기본 공격이 25% 확률로 불 부여', s: { pFire: .25 } },
  spark: { name: '번개 코팅', desc: '기본 공격이 15% 확률로 번개 연쇄', s: { pBolt: .15 } },
  size: { name: '거대화', desc: '기본 공격 크기 +40%', s: { size: .4 } },
  homing: { name: '유도 장치', desc: '발사체가 적을 따라감. 검은 각도 증가', s: { homing: 1 }, lock: 1 },
  vamp: { name: '흡혈 칼날', desc: '기본 공격 피해의 4% 회복', s: { bls: .04 }, lock: 1 },
  siphon: { name: '마나 흡수', desc: '기본 공격 적중 시 마나 조금 회복', s: { siphon: .1 }, lock: 1 },
  burst: { name: '폭발탄', desc: '기본 공격으로 처치하면 적이 폭발', s: { burst: 1 }, lock: 1 },
};
export const RAR = { c: ['일반', '#c8ccd8'], r: ['희귀', '#6fb4ff'], e: ['영웅', '#c88bff'] };
export const GEAR = {
  w0: { slot: 'w', pre: '낡은', rar: 'c', slots: 2, s: {}, desc: '기본 무기', base: 1 },
  w1: { slot: 'w', pre: '단단한', rar: 'c', slots: 2, s: { basic: .25 }, price: 45 }, w2: { slot: 'w', pre: '가벼운', rar: 'c', slots: 2, s: { aspd: .15 }, price: 45 },
  w3: { slot: 'w', pre: '서리 깃든', rar: 'r', slots: 3, s: { basic: .3, pIce: .2 }, price: 80 }, w4: { slot: 'w', pre: '불타는', rar: 'r', slots: 3, s: { basic: .3, pFire: .2 }, price: 80 },
  w5: { slot: 'w', pre: '마력의', rar: 'r', slots: 3, s: { atk: .12, mregen: .1 }, price: 85 }, w6: { slot: 'w', pre: '거인의', rar: 'e', slots: 4, s: { basic: .8, aspd: -.1, size: .3 }, price: 130 },
  w7: { slot: 'w', pre: '폭풍의', rar: 'e', slots: 4, s: { basic: .4, aspd: .2, pBolt: .15 }, price: 130 }, w8: { slot: 'w', pre: '영웅의', rar: 'e', slots: 4, s: { atk: .25, crit: .1 }, price: 140 },
  a1: { slot: 'a', name: '가죽 갑옷', rar: 'c', s: { hp: .1 }, price: 35 }, a2: { slot: 'a', name: '사슬 갑옷', rar: 'c', s: { dr: .08 }, price: 40 }, a3: { slot: 'a', name: '마법사의 로브', rar: 'r', s: { mmax: 2, mregen: .1 }, price: 70 },
  a4: { slot: 'a', name: '강철 판금', rar: 'r', s: { dr: .14, hp: .12, spd: -.04 }, price: 75 }, a5: { slot: 'a', name: '용비늘 갑옷', rar: 'e', s: { dr: .15, hp: .25 }, price: 120 },
  t1: { slot: 't', name: '구리 반지', rar: 'c', s: { crit: .06 }, price: 30 }, t2: { slot: 't', name: '바람 망토', rar: 'c', s: { spd: .1, dodgecd: .15 }, price: 40 }, t3: { slot: 't', name: '원소 목걸이', rar: 'r', s: { elem: .2 }, price: 70 },
  t4: { slot: 't', name: '치유사의 팔찌', rar: 'r', s: { heal: .25, hp: .08 }, price: 65 }, t5: { slot: 't', name: '시간의 고리', rar: 'e', s: { cdr: .15, mregen: .1 }, price: 120 }, t6: { slot: 't', name: '왕의 인장', rar: 'e', s: { atk: .15, crit: .1, gold: .15 }, price: 125 },
};
export const ARTS = {
  feather: { name: '깃털 부츠', desc: '구덩이에 떨어져도 피해 없음', s: { nofall: 1, spd: .05 } }, spikes: { name: '징 박힌 신발', desc: '얼음에서 미끄러지지 않고 조금 빨라짐', s: { noslip: 1, spd: .07 } }, lavaboot: { name: '용암 장화', desc: '용암 피해 없음, 최대 체력 증가', s: { nolava: 1, hp: .06 } },
  crystal: { name: '마나 수정', desc: '최대 마나 +2', s: { mmax: 2 } }, heart: { name: '마력 심장', desc: '마나 회복 +15%', s: { mregen: .15 } }, coin: { name: '행운의 동전', desc: '얻는 돈 +25%', s: { gold: .25 } },
  glass: { name: '유리 대포', desc: '공격력 +30%, 최대 체력 -20%', s: { atk: .3, hp: -.2 } }, shell: { name: '거북 등껍질', desc: '받는 피해 -10%', s: { dr: .1 } }, fang: { name: '흡혈 송곳니', desc: '모든 피해의 2% 회복', s: { ls: .02 } },
  glove: { name: '날쌘 장갑', desc: '공격 속도 +12%', s: { aspd: .12 } }, hourglass: { name: '모래시계', desc: '카드 쿨타임 -10%', s: { cdr: .1 } }, resonator: { name: '속성 공명기', desc: '속성 연계 피해 +40%', s: { react: .4 } },
  lens: { name: '예리한 렌즈', desc: '치명타 확률 +10%', s: { crit: .1 } }, seed: { name: '생명의 씨앗', desc: '방을 깰 때마다 체력 8 회복', s: { roomheal: 8 } }, thorn: { name: '복수의 가시', desc: '맞으면 주변 적에게 10 피해', s: { thorns: 10 } },
  phoenix: { name: '불사조 깃털', desc: '쓰러질 때 한 번 스스로 부활', s: { phoenix: 1 } }, medal: { name: '영웅의 훈장', desc: '최대 체력 +20%', s: { hp: .2 } }, tuner: { name: '원소 조율기', desc: '속성 피해 +15%', s: { elem: .15 } },
};
export const CONS = { hp: { name: '회복 물약', desc: '체력 45% 회복', price: 20, icon: '🧪' }, mp: { name: '마나 물약', desc: '마나 완전 회복, 쿨타임 초기화', price: 20, icon: '💧' }, bomb: { name: '폭탄', desc: '조준한 곳에 큰 폭발', price: 25, icon: '💣' } };
export const STAT_KO = { atk: '공격력', basic: '기본 공격', aspd: '공격 속도', crit: '치명타', hp: '최대 체력', dr: '피해 감소', spd: '이동 속도', mregen: '마나 회복', mmax: '최대 마나', cdr: '쿨타임 감소', heal: '치유량', gold: '돈 획득', dodgecd: '회피 쿨타임 감소', elem: '속성 피해', size: '공격 크기', pIce: '얼음 부여', pFire: '불 부여', pBolt: '번개 연쇄' };
export const statText = s => Object.entries(s).map(([k, v]) => `${STAT_KO[k] || k} ${v > 0 ? '+' : ''}${k === 'mmax' ? v : Math.round(v * 100) + '%'}`).join(', ');
export const gearName = (id, cls) => GEAR[id].name || `${GEAR[id].pre} ${CLASSES[cls].wname}`;

// 적: ai 종류는 ai.js 참고
export const ENEMIES = {
  slime: { name: '얼음 슬라임', ai: 'chase', hp: 34, dmg: 8, spd: 40, r: 7, split: 'mini', cost: 2 }, mini: { name: '꼬마 슬라임', ai: 'chase', hp: 10, dmg: 5, spd: 58, r: 5, cost: 1 },
  bat: { name: '서리 박쥐', ai: 'fly', hp: 18, dmg: 7, spd: 72, r: 6, cost: 1 }, icearch: { name: '고드름 궁수', ai: 'shoot', hp: 28, dmg: 9, spd: 42, r: 7, n: 1, bs: 125, cost: 2 },
  golem: { name: '눈덩이 골렘', ai: 'charge', hp: 62, dmg: 14, spd: 34, r: 10, cost: 3 }, wisp: { name: '얼음 정령', ai: 'ring', hp: 36, dmg: 8, spd: 26, r: 7, n: 8, bs: 80, cost: 3 },
  lslime: { name: '용암 슬라임', ai: 'chase', hp: 46, dmg: 10, spd: 44, r: 7, trail: 1, cost: 2 }, imp: { name: '불꽃 임프', ai: 'shoot', hp: 34, dmg: 10, spd: 50, r: 7, n: 3, bs: 120, cost: 2 },
  bomb: { name: '폭탄 도깨비', ai: 'bomb', hp: 28, dmg: 22, spd: 74, r: 7, cost: 2 }, hound: { name: '화염 사냥개', ai: 'charge', hp: 48, dmg: 14, spd: 58, r: 8, cost: 3 }, turtle: { name: '화산 거북', ai: 'turret', hp: 88, dmg: 11, spd: 12, r: 10, n: 12, bs: 75, cost: 4 },
  cloud: { name: '구름 정령', ai: 'fly', hp: 36, dmg: 11, spd: 78, r: 7, shot: 1, bs: 100, cost: 2 }, lancer: { name: '천공 창병', ai: 'charge', hp: 68, dmg: 17, spd: 56, r: 8, cost: 3 }, larch: { name: '빛의 궁수', ai: 'shoot', hp: 46, dmg: 13, spd: 50, r: 7, n: 2, bs: 190, cost: 3 },
  statue: { name: '석상 수호병', ai: 'slam', hp: 120, dmg: 20, spd: 32, r: 10, cost: 4 }, rune: { name: '룬 사제', ai: 'priest', hp: 58, dmg: 11, spd: 34, r: 7, n: 6, bs: 85, cost: 4 },
  frost: { name: '서리 거인', boss: 1, hp: 1700, dmg: 15, spd: 36, r: 20 }, dragon: { name: '용암 드래곤', boss: 1, hp: 3500, dmg: 17, spd: 46, r: 20 }, guard: { name: '타락한 수호신', boss: 1, hp: 5600, dmg: 20, spd: 46, r: 18 }, star: { name: '별을 삼킨 자', boss: 1, hp: 8200, dmg: 22, spd: 40, r: 20 },
};
export const CHAPTERS = [
  { name: '얼음 동굴', foes: ['slime', 'bat', 'icearch', 'golem', 'wisp'], boss: 'frost', hz: 'i', col: { bg: '#0b1220', f1: '#29405f', f2: '#2d4668', w1: '#5f86ac', w2: '#3a5878', wt: '#a9d4ee' } },
  { name: '화산', foes: ['lslime', 'imp', 'bomb', 'hound', 'turtle'], boss: 'dragon', hz: 'l', col: { bg: '#140807', f1: '#40292a', f2: '#48302e', w1: '#6e3d35', w2: '#46231f', wt: '#a8624c' } },
  { name: '천공 신전', foes: ['cloud', 'lancer', 'larch', 'statue', 'rune'], boss: 'guard', hz: 'o', col: { bg: '#5d8fc4', f1: '#b9b39e', f2: '#c4bea9', w1: '#ece6d2', w2: '#a59b80', wt: '#fffbe9' } },
  { name: '별의 심연', foes: ['cloud', 'imp', 'wisp'], boss: 'star', hz: 'o', col: { bg: '#07040f', f1: '#2a2142', f2: '#30264b', w1: '#574886', w2: '#352a5a', wt: '#9d86e0' } },
];
export const ZONES = { battle: ['격전지', '적이 많지만 돈을 더 얻어요', '⚔️'], elite: ['정예의 소굴', '강한 엘리트가 아티팩트를 지켜요', '💀'], event: ['수상한 제단', '이득과 저주 사이의 선택이 기다려요', '❓'], puzzle: ['봉인된 보물', '힘을 합쳐 퍼즐을 풀어요', '🧩'], mini: ['놀이터', '미니게임에서 이기면 돈을 더 받아요', '🎲'] };
// 이벤트 선택지 효과(op)는 world.js 참고
export const EVENTS = {
  altar: { name: '피의 제단', text: '제단이 피를 원한다. 대가는 확실해 보인다.', opts: [['피를 바친다 (체력 30% → 아티팩트)', 'blood'], ['조용히 떠난다', 'none']] },
  chest: { name: '저주받은 상자', text: '금화가 가득하지만, 상자가 숨을 쉬고 있다.', opts: [['연다 (90골드 + 저주 카드)', 'curse'], ['발로 찬다 (15골드)', 'g15']] },
  well: { name: '지혜의 샘', text: '맑은 물에 내 덱이 비친다.', opts: [['마신다 (체력 50% 회복)', 'heal'], ['카드를 담근다 (무작위 카드 강화)', 'up']] },
  gamble: { name: '해골 도박꾼', text: '"동전 던지기 한 판, 어때?"', opts: [['30골드를 건다 (50%로 90골드)', 'bet'], ['거절한다', 'none']] },
  camp: { name: '잊힌 훈련장', text: '낡은 허수아비가 아직 서 있다.', opts: [['체력을 단련한다 (최대 체력 +10%)', 'thp'], ['검을 휘두른다 (공격력 +6%)', 'tatk']] },
  trader: { name: '떠돌이 상인', text: '"무거운 짐을 덜어 드리지요."', opts: [['약한 카드를 맡긴다 (시작 카드 1장 제거)', 'rm'], ['카드를 갈아 달라 한다 (40골드, 2장 강화)', 'up2'], ['지나친다', 'none']] },
};
export const DIFF = { easy: { name: '쉬움', hp: .85, dmg: .7 }, normal: { name: '보통', hp: 1.12, dmg: 1.15 }, hard: { name: '어려움', hp: 1.4, dmg: 1.5, ff: .15 } };
export const ASC = ['기본', '적 체력 +12%', '적 피해 +12%', '키오스크 가격 +20%', '엘리트가 더 자주 등장', '회복량 -20%', '보스 체력 +20%', '적 이동 속도 +10%', '얻는 돈 -20%', '저주 카드 1장을 갖고 시작', '보스가 더 빠르게 공격'];
export const EMOTES = ['👍', '😂', '😭', '😡', '❤️', '💀', '👻', '🙏'];
export const QUICK = ['도와줘!', '나 돈 없어 ㅠㅠ', '살려줘…', '여기로 와!', '잠깐만!', '나이스!', '가자!', '미안 ㅋㅋ'];
export const UNLOCKS = [['card', 'w9'], ['card', 'a10'], ['card', 'm9'], ['card', 'h8'], ['path', 'gla'], ['path', 'ass'], ['path', 'chr'], ['path', 'bar'], ['mod', 'homing'], ['card', 'w8'], ['card', 'a8'], ['card', 'm8'], ['card', 'h10'], ['mod', 'siphon'], ['card', 'w10'], ['card', 'a9'], ['card', 'm10'], ['card', 'h9'], ['mod', 'vamp'], ['mod', 'burst']];
export const xpNeed = lv => 80 + lv * 15;
export const PRICE = { art: 75, up: lv => 30 + lv * 12, rm: n => 30 + n * 15, gacha: 25, revive: n => 40 + n * 20 };
export const UPMUL = [1, 1.35, 1.75], UPCD = [1, .88, .78];
export function cardDesc(id, lv = 0) {
  const c = CARDS[id];
  return c.desc.replace(/\{(\d)\}/g, (_, i) => { const e = c.fx[+i] || {}, v = e.dmg ?? e.amt ?? e.heal; return v == null ? (e.dur ?? e.v ?? '') : (e.dmg != null || e.f === 'heal' || e.f === 'shield' || e.heal ? Math.round(v * UPMUL[lv]) : v); });
}
export const kioskPrice = (n, asc) => Math.round(n * (asc >= 3 ? 1.2 : 1));
