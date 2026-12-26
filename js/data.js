// 게임 데이터: 숫자를 바꿔 밸런스를 조절할 때는 이 파일만 고치면 됩니다.
export const TAU = Math.PI * 2;
export const ELEM = { phys: ['물리', '#e8e8f0'], smash: ['강타', '#ffb45c'], ice: ['얼음', '#7fe0ff'], fire: ['불', '#ff7a3c'], wind: ['바람', '#a8f0b0'], bolt: ['번개', '#ffe95c'], holy: ['빛', '#fff3b0'], arc: ['비전', '#c79cff'] };

export const CLASSES = {
  w: { name: '전사', hp: 135, spd: 84, color: '#e05a4e', wname: '검', basic: { type: 'slash', range: 36, arc: 1.9, dmg: 13, cd: .46, kb: 60 }, dodge: '방패 막기', dodgeCd: 3.2, desc: '앞에서 버티는 근접 직업. 강타로 얼어붙은 적을 깨뜨려요.', start: ['w1', 'w1', 'w2', 'w3', 'w5', 'w4'], paths: ['pal', 'ber', 'gla'] },
  a: { name: '궁수', hp: 100, spd: 94, color: '#58b368', wname: '활', basic: { type: 'proj', spr: 'arrow', speed: 300, life: .75, dmg: 11, cd: .4, r: 4 }, dodge: '구르기', dodgeCd: 2.2, desc: '빠르게 움직이며 멀리서 쏴요. 치명타와 덫을 써요.', start: ['a1', 'a1', 'a2', 'a3', 'a4', 'a6'], paths: ['sni', 'tra', 'ass'] },
  m: { name: '마법사', hp: 90, spd: 84, color: '#6b7bea', wname: '지팡이', basic: { type: 'proj', spr: 'orb', speed: 210, life: .95, dmg: 13, cd: .5, r: 5, elem: 'arc' }, dodge: '순간이동', dodgeCd: 3.2, desc: '불, 얼음, 번개로 넓은 범위를 공격해요. 속성 연계의 중심이에요.', start: ['m1', 'm1', 'm2', 'm3', 'm4', 'm6'], paths: ['ele', 'sum', 'chr'] },
  h: { name: '힐러', hp: 105, spd: 86, color: '#f0c850', wname: '성물', basic: { type: 'proj', spr: 'light', speed: 230, life: .85, dmg: 11, cd: .46, r: 5 }, dodge: '보호막', dodgeCd: 4.5, desc: '동료를 치료하고 보호해요. 빛 카드로 직접 싸울 수도 있어요.', start: ['h1', 'h2', 'h2', 'h4', 'h6', 'h7'], paths: ['pri', 'inq', 'bar'] },
  t: { name: '도적', hp: 92, spd: 100, color: '#a06ae0', wname: '단검', basic: { type: 'slash', range: 30, arc: 1.5, dmg: 9, cd: .28, kb: 25 }, dodge: '그림자 걸음', dodgeCd: 2.6, desc: '빠르게 파고들어 치명타를 넣고 돈을 훔쳐요.', start: ['t1', 't1', 't2', 't3', 't4', 't5'], paths: ['duk', 'pha'], s: { crit: .12 }, hidden: { k: 'curse', n: 3, desc: '저주의 방을 3번 깨기' } },
  e: { name: '기계공', hp: 100, spd: 82, color: '#f08a3a', wname: '증기총', basic: { type: 'proj', spr: 'bolt2', speed: 290, life: .7, dmg: 13, cd: .46, r: 5 }, dodge: '로켓 점프', dodgeCd: 3.4, desc: '포탑과 지뢰를 깔고 폭발로 싸워요.', start: ['e1', 'e1', 'e2', 'e3', 'e4', 'e6'], paths: ['gnr', 'mek'], s: { summon: .1 }, hidden: { k: 'fuse', n: 5, desc: '대장간에서 카드를 5번 융합하기' } },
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
  duk: { cls: 't', name: '결투가', desc: '한 명에게 끝없이 칼을 꽂아요.', stat: { aspd: .15, crit: .1 }, cards: ['duk1', 'duk2', 'duk3'], ult: 'duk4' },
  pha: { cls: 't', name: '괴도', desc: '분신과 카드로 모두를 속여요.', stat: { gold: .3, cdr: .1 }, cards: ['pha1', 'pha2', 'pha3'], ult: 'pha4' },
  gnr: { cls: 'e', name: '포격수', desc: '더 크게, 더 많이 터뜨려요.', stat: { atk: .1, elem: .15 }, cards: ['gnr1', 'gnr2', 'gnr3'], ult: 'gnr4' },
  mek: { cls: 'e', name: '정비공', desc: '포탑과 로봇 부대를 만들어요.', stat: { summon: .4, mregen: .1 }, cards: ['mek1', 'mek2', 'mek3'], ult: 'mek4' },
  bar: { cls: 'h', name: '음유시인', desc: '노래로 파티 전체를 강화해요.', stat: { spd: .08, mregen: .12, buffdur: .3 }, cards: ['bar1', 'bar2', 'bar3'], ult: 'bar4', lock: 1 },
};

// 융합 카드는 'w1+m2'처럼 두 id를 이은 이름으로 불러오면 그때 만들어집니다
const BASE = {}, FUSED = {};
export const CARDS = new Proxy(BASE, { get: (t, k) => t[k] ?? (typeof k === 'string' && k.includes('+') ? FUSED[k] ||= fuse(k) : undefined) });
// id, 이름, 소속, 마나, 쿨타임, 속성, 설명({0}=첫 효과의 수치), 효과[], 옵션
const C = (id, name, own, cost, cd, elem, desc, fx, o = {}) => { BASE[id] = { id, name, own, cost, cd, elem, desc, fx, ...o }; };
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
// 마을 훈련장에서 여는 카드
C('w11', '화염 가르기', 'w', 2, 5, 'fire', '불타는 검기로 {0} 피해', [{ f: 'proj', n: 1, speed: 210, life: .7, dmg: 38, r: 14, pierce: 99, spr: 'fire', kb: 60 }], L);
C('a11', '빛의 화살', 'a', 2, 4, 'holy', '빛 화살 3발이 적을 쫓아 각각 {0} 피해', [{ f: 'proj', n: 3, spread: .6, speed: 250, life: 1.1, dmg: 18, r: 5, homing: 1, spr: 'light' }], L);
C('m11', '중력 구슬', 'm', 3, 8, 'arc', '적을 끌어모으고 {1} 피해', [{ f: 'zone', at: 'aim', r: 80, dur: 1.6, tick: .2, pull: 1, dmg: 4, look: 'time' }, { f: 'strike', r: 60, dmg: 58, delay: 1.6 }], L);
C('h11', '빛의 낫', 'h', 2, 5, 'holy', '커다란 빛의 낫, {0} 피해', [{ f: 'slash', range: 66, arc: 2.6, dmg: 42, kb: 80 }], L);
C('w12', '벼락 내려찍기', 'w', 3, 7, 'bolt', '뛰어들어 번개로 {1} 피해', [{ f: 'dash', dist: 110, aim: 1, dmg: 0, r: 1 }, { f: 'nova', r: 60, dmg: 54, kb: 100, delay: .2 }], L);
C('a12', '빙결 사격', 'a', 2, 6, 'ice', '적을 얼리는 화살 5발, 각각 {0} 피해', [{ f: 'proj', n: 5, spread: .8, speed: 280, life: .6, dmg: 14, r: 5, freeze: .8, spr: 'ice' }], L);
C('m12', '비전 광선', 'm', 4, 8, 'arc', '모두 꿰뚫는 광선, {0} 피해', [{ f: 'proj', n: 1, speed: 560, life: .8, dmg: 92, r: 12, pierce: 99, spr: 'wave' }], L);
C('h12', '수호 정령', 'h', 3, 10, 'holy', '16초간 정령 2마리, 타격당 {0} 피해', [{ f: 'summon', kind: 'wisp', n: 2, dur: 16, dmg: 11 }], L);
// 도적
C('t1', '표창 세례', 't', 1, 2.2, 'phys', '표창 3개, 각각 {0} 피해', [{ f: 'proj', n: 3, spread: .35, speed: 330, life: .6, dmg: 12, r: 5, spr: 'shuri' }]);
C('t2', '그림자 찌르기', 't', 2, 4, 'phys', '파고들며 {0} 피해', [{ f: 'dash', dist: 120, dmg: 34, r: 20, kb: 40 }]);
C('t3', '소매치기', 't', 1, 5, 'phys', '{0} 피해를 주고 맞힌 적마다 3골드 획득', [{ f: 'slash', range: 40, arc: 2, dmg: 20, steal: 3, kb: 30 }]);
C('t4', '연막탄', 't', 2, 9, 'wind', '적을 느리게 하고 3초간 은신', [{ f: 'zone', at: 'self', r: 60, dur: 3, tick: .5, dmg: 5, slow: .6, look: 'smoke' }, { f: 'buff', who: 'self', k: 'stealth', v: 1, dur: 3 }]);
C('t5', '급소 찌르기', 't', 2, 4, 'smash', '{0} 피해. 체력 35% 이하인 적에게 2.5배', [{ f: 'slash', range: 42, arc: 1.2, dmg: 40, exec: 2.5, kb: 40 }]);
C('t6', '폭죽 상자', 't', 2, 6, 'fire', '폭죽 6개가 각각 {0} 피해', [{ f: 'strike', n: 6, scatter: 60, gap: .08, r: 26, dmg: 20, delay: .35 }]);
C('t7', '칼날 춤', 't', 3, 6, 'phys', '주변을 5번 베어 각각 {0} 피해', [{ f: 'nova', burst: 5, gap: .12, r: 48, dmg: 15, kb: 5 }]);
C('t8', '서리 단검', 't', 2, 5, 'ice', '얼음 단검 5개, 각각 {0} 피해', [{ f: 'proj', n: 5, spread: .9, speed: 290, life: .5, dmg: 13, r: 5, spr: 'ice' }], L);
C('t9', '행운의 동전', 't', 1, 10, 'phys', '6초간 치명타 35% 증가', [{ f: 'buff', who: 'self', k: 'crit', v: .35, dur: 6 }], L);
C('t10', '번개 갈고리', 't', 3, 6, 'bolt', '적 5명을 잇는 갈고리, {0} 피해', [{ f: 'chain', n: 5, range: 115, dmg: 28 }], L);
C('duk1', '도발적인 찌르기', 'duk', 2, 4, 'phys', '6번 찔러 각각 {0} 피해', [{ f: 'slash', burst: 6, gap: .07, range: 48, arc: .8, dmg: 13, kb: 6 }]);
C('duk2', '받아치기', 'duk', 2, 8, 'phys', '3초간 피해 60% 감소, 맞으면 반격', [{ f: 'buff', who: 'self', k: 'dr', v: .6, dur: 3 }, { f: 'buff', who: 'self', k: 'thorns', v: 40, dur: 3 }]);
C('duk3', '질풍 돌격', 'duk', 3, 6, 'wind', '돌격하며 {0}, 도착해서 {1} 피해', [{ f: 'dash', dist: 150, dmg: 36, r: 22 }, { f: 'nova', r: 50, dmg: 32, kb: 160, delay: .25 }]);
C('duk4', '천 번의 칼날', 'duk', 5, 22, 'phys', '적 사이를 오가며 16번, 각각 {0} 피해', [{ f: 'chain', n: 16, range: 220, dmg: 38, again: 1 }], U);
C('pha1', '카드 던지기', 'pha', 2, 3, 'arc', '적을 쫓는 카드 5장, 각각 {0} 피해', [{ f: 'proj', n: 5, spread: 1.4, speed: 240, life: 1.1, dmg: 14, r: 5, homing: 1, spr: 'cardp' }]);
C('pha2', '분신술', 'pha', 2, 10, 'arc', '10초간 함께 싸우는 분신', [{ f: 'summon', kind: 'clone', n: 1, dur: 10, dmg: 15 }]);
C('pha3', '대도둑의 밤', 'pha', 3, 9, 'phys', '주변에 {0} 피해, 맞힌 적마다 5골드', [{ f: 'nova', r: 74, dmg: 40, steal: 5 }]);
C('pha4', '인생은 한 방', 'pha', 5, 24, 'arc', '카드 24장을 뿌려 각각 {0} 피해', [{ f: 'proj', burst: 3, gap: .18, n: 8, ring: 1, spread: TAU, speed: 230, life: 1, dmg: 32, r: 6, pierce: 1, homing: 1, spr: 'cardp' }], U);
// 기계공
C('e1', '유탄', 'e', 1, 2.4, 'fire', '터지는 유탄, {0} 피해', [{ f: 'proj', n: 1, speed: 230, life: .7, dmg: 23, r: 6, boom: 34, spr: 'fire' }]);
C('e2', '자동 포탑', 'e', 2, 8, 'phys', '16초간 포탑, 발당 {0} 피해', [{ f: 'summon', kind: 'turret', n: 1, dur: 16, dmg: 11 }]);
C('e3', '지뢰 매설', 'e', 2, 6, 'fire', '지뢰 2개, 각각 {0} 피해', [{ f: 'trap', n: 2, r: 42, dmg: 38 }]);
C('e4', '전기 충격', 'e', 2, 5, 'bolt', '적 4명에게 이어지며 {0} 피해', [{ f: 'chain', n: 4, range: 105, dmg: 25 }]);
C('e5', '기름 유출', 'e', 1, 7, 'phys', '4초간 적을 느리게, 0.5초마다 {0} 피해', [{ f: 'zone', at: 'aim', r: 60, dur: 4, tick: .5, dmg: 5, slow: .7, look: 'oil' }]);
C('e6', '방벽 장치', 'e', 2, 10, 'phys', '5초간 적의 탄을 막는 방벽', [{ f: 'zone', at: 'self', r: 46, dur: 5, tick: .5, wall: 1, look: 'wall' }, { f: 'shield', amt: 14, who: 'self' }]);
C('e7', '대형 스패너', 'e', 2, 4, 'smash', '스패너로 쳐서 {0} 피해', [{ f: 'slash', range: 46, arc: 2.2, dmg: 42, kb: 200 }]);
C('e8', '냉각 가스', 'e', 2, 6, 'ice', '주변을 얼리며 {0} 피해', [{ f: 'nova', r: 62, dmg: 22, freeze: .7 }], L);
C('e9', '과부하', 'e', 2, 11, 'bolt', '6초간 공격 속도 45% 증가', [{ f: 'buff', who: 'self', k: 'aspd', v: .45, dur: 6 }], L);
C('e10', '로켓 다발', 'e', 4, 9, 'fire', '유도 로켓 6발, 각각 {0} 피해', [{ f: 'proj', n: 6, spread: 1.6, speed: 190, life: 1.4, dmg: 24, r: 6, homing: 1, boom: 30, spr: 'fire' }], L);
C('gnr1', '고폭탄', 'gnr', 3, 5, 'fire', '큰 폭발, {0} 피해', [{ f: 'strike', r: 64, dmg: 66, delay: .5 }]);
C('gnr2', '연발 사격', 'gnr', 2, 5, 'phys', '10발을 퍼부어 각각 {0} 피해', [{ f: 'proj', n: 1, burst: 10, gap: .06, speed: 320, life: .7, dmg: 10, r: 5, spr: 'bolt2' }]);
C('gnr3', '반동 포격', 'gnr', 3, 6, 'smash', '{0} 피해를 주고 적을 멀리 날림', [{ f: 'slash', range: 84, arc: 1.3, dmg: 56, kb: 320 }]);
C('gnr4', '융단 폭격', 'gnr', 6, 25, 'fire', '폭탄 14개가 떨어져 각각 {0} 피해', [{ f: 'strike', n: 14, scatter: 130, gap: .1, r: 48, dmg: 56, delay: .5 }], U);
C('mek1', '쌍둥이 포탑', 'mek', 3, 9, 'phys', '16초간 포탑 2대, 발당 {0} 피해', [{ f: 'summon', kind: 'turret', n: 2, dur: 16, dmg: 12 }]);
C('mek2', '수리 드론', 'mek', 2, 9, 'holy', '5초간 0.5초마다 {0} 회복', [{ f: 'zone', at: 'self', r: 54, dur: 5, tick: .5, heal: 5, look: 'heal' }]);
C('mek3', '총동원', 'mek', 2, 10, 'bolt', '소환수 8초 연장, 소환수 주변에 피해', [{ f: 'feast', amt: 8 }]);
C('mek4', '거대 로봇', 'mek', 6, 28, 'smash', '20초간 거대 로봇, 타격당 {0} 피해', [{ f: 'summon', kind: 'mech', n: 1, dur: 20, dmg: 60 }], U);
C('curse', '저주', 'x', 2, 1, 'phys', '아무 효과도 없어요. 키오스크에서 제거하세요.', [], { curse: 1 });

// ---------- 융합: 두 카드의 효과를 합치고, 속성 조합에 따라 덤이 붙습니다 ----------
export const FUSE = {
  'fire+ice': ['증기 폭발', { f: 'nova', r: 70, dmg: 26, elem: 'wind', kb: 160, delay: .3 }], 'ice+smash': ['빙하 분쇄', { f: 'nova', r: 60, dmg: 30, elem: 'smash', delay: .25 }], 'fire+wind': ['불꽃 회오리', { f: 'proj', n: 1, speed: 80, life: 2, dmg: 11, r: 16, pierce: 99, rehit: .3, elem: 'fire', spr: 'tornado' }],
  'bolt+ice': ['초전도', { f: 'chain', n: 6, range: 130, dmg: 20, elem: 'bolt' }], 'bolt+fire': ['과열 플라스마', { f: 'strike', n: 3, scatter: 50, gap: .12, r: 34, dmg: 24, delay: .3, elem: 'fire' }], 'holy+smash': ['천벌의 망치', { f: 'strike', r: 46, dmg: 40, delay: .35, elem: 'holy' }],
  'holy+ice': ['다이아몬드 가루', { f: 'shield', amt: 16, who: 'party' }], 'fire+holy': ['불사조의 숨결', { f: 'heal', amt: 10, who: 'party' }], 'bolt+holy': ['빛의 속도', { f: 'buff', who: 'party', k: 'spd', v: .25, dur: 4 }], 'arc+fire': ['마력 폭주', { f: 'mana', amt: 2 }], 'arc+ice': ['절대 영도', { f: 'nova', r: 60, dmg: 14, elem: 'ice', freeze: 1, delay: .2 }], 'arc+bolt': ['시공 균열', { f: 'cdcut', amt: 1.5 }],
  'bolt+wind': ['폭풍우', { f: 'chain', n: 4, range: 120, dmg: 20, elem: 'bolt' }], 'ice+wind': ['눈폭풍', { f: 'zone', at: 'aim', r: 56, dur: 3, tick: .5, dmg: 8, slow: .5, look: 'snow', elem: 'ice' }], 'smash+wind': ['충격파', { f: 'nova', r: 80, dmg: 20, elem: 'smash', kb: 260, delay: .15 }], 'fire+smash': ['화산 강타', { f: 'nova', r: 58, dmg: 30, elem: 'fire', delay: .2 }], 'bolt+smash': ['천둥 망치', { f: 'chain', n: 4, range: 110, dmg: 22, elem: 'bolt' }],
};
export const canFuse = (a, b) => a && b && a !== b && ![a, b].some(k => k.includes('+') || BASE[k]?.ult || BASE[k]?.curse);
function fuse(k) {
  const [a, b] = k.split('+').map(q => BASE[q]); if (!a || !b) return; const own = [a, b].map(c => c.fx.map(f => ({ ...f, elem: f.elem || c.elem, ...(f.dmg ? { dmg: f.dmg * .85 } : {}), ...(f.amt && f.f !== 'pain' ? { amt: Math.round(f.amt * .85 * 10) / 10 } : {}) })));
  // 돌진이 있으면 먼저 돌진하고 나머지는 도착한 뒤에
  const dash = own[0].find(f => f.f === 'dash') || own[1].find(f => f.f === 'dash'), fx = own.flat().map(f => dash && f !== dash && f.f !== 'buff' && f.f !== 'shield' ? { ...f, delay: (f.delay || 0) + .24 } : f).filter(f => f.f !== 'dash' || f === dash);
  const el = [a.elem, b.elem].filter(e => e !== 'phys').sort(), R = el.length === 2 && FUSE[el.join('+')]; if (R) fx.push(R[1]);
  return { id: k, name: R ? R[0] : `${a.name.split(' ').at(-1)}×${b.name.split(' ').at(-1)}`, own: a.own, cost: Math.max(1, Math.ceil((a.cost + b.cost) * .7)), cd: Math.round(Math.max(a.cd, b.cd) * 11) / 10, elem: el[0] || 'phys', desc: '', fx, from: [a.id, b.id], bonus: R ? R[0] : '' };
}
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
  echo: { name: '메아리', desc: '기본 공격이 20% 확률로 한 번 더 나감', s: { pEcho: .2 }, lock: 1 },
  golden: { name: '황금 도금', desc: '기본 공격으로 처치하면 2골드', s: { bgold: 2 }, lock: 1 },
  chaos: { name: '혼돈의 룬', desc: '기본 공격의 속성이 매번 바뀜, 피해 +10%', s: { chaos: 1, basic: .1 }, lock: 1 },
  burst: { name: '폭발탄', desc: '기본 공격으로 처치하면 적이 폭발', s: { burst: 1 }, lock: 1 },
};
export const RAR = { c: ['일반', '#c8ccd8'], r: ['희귀', '#6fb4ff'], e: ['영웅', '#c88bff'] };
export const GEAR = {
  w0: { slot: 'w', pre: '낡은', rar: 'c', slots: 2, s: {}, desc: '기본 무기', base: 1 },
  w1: { slot: 'w', pre: '단단한', rar: 'c', slots: 2, s: { basic: .25 }, price: 45 }, w2: { slot: 'w', pre: '가벼운', rar: 'c', slots: 2, s: { aspd: .15 }, price: 45 },
  w3: { slot: 'w', pre: '서리 깃든', rar: 'r', slots: 3, s: { basic: .3, pIce: .2 }, price: 80 }, w4: { slot: 'w', pre: '불타는', rar: 'r', slots: 3, s: { basic: .3, pFire: .2 }, price: 80 },
  w5: { slot: 'w', pre: '마력의', rar: 'r', slots: 3, s: { atk: .12, mregen: .1 }, price: 85 }, w6: { slot: 'w', pre: '거인의', rar: 'e', slots: 4, s: { basic: .8, aspd: -.1, size: .3 }, price: 130 },
  w7: { slot: 'w', pre: '폭풍의', rar: 'e', slots: 4, s: { basic: .4, aspd: .2, pBolt: .15 }, price: 130 }, w8: { slot: 'w', pre: '영웅의', rar: 'e', slots: 4, s: { atk: .25, crit: .1 }, price: 140 },
  w9: { slot: 'w', pre: '도박꾼의', rar: 'e', slots: 4, s: { basic: .2, crit: .25 }, price: 130, lock: 1 }, a6: { slot: 'a', name: '점원 앞치마', rar: 'r', s: { hp: .15, gold: .3 }, price: 80, lock: 1 }, t7: { slot: 't', name: '쌍둥이 귀걸이', rar: 'e', s: { multi: 1 }, price: 130, lock: 1 },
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
  purse: { name: '밑 빠진 지갑', desc: '방을 깰 때마다 8골드', s: { roomgold: 8 } }, ledger: { name: '비밀 장부', desc: '키오스크 가격 -15%', s: { deal: .15 } }, icecrown: { name: '얼음 왕관', desc: '기본 공격이 15% 확률로 얼음 부여', s: { pIce: .15 } }, globe: { name: '스노 글로브', desc: '속성 피해 +10%, 체력 +5%', s: { elem: .1, hp: .05 } },
  ember: { name: '꺼지지 않는 불씨', desc: '기본 공격이 15% 확률로 불 부여', s: { pFire: .15 } }, gear: { name: '황동 톱니', desc: '카드 쿨타임 -8%', s: { cdr: .08 } }, dagger: { name: '계약의 단도', desc: '치명타 +10%, 최대 체력 -5%', s: { crit: .1, hp: -.05 } }, helm: { name: '무쇠 투구', desc: '최대 체력 +14%', s: { hp: .14 } },
  vane: { name: '번개 풍향계', desc: '기본 공격이 10% 확률로 번개 연쇄', s: { pBolt: .1 } }, lute: { name: '낡은 류트', desc: '치유량 +20%, 이동 속도 +4%', s: { heal: .2, spd: .04 } }, twin: { name: '쌍둥이 별', desc: '발사체 +1. 검은 범위 증가', s: { multi: 1 }, lock: 1 }, dice: { name: '기울어진 주사위', desc: '도박장과 뽑기의 운이 좋아짐', s: { luck: .12 }, lock: 1 },
};
// 같은 세트의 아티팩트를 2개, 3개 모으면 효과가 붙습니다
export const SETS = {
  greed: { name: '구두쇠 재단', col: '#ffc53c', arts: ['coin', 'purse', 'ledger'], two: ['돈 획득 +25%', { gold: .25 }], three: ['100골드마다 공격력 +5% (최대 50%)', { rich: 1 }] },
  winter: { name: '겨울 왕실', col: '#7fe0ff', arts: ['icecrown', 'spikes', 'globe'], two: ['속성 피해 +15%', { elem: .15 }], three: ['얼음 묻은 적을 처치하면 얼음 폭발', { chill: 1 }] },
  inferno: { name: '화염 교단', col: '#ff7a3c', arts: ['ember', 'lavaboot', 'phoenix'], two: ['속성 피해 +15%', { elem: .15 }], three: ['불붙은 적을 처치하면 폭발', { blaze: 1 }] },
  clock: { name: '시계 공방', col: '#e8c05a', arts: ['hourglass', 'gear', 'heart'], two: ['카드 쿨타임 -8%', { cdr: .08 }], three: ['카드가 25% 확률로 한 번 더 발동', { echo: .25 }] },
  blood: { name: '피의 계약', col: '#ff5a6e', arts: ['fang', 'glass', 'dagger'], two: ['모든 피해의 2% 회복', { ls: .02 }], three: ['처치하면 4초간 공격 속도 +35%', { frenzy: .35 }] },
  wall: { name: '철벽 수비대', col: '#8fa8d8', arts: ['shell', 'thorn', 'helm'], two: ['받는 피해 -6%', { dr: .06 }], three: ['전투가 시작될 때 보호막 45', { ward: 45 }] },
  storm: { name: '폭풍 기사단', col: '#ffe95c', arts: ['feather', 'glove', 'vane'], two: ['공격 속도 +10%', { aspd: .1 }], three: ['기본 공격 4번마다 번개가 떨어짐', { storm: 1 }] },
  fest: { name: '축제 위원회', col: '#ff8ac8', arts: ['medal', 'seed', 'lute'], two: ['방을 깰 때 체력 8 회복', { roomheal: 8 }], three: ['카드를 쓰면 폭죽 5발이 함께 터짐', { confetti: 5 }] },
};
export const setOf = a => Object.keys(SETS).find(k => SETS[k].arts.includes(a));
export const CONS = { hp: { name: '회복 물약', desc: '체력 45% 회복', price: 20, icon: '🧪' }, mp: { name: '마나 물약', desc: '마나 완전 회복, 쿨타임 초기화', price: 20, icon: '💧' }, bomb: { name: '폭탄', desc: '조준한 곳에 큰 폭발', price: 25, icon: '💣' } };
export const STAT_KO = { atk: '공격력', basic: '기본 공격', aspd: '공격 속도', crit: '치명타', hp: '최대 체력', dr: '피해 감소', spd: '이동 속도', mregen: '마나 회복', mmax: '최대 마나', cdr: '쿨타임 감소', heal: '치유량', gold: '돈 획득', dodgecd: '회피 쿨타임 감소', multi: '발사체', elem: '속성 피해', size: '공격 크기', pIce: '얼음 부여', pFire: '불 부여', pBolt: '번개 연쇄' };
export const statText = s => Object.entries(s).map(([k, v]) => `${STAT_KO[k] || k} ${v > 0 ? '+' : ''}${k === 'mmax' || k === 'multi' ? v : Math.round(v * 100) + '%'}`).join(', ');
export const gearName = (id, cls) => GEAR[id].name || `${GEAR[id].pre} ${CLASSES[cls].wname}`;

// 적: ai 종류는 ai.js 참고
export const ENEMIES = {
  gslime: { name: '이끼 슬라임', ai: 'chase', hp: 38, dmg: 8, spd: 42, r: 7, cost: 2 }, moth: { name: '포자 나방', ai: 'fly', hp: 20, dmg: 7, spd: 66, r: 6, shot: 1, bs: 80, cost: 1 }, spider: { name: '독거미', ai: 'shoot', hp: 30, dmg: 7, spd: 50, r: 7, n: 2, bs: 105, web: 1, cost: 2 },
  beetle: { name: '뿔풍뎅이', ai: 'charge', hp: 52, dmg: 11, spd: 36, r: 9, cost: 3 }, bloom: { name: '식충꽃', ai: 'turret', hp: 54, dmg: 7, spd: 0, r: 9, n: 9, bs: 68, cost: 3 }, mole: { name: '광부 두더지', ai: 'burrow', hp: 40, dmg: 9, spd: 38, r: 8, cost: 3 },
  mouse: { name: '태엽 쥐', ai: 'chase', hp: 26, dmg: 9, spd: 78, r: 6, cost: 1 }, tin: { name: '양철 병정', ai: 'shoot', hp: 42, dmg: 10, spd: 46, r: 7, n: 3, bs: 135, cost: 2 }, gear: { name: '폭주 톱니', ai: 'roll', hp: 46, dmg: 13, spd: 128, r: 8, cost: 2 },
  coil: { name: '전기 코일', ai: 'laser', hp: 58, dmg: 13, spd: 16, r: 8, cost: 3 }, press: { name: '압착 로봇', ai: 'slam', hp: 104, dmg: 17, spd: 34, r: 10, cost: 4 },
  queen: { name: '포자 여왕', boss: 1, hp: 1350, dmg: 10, spd: 28, r: 20 }, duke: { name: '태엽 대공', boss: 1, hp: 3700, dmg: 17, spd: 44, r: 19 },
  penguin: { name: '미끄럼 펭귄', ai: 'charge', hp: 30, dmg: 9, spd: 44, r: 7, cost: 2 }, mush: { name: '서리 버섯', ai: 'ring', hp: 42, dmg: 8, spd: 14, r: 7, n: 6, bs: 60, cost: 2 },
  salam: { name: '불도마뱀', ai: 'shoot', hp: 44, dmg: 9, spd: 56, r: 7, n: 5, bs: 105, cost: 3 }, ash: { name: '잿더미 해골', ai: 'chase', hp: 40, dmg: 12, spd: 62, r: 7, cost: 2 },
  harpy: { name: '하피', ai: 'fly', hp: 44, dmg: 13, spd: 88, r: 7, shot: 1, bs: 150, cost: 3 }, prism: { name: '프리즘', ai: 'laser', hp: 56, dmg: 16, spd: 22, r: 7, cost: 3 },
  drone: { name: '배송 드론', ai: 'drone', hp: 34, dmg: 13, spd: 60, r: 7, cost: 2 }, nest: { name: '둥지', ai: 'nest', hp: 105, dmg: 6, spd: 0, r: 12, cost: 4 }, thief: { name: '보물 도둑', ai: 'flee', hp: 62, dmg: 0, spd: 82, r: 7, cost: 2 }, mimic: { name: '보물 상자?', ai: 'charge', hp: 120, dmg: 14, spd: 66, r: 9, cost: 4 },
  witch: { name: '서리 마녀', boss: 1, hp: 1550, dmg: 14, spd: 44, r: 16 }, furnace: { name: '용광로 거신', boss: 1, hp: 3900, dmg: 18, spd: 30, r: 22 }, ceo: { name: '키오스크 사장', boss: 1, hp: 5400, dmg: 19, spd: 44, r: 20 },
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
  { name: '얼음 동굴', foes: ['slime', 'bat', 'icearch', 'golem', 'wisp', 'penguin', 'mush'], bosses: ['frost', 'witch'], hz: 'i', col: { bg: '#0b1220', f1: '#29405f', f2: '#2d4668', w1: '#5f86ac', w2: '#3a5878', wt: '#a9d4ee' } },
  { name: '화산', foes: ['lslime', 'imp', 'bomb', 'hound', 'turtle', 'salam', 'ash', 'drone'], bosses: ['dragon', 'furnace'], hz: 'l', col: { bg: '#140807', f1: '#40292a', f2: '#48302e', w1: '#6e3d35', w2: '#46231f', wt: '#a8624c' } },
  { name: '천공 신전', foes: ['cloud', 'lancer', 'larch', 'statue', 'rune', 'harpy', 'prism', 'drone'], bosses: ['guard', 'ceo'], hz: 'o', col: { bg: '#5d8fc4', f1: '#b9b39e', f2: '#c4bea9', w1: '#ece6d2', w2: '#a59b80', wt: '#fffbe9' } },
  { name: '별의 심연', foes: ['harpy', 'prism', 'rune', 'ash'], bosses: ['star'], hz: 'o', col: { bg: '#07040f', f1: '#2a2142', f2: '#30264b', w1: '#574886', w2: '#352a5a', wt: '#9d86e0' } },
  { name: '모험가 마을', foes: [], bosses: [], hz: 'i', col: { bg: '#7ec8a0', f1: '#8fcf72', f2: '#84c468', w1: '#8a6a4a', w2: '#6a4c34', wt: '#f0d8a8' } },
  { name: '독버섯 숲', foes: ['gslime', 'moth', 'spider', 'beetle', 'bloom', 'mole'], bosses: ['queen'], hz: 'm', col: { bg: '#081412', f1: '#1f4238', f2: '#264c3e', w1: '#6a3f58', w2: '#3a2038', wt: '#7dffb0' } },
  { name: '태엽 공장', foes: ['mouse', 'tin', 'gear', 'coil', 'press', 'drone', 'bomb'], bosses: ['duke'], hz: 'v', col: { bg: '#0c0e18', f1: '#2f3448', f2: '#383e54', w1: '#b07a3a', w2: '#5a3a28', wt: '#f0c860' } },
];
// 문에 걸리는 방 종류. fight가 있으면 전투를 하고, 설명의 보상을 받습니다
export const STEPS = 7, LONG = 12; // 챕터마다 고르는 방의 수 (보통, 긴 모험)
// 전투방의 목표. 문에 보상과 함께 표시됩니다
export const GOALS = {
  kill: { name: '소탕', text: '적을 모두 쓰러뜨리세요', col: '#ff8a7a', icon: 'swords' }, hold: { name: '점령', text: '빛나는 원 안에서 수호석을 깨우세요', col: '#ffe08a', icon: 'pillar' }, horde: { name: '버티기', text: '몰려오는 무리를 쓸어버리세요', col: '#ff9a4a', icon: 'spin' },
  nest: { name: '둥지 파괴', text: '적이 나오는 둥지 3개를 부수세요', col: '#c88bff', icon: 'comet' }, cart: { name: '수레 호위', text: '수레 곁에 있으면 수레가 움직여요', col: '#7fd4f8', icon: 'coin' }, bounty: { name: '현상범', text: '왕관을 쓴 대장만 잡으면 끝나요', col: '#ffc53c', icon: 'crown' }, thief: { name: '도둑 추격', text: '달아나기 전에 도둑을 잡으세요', col: '#8dff9a', icon: 'boots' },
};
// 각성: 고를 때마다 1단계, 최대 3단계
export const AWK = {
  orbit: { name: '회전 칼날', icon: 'spin', col: '#cfe0ff', d: ['칼날 2개가 내 주위를 돌며 적을 베요', '칼날 3개, 더 아파요', '칼날 4개, 훨씬 아파요'] },
  trail: { name: '불꽃 발자국', icon: 'flame', col: '#ff8a3c', d: ['달린 자리에 불길이 남아 적을 태워요', '불길이 더 넓고 오래 남아요', '불바다! 길이 온통 타올라요'] },
  clone: { name: '잔상 폭탄', icon: 'swords', col: '#c79cff', d: ['회피하면 잔상이 남아 적을 꾀어낸 뒤 터져요', '폭발이 커져요', '폭발이 훨씬 커져요'] },
  storm: { name: '폭풍 손끝', icon: 'bolts', col: '#ffe95c', d: ['기본 공격 6번째마다 번개가 4명에게 튀어요', '5번째마다 6명에게', '4번째마다 8명에게'] },
  twin: { name: '쌍둥이 카드', icon: 'bag', col: '#8fc8ff', d: ['카드 4번째마다 공짜로 한 번 더 나가요', '3번째마다', '2번째마다'] },
  giant: { name: '거인의 피', icon: 'fist', col: '#ffb45c', d: ['몸이 커지고 공격 범위, 공격력, 체력이 늘어요', '더 커져요', '거인이 돼요!'] },
  spirit: { name: '원혼의 탄환', icon: 'ghost', col: '#b9a0ff', d: ['쓰러뜨린 적에게서 유도탄 2발이 튀어나와요', '3발', '4발'] },
  blood: { name: '피의 계약', icon: 'blood', col: '#ff5a6e', d: ['마나가 모자라도 체력을 내고 카드를 써요', '대가가 줄고 카드 피해가 20% 늘어요', '대가가 더 줄고 카드 피해가 35% 늘어요'] },
  vortex: { name: '소용돌이', icon: 'comet', col: '#9a8aff', d: ['카드를 쓴 자리에 적을 빨아들이는 소용돌이가 생겨요', '더 커지고 오래가요', '거대한 소용돌이'] },
  frost: { name: '서리 심장', icon: 'shardi', col: '#8fe6ff', d: ['맞으면 주변을 얼리고 보호막을 얻어요 (4초마다)', '더 넓게, 3초마다', '아주 넓게, 2초마다'] },
  dash: { name: '질주 본능', icon: 'dash', col: '#a8f0b0', d: ['빨라지고, 달리며 부딪힌 적을 날려 버려요', '더 빠르고 세게', '멈출 수 없어요'] },
  midas: { name: '황금 손', icon: 'coin', col: '#ffd25c', d: ['동전을 주우면 황금 탄이 적에게 날아가요', '2발씩', '3발씩'] },
  dice: { name: '운명의 주사위', icon: 'dice', col: '#ff9ad0', d: ['카드를 쓰면 28% 확률로 아무 카드나 하나 더 나가요', '41% 확률', '54% 확률'] },
  meteor: { name: '별똥별', icon: 'meteor', col: '#ffb06a', d: ['3.4초마다 적에게 별똥별이 떨어져요', '더 자주, 2개씩', '쉴 새 없이, 3개씩'] },
  charge: { name: '일격필살', icon: 'axe', col: '#ffd84a', d: ['공격을 잠깐 쉬면 다음 공격이 땅을 부숴요', '더 빨리 모이고 더 세요', '아주 빨리 모여요'] },
  combo: { name: '피 냄새', icon: 'rage', col: '#ff6a4a', d: ['처치할수록 빨라지고 세져요 (최대 12번)', '최대 16번', '최대 20번'] },
};
export const RESO = {
  whirl: { a: 'trail', b: 'vortex', name: '불회오리', desc: '소용돌이와 발자국이 활활 타올라요' }, blade: { a: 'orbit', b: 'giant', name: '거신의 칼날', desc: '칼날이 거대해져요' }, mirror: { a: 'clone', b: 'frost', name: '얼음 거울', desc: '잔상이 터지며 적을 얼려요' }, wrath: { a: 'storm', b: 'meteor', name: '천벌', desc: '별똥별이 벼락이 되어 주변으로 튀어요' },
  greed: { a: 'spirit', b: 'midas', name: '황금 유령', desc: '유도탄이 2발 늘고 맞힐 때 돈을 훔쳐요' }, jackpot: { a: 'dice', b: 'twin', name: '잭팟', desc: '주사위 확률이 1.8배가 돼요' }, fury: { a: 'blood', b: 'combo', name: '피의 광기', desc: '체력이 60% 아래면 맞아도 연속 처치가 끊기지 않아요' }, comet: { a: 'dash', b: 'charge', name: '혜성 돌진', desc: '적을 들이받으면 일격이 바로 충전돼요' },
};
// 챕터마다 하나씩 걸리는 이변 (MUTS 중에서)
export const TWIST = ['mana', 'giant', 'glassy', 'bounce', 'bombs', 'quick', 'rich', 'sale'];
export const ROOMS = {
  awak: { name: '각성', desc: '전투 · 싸우는 방식을 바꾸는 힘을 골라요', col: '#ffe95c', fight: 1 }, card: { name: '카드', desc: '전투 · 카드를 2번 골라요', col: '#7fb4ff', fight: 1 }, gold: { name: '금고', desc: '전투 · 돈을 많이 얻지만 상자를 조심', col: '#ffc53c', fight: 1 }, mod: { name: '무기고', desc: '전투 · 무기 개조 카드를 골라요', col: '#ff9a5a', fight: 1 },
  elite: { name: '엘리트', desc: '강한 적 · 아티팩트를 골라요', col: '#ff5a6e', fight: 1 }, curse: { name: '저주', desc: '저주 하나를 받고, 아티팩트와 강화 카드를 얻어요', col: '#b07aff', fight: 1 },
  shop: { name: '키오스크', desc: '물건을 사고 동료를 부활시켜요', col: '#38d0b0' }, forge: { name: '대장간', desc: '카드를 강화하거나 두 장을 융합해요', col: '#ff8a4a' }, event: { name: '이벤트', desc: '무슨 일이 생길지 몰라요', col: '#c8a0ff' },
  casino: { name: '도박장', desc: '돈을 걸고 놀아요', col: '#ff6ab0' }, rest: { name: '휴식처', desc: '쉬거나, 단련하거나, 저주를 풀어요', col: '#8dff9a' }, puzzle: { name: '퍼즐', desc: '힘을 합쳐 보물을 열어요', col: '#5ad0ff' }, mini: { name: '놀이터', desc: '미니게임에서 이기면 돈을 더 받아요', col: '#ffe14a' },
  camp: { name: '보스 앞 정비소', desc: '키오스크와 모닥불이 있어요', col: '#8dff9a' }, boss: { name: '보스', desc: '이 챕터의 주인이 기다려요', col: '#ff3a4a' }, side: { name: '샛길', desc: '화산 대신 태엽 공장을 지나가요', col: '#5af0e0' }, deep: { name: '더 깊이', desc: '전리품이 더 빨리 쌓이지만, 쓰러지면 절반을 잃어요', col: '#ff8a4a' }, home: { name: '마을로 돌아가기', desc: '지금까지 모은 전리품을 모두 챙겨요', col: '#8dff9a' }, void: { name: '별의 심연', desc: '진짜 마지막 보스가 기다려요', col: '#b07aff' }, start: { name: '입구', desc: '', col: '#ffffff' }, secret: { name: '숨겨진 방', desc: '', col: '#ffe27a' },
};
// 파티 전체에 걸리는 저주. 하나마다 돈과 룬석이 25% 늘어납니다
export const CURSES = {
  frail: { name: '유리 몸', desc: '받는 피해 +20%' }, heavy: { name: '납 신발', desc: '이동 속도 -12%' }, swarm: { name: '인기 폭발', desc: '적이 30% 더 많이 등장' }, leak: { name: '마나 누수', desc: '마나 회복 -20%' }, tax: { name: '바가지 요금', desc: '키오스크 가격 +30%' }, haste: { name: '성난 무리', desc: '적 이동 속도 +15%' }, dark: { name: '짙은 어둠', desc: '주변만 보임' }, bombs: { name: '폭탄 돌리기', desc: '적이 죽은 자리가 폭발' }, thin: { name: '메마른 상처', desc: '회복량 -30%' }, tough: { name: '두꺼운 가죽', desc: '적 체력 +20%' },
};
// 매일 던전에 붙는 규칙
export const MUTS = {
  rich: { name: '황금의 날', desc: '돈을 2배로 얻어요' }, mana: { name: '마나 홍수', desc: '마나가 2배로 빨리 차요' }, giant: { name: '거인의 날', desc: '적이 크고 튼튼하지만 느려요' }, glassy: { name: '유리 대포', desc: '주는 피해와 받는 피해가 1.6배' }, bounce: { name: '통통 튀는 날', desc: '밀려나는 힘이 3배' }, bombs: { name: '폭죽 축제', desc: '적이 죽으면 폭발해요' }, elites: { name: '정예의 날', desc: '모든 전투에 엘리트가 나와요' }, sale: { name: '재고 정리', desc: '키오스크가 반값이에요' }, curse: { name: '저주받은 아침', desc: '저주 2개를 갖고 시작해요' }, quick: { name: '빨리 감기', desc: '모두 25% 빨라져요' }, fuse: { name: '융합의 날', desc: '융합 카드 1장을 갖고 시작해요' }, gift: { name: '선물의 날', desc: '아티팩트 1개를 갖고 시작해요' },
};
// 펫: 능력은 작은 도움만
export const PETS = {
  chick: { name: '삐약이', help: 'coin', desc: '멀리 있는 동전을 물어 와요' }, cat: { name: '나비', help: 'bark', desc: '가끔 적을 할퀴어 느리게 해요' }, jelly: { name: '말랑이', help: 'shield', desc: '가끔 작은 보호막을 줘요' }, boo: { name: '꼬마 유령', help: 'cheer', desc: '파티의 부활 비용이 15% 줄어요' },
  mushy: { name: '버섯돌이', help: 'heart', desc: '전투 중에 가끔 하트를 찾아요' }, bot: { name: '미니 키오스크', help: 'sale', desc: '키오스크 가격이 5% 줄어요' }, drake: { name: '아기 용', help: 'fire', desc: '가끔 적에게 작은 불씨를 뱉어요' }, star: { name: '별똥이', help: 'mana', desc: '가끔 마나를 조금 채워 줘요' },
};
export const PETS_RARE = ['drake', 'star'];
// 이벤트 선택지 효과(op)는 world.js 참고
export const EVENTS = {
  altar: { name: '피의 제단', text: '제단이 피를 원한다. 대가는 확실해 보인다.', opts: [['피를 바친다 (체력 30% → 아티팩트)', 'blood'], ['조용히 떠난다', 'none']] },
  chest: { name: '저주받은 상자', text: '금화가 가득하지만, 상자가 숨을 쉬고 있다.', opts: [['연다 (90골드 + 저주 카드)', 'curse'], ['발로 찬다 (15골드)', 'g15']] },
  well: { name: '지혜의 샘', text: '맑은 물에 내 덱이 비친다.', opts: [['마신다 (체력 50% 회복)', 'heal'], ['카드를 담근다 (무작위 카드 강화)', 'up']] },
  gamble: { name: '해골 도박꾼', text: '"동전 던지기 한 판, 어때?"', opts: [['30골드를 건다 (50%로 90골드)', 'bet'], ['거절한다', 'none']] },
  camp: { name: '잊힌 훈련장', text: '낡은 허수아비가 아직 서 있다.', opts: [['체력을 단련한다 (최대 체력 +10%)', 'thp'], ['검을 휘두른다 (공격력 +6%)', 'tatk']] },
  trader: { name: '떠돌이 상인', text: '"무거운 짐을 덜어 드리지요."', opts: [['약한 카드를 맡긴다 (시작 카드 1장 제거)', 'rm'], ['카드를 갈아 달라 한다 (40골드, 2장 강화)', 'up2'], ['지나친다', 'none']] },
  scale: { name: '배신의 저울', text: '저울이 속삭인다. "모두 믿으면 모두가 부자. 한 명만 배신하면 그 사람만 부자." 고른 답은 마지막에 공개된다.', group: 1, opts: [['믿는다 (모두 믿으면 각자 50골드)', 'trust'], ['배신한다 (혼자면 130골드, 둘 이상이면 모두 다침)', 'betray']] },
  potion: { name: '하나뿐인 물약', text: '병에 적혀 있다. "1인용. 나눠 마시면 효과가 약함."', opts: [['혼자 마신다 (내 최대 체력 +16%, 친구들 체력 -20%)', 'greedy'], ['나눠 마신다 (모두 최대 체력 +4%)', 'share'], ['그냥 둔다', 'none']] },
  survey: { name: '고객 만족도 조사', text: '키오스크 회사 점원이 웃으며 태블릿을 내민다. "솔직하게 답해 주세요."', opts: [['매우 만족 (쿠폰 25골드)', 'g25'], ['불만족 (점원이 삐져서 엘리트 등장, 아티팩트 보상)', 'angry'], ['약관에 동의 (저주 1개, 80골드)', 'terms']] },
  fusebox: { name: '수상한 믹서기', text: '"카드 두 장을 넣고 버튼을 누르세요. 환불은 안 됩니다."', opts: [['돌린다 (무작위 카드 2장 융합)', 'blend'], ['코드를 뽑는다 (12골드)', 'g12']], lock: 1 },
  hatchery: { name: '따뜻한 둥지', text: '둥지에 반짝이는 룬석과 잠든 어미가 있다.', opts: [['조용히 챙긴다 (룬석 +4, 들키면 체력 -25%)', 'nest'], ['이불을 덮어 준다 (체력 40% 회복)', 'heal40']], lock: 1 },
  wires: { name: '수상한 폭탄 상자', text: '째깍째깍. 상자 안에 보물이 보인다. 빨간 선과 파란 선 중 하나만 진짜다.', opts: [['빨간 선을 자른다 (50%: 아티팩트, 실패하면 체력 -35%)', 'wire'], ['파란 선을 자른다 (50%: 아티팩트, 실패하면 체력 -35%)', 'wire'], ['멀리 던진다 (15골드)', 'g15']] },
  hero: { name: '영웅의 석상', text: '함께 싸운 영웅들의 석상이 손을 내밀고 있다.', opts: [['꽃을 바친다 (40골드, 합동 필살기 게이지 가득)', 'fullug'], ['손을 잡는다 (합동 필살기 게이지 +40%)', 'ug40'], ['동전을 줍는다 (15골드)', 'g15']] },
  capsule: { name: '뽑기 할아버지', text: '"한 번에 20골드! 꽝은 없다네. 거의."', opts: [['뽑는다 (20골드: 아티팩트, 70골드, 카드 강화, 꽝)', 'capsule'], ['구경만 한다', 'none']] },
  duel: { name: '결투 신청서', text: '봉투에 적혀 있다. "강한 자여, 나와라. 이기면 전부 주겠다."', opts: [['결투를 받아들인다 (특성 2개짜리 엘리트, 아티팩트와 60골드)', 'duel'], ['편지를 접어 배를 만든다 (체력 40% 회복)', 'heal40']] },
  swap: { name: '장난꾸러기 요정', text: '"네 카드 한 장이랑 내 카드 한 장, 바꿀래? 뭐가 나올지는 비밀!"', opts: [['바꾼다 (무작위 카드 1장 → 강화된 새 카드)', 'swap'], ['간식을 준다 (12골드)', 'g12']] },
  clone: { name: '마법 거울', text: '거울 속의 내가 카드 한 장을 내민다.', opts: [['받는다 (내 카드 1장 복제)', 'dup'], ['거울을 깬다 (저주 카드 + 아티팩트)', 'shatter']], lock: 1 },
};
// 엘리트에게 붙는 특성, 방 도전 과제
export const AFF = { iron: { name: '수호', col: '#8fc8ff', desc: '가끔 방패를 둘러 피해를 크게 줄여요' }, swift: { name: '질풍', col: '#a8f0b0', desc: '훨씬 빠르게 움직여요' }, blaze: { name: '화염', col: '#ff8a4a', desc: '지나간 자리에 불이 남아요' }, storm: { name: '번개', col: '#ffe95c', desc: '모두의 발밑에 번개를 떨어뜨려요' }, vamp: { name: '흡혈', col: '#ff6a8a', desc: '때릴 때마다 체력을 회복해요' }, split: { name: '분열', col: '#c8a0ff', desc: '쓰러지면 둘로 나뉘어요' }, call: { name: '부름', col: '#ffc27a', desc: '부하를 불러요' } };
export const CHAL = { time: { name: '빠르게!', text: '시간 안에 모두 처치', unit: '초' }, clean: { name: '조심조심', text: '파티가 맞은 횟수', unit: '번까지' }, cards: { name: '카드 잔치', text: '카드 쓰기', unit: '장' }, react: { name: '속성 연계', text: '속성 연계 터뜨리기', unit: '번' }, keg: { name: '불장난', text: '폭발통으로 적 처치', unit: '마리' } };
export const DIFF = { easy: { name: '쉬움', hp: .93, dmg: .7 }, normal: { name: '보통', hp: 1.26, dmg: 1.32 }, hard: { name: '어려움', hp: 1.62, dmg: 1.8, ff: .15 } };
export const ASC = ['기본', '적 체력 +12%', '적 피해 +12%', '키오스크 가격 +20%', '엘리트가 더 자주 등장', '회복량 -20%', '보스 체력 +20%', '적 이동 속도 +10%', '얻는 돈 -20%', '저주 카드 1장을 갖고 시작', '보스가 더 빠르게 공격'];
export const DAILY_DIFF = 'normal';
// 시작 덱 3종 (2번째, 3번째는 직업 숙련도로 열림)
export const DECKS = {
  w: [['기본', CLASSES.w.start], ['방어전', ['w3', 'w3', 'w4', 'w1', 'w5', 'w6']], ['돌격대', ['w2', 'w2', 'w6', 'w1', 'w7', 'w5']]], a: [['기본', CLASSES.a.start], ['사냥터', ['a4', 'a4', 'a5', 'a1', 'a6', 'a3']], ['저격전', ['a2', 'a2', 'a7', 'a1', 'a5', 'a6']]],
  m: [['기본', CLASSES.m.start], ['불바다', ['m1', 'm1', 'm7', 'm5', 'm5', 'm6']], ['얼음과 번개', ['m2', 'm2', 'm4', 'm3', 'm3', 'm6']]], h: [['기본', CLASSES.h.start], ['빛의 군대', ['h2', 'h2', 'h4', 'h4', 'h5', 'h1']], ['성벽', ['h6', 'h3', 'h1', 'h7', 'h7', 'h2']]],
  t: [['기본', CLASSES.t.start], ['불꽃놀이', ['t6', 't6', 't1', 't4', 't2', 't3']], ['암습', ['t2', 't2', 't5', 't5', 't4', 't7']]], e: [['기본', CLASSES.e.start], ['지뢰밭', ['e3', 'e3', 'e5', 'e1', 'e4', 'e6']], ['고철 부대', ['e2', 'e2', 'e4', 'e7', 'e1', 'e6']]],
};
export const EMOTES = ['👍', '😂', '😭', '😡', '❤️', '💀', '👻', '🙏'];
export const QUICK = ['도와줘!', '나 돈 없어 ㅠㅠ', '살려줘…', '여기로 와!', '잠깐만!', '나이스!', '가자!', '미안 ㅋㅋ'];
export const UNLOCKS = [['card', 'w9'], ['card', 'a10'], ['card', 'm9'], ['card', 'h8'], ['path', 'gla'], ['path', 'ass'], ['path', 'chr'], ['path', 'bar'], ['mod', 'homing'], ['card', 'w8'], ['card', 'a8'], ['card', 'm8'], ['card', 'h10'], ['mod', 'siphon'], ['card', 'w10'], ['card', 'a9'], ['card', 'm10'], ['card', 'h9'], ['mod', 'vamp'], ['mod', 'burst'], ['card', 't8'], ['card', 'e8'], ['card', 't9'], ['card', 'e9'], ['card', 't10'], ['card', 'e10'], ['art', 'dice']];
export const xpNeed = lv => 80 + lv * 15;
export const PRICE = { art: 75, up: lv => 30 + lv * 12, rm: n => 30 + n * 15, gacha: 25, revive: n => 40 + n * 20 };
export const UPMUL = [1, 1.35, 1.75], UPCD = [1, .88, .78];
export function cardDesc(id, lv = 0) {
  const c = CARDS[id]; if (c.from) return `융합: ${c.from.map(k => BASE[k].name).join(' + ')}의 효과가 함께 발동해요 (${c.from.map(k => cardDesc(k, lv)).join(' / ')})${c.bonus ? ` · 덤: ${c.bonus}` : ''}`;
  return c.desc.replace(/\{(\d)\}/g, (_, i) => { const e = c.fx[+i] || {}, v = e.dmg ?? e.amt ?? e.heal; return v == null ? (e.dur ?? e.v ?? '') : (e.dmg != null || e.f === 'heal' || e.f === 'shield' || e.heal ? Math.round(v * UPMUL[lv]) : v); });
}
export const kioskPrice = (n, mul = 1) => Math.max(1, Math.round(n * mul));

// 숙적의 이름
export const NEMT = ['퇴근 못 한', '외상값 받으러 온', '잠 못 드는', '세금 걷는', '눈치 없는', '소문난', '지각한', '배고픈', '이빨 빠진', '한때 잘나가던', '삼수한', '어제도 본'], NEMN = ['덕배', '만두', '꽁치', '호빵', '곰탕', '봉구', '두식', '뚝배기', '꽈배기', '삐걱이', '갑수', '팔봉'];
// 모험 빙고 칸. door가 붙은 것은 어떤 문을 고르느냐에 달린 칸
export const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const BING = {
  goal: { t: '방 목표', icon: 'pillar', n: (p, l) => l ? 9 : 6 }, kill: { t: '적 처치', icon: 'skull', n: (p, l) => 110 + p * 45 + (l ? 60 : 0) }, cards: { t: '카드 쓰기', icon: 'bag', n: (p, l) => 60 + p * 60 + (l ? 40 : 0) }, react: { t: '속성 연계', icon: 'bolts', n: p => 14 + p * 10 }, coins: { t: '동전 줍기', icon: 'coin', n: p => 80 + p * 30 }, keg: { t: '폭발통으로 처치', icon: 'bomb', n: p => 7 + p }, ult: { t: '필살기 참가', icon: 'burst', n: p => 2 + p * 4 }, aw: { t: '각성 고르기', icon: 'sun', n: p => p * 5 }, reso: { t: '공명', icon: 'comet', n: () => 1 }, nem: { t: '숙적 처치', icon: 'crown', n: () => 1 }, toss: { t: '친구 던지기', icon: 'hands', n: () => 3 }, boss: { t: '보스 처치', icon: 'sword', n: () => 2 },
  elite: { t: '엘리트 방', icon: 'swords', n: () => 1, door: 1 }, curse: { t: '저주의 방', icon: 'comet', n: () => 1, door: 1 }, puzzle: { t: '퍼즐 풀기', icon: 'puzzle', n: () => 1, door: 1 }, mini: { t: '놀이터 승리', icon: 'smile', n: () => 1, door: 1 }, fuse: { t: '카드 융합', icon: 'axe', n: () => 1, door: 1 }, bet: { t: '도박장 내기', icon: 'dice', n: () => 2, door: 1 }, spent: { t: '골드 쓰기', icon: 'shop', n: p => 160 + p * 130, door: 1 },
};

// 받침에 맞는 조사 붙이기
export const josa = (w, a, b) => { const c = String(w).charCodeAt(String(w).length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };

// 챕터 순서와 별개인 지역 번호: 0 얼음 동굴, 1 화산, 2 천공 신전, 3 별의 심연, 4 마을, 5 독버섯 숲, 6 태엽 공장
export const REGIONS = [0, 5, 1, 6, 2], biOf = st => st?.bio?.[st.chapter] ?? st?.chapter ?? 0;
