// 픽셀 아트: 왼쪽 절반만 글자로 그리고 좌우로 뒤집어 완성합니다.
const HEAD = {
  w: ['......kk', '....kkhh', '...khhhH', '..khhhHH', '..khhkkk', '..khksws', '..khksss', '...kksss'],
  a: ['.......k', '.....kkh', '...kkhhh', '..khhhhh', '..khhkkk', '..khkses', '..khksss', '...kksss'],
  m: ['......kh', '.....khh', '....khhh', '....khHy', '.kkkhhhh', 'khhhhhhh', '.kkkkses', '...kksss'],
  h: ['...yyyyy', '......kk', '....kkhh', '...khhhh', '..khhsss', '..khsses', '..khssss', '...kkkss'],
};
const BODY = ['..kkcccc', '.kcccccy', '.kcCcccy', '.kskcccc', '..kkCCCC', '...kCCkk', '...kbbk.', '...kkkk.'];
const M = {
  slime: ['', '', '', '', '.....kkk', '...kkaaa', '..kaaaaa', '.kaawaaa', '.kawaaaa', 'kaaakkaa', 'kaaakkaa', 'kaaaaaab', 'kabaaaaa', 'kbbbbbbb', '.kkkkkkk'],
  bat: ['', '', '', 'k.....k.', 'kk...kkk', 'kakkkaaa', 'kaaakaaa', 'kababrka', 'kab.kaaa', '.kb..kaw', '..k...kk'],
  arch: ['', '......kk', '....kkaa', '...kaaaa', '..kaabbb', '..kabkkk', '..kabkrk', '..kaabkk', '...kaaaa', '..kbaaaa', '.kbbaacc', '.kkbaaaa', '...kaaaa', '...kbbbb', '...kkkkk'],
  imp: ['', '..k.....', '..kk....', '..kakkkk', '...kaaaa', '..kaaaaa', '..kayyka', '..kaaaaa', 'k..kawkw', 'kk.kkaaa', 'kakkbaaa', '.kakaaab', '..k.kaaa', '....kakk', '....kk..'],
  golem: ['', '....kkkk', '...kaaaa', '...karra', '.kkkaaaa', 'kaakkaaa', 'kaaakaab', 'kaabkaaa', 'kbbkaaab', 'kaakbaaa', 'kaakbbaa', 'kkk.kbbb', '...kaakk', '...kbbk.', '...kkkk.'],
  wisp: ['.......k', '......ka', '.....kaa', '....kaaa', '...kaaaw', '..kaaaww', '..kaakkw', '..kaakkw', '..kaaaww', '...kaaaa', '...kkaaa', '..k.kkaa', '......kk', '.....k..'],
  bomb: ['......yy', '.....y.c', '......cc', '....kkkk', '...kaaaa', '..kaaaaa', '..kawwka', '..kaaaaa', '..kaakkk', '...kaaaa', '....kkaa', '...kbbkk', '...kkkk.'],
  hound: ['', '..kk....', '..kakk..', '..kaaakk', '..kbaaaa', '..kaaaaa', '..kayyka', '...kaaaa', '..kkkaab', '.kaaakkw', '.kaaaakk', '.kbaaaaa', '.kbkaaab', '.kak.kak', '.kkk.kkk'],
  turtle: ['', '', '.....kkk', '...kkccc', '..kccrrc', '.kccrrrr', '.kcccrrc', 'kccrccrr', 'kcrrrccc', 'kkkkkkkk', '.kaaaaaa', 'kaakkaaa', 'kakkkkyk', 'kkk..kaa', '.....kkk'],
  cloud: ['', '', '......kk', '....kkaa', '...kaaaa', '.kkaaaaa', 'kaaaaaaa', 'kaaakkaa', 'kaaakkaa', 'kbaaaaaa', '.kbbaaak', '..kkbbba', '....kkkk'],
  knight: ['......rr', '.....krr', '....kkaa', '...kaaaa', '...kaabb', '...kakyy', '...kaaaa', '....kkkk', '.kkkaaaa', 'kaabkaac', 'kabkkacc', 'kkk.kaac', '....kbbb', '...kaakk', '...kkkk.'],
  statue: ['', '...kkkkk', '..kaaaaa', '..kabbbb', '..kakyyk', '..kaaaaa', '.kkkaaab', 'kaaakkkk', 'kaabaaaa', 'kabkaabb', 'kaakabaa', 'kbbkaaab', 'kkkkbaaa', '..kaaakk', '..kbbbk.', '..kkkkk.'],
  rune: ['......kk', '....kkaa', '...kaaaa', '..kaabkk', '..kabkky', '..kabkkk', '..kaabbk', '...kaaaa', '..kaaccc', '.kaaaacc', '.kbkaaca', '.kkkaaca', '..kaaaaa', '..kbbaba', '..kkkkkk'],
  ghost: ['', '.....kkk', '...kkaaa', '..kaaaaa', '..kaaaaa', '.kaakkaa', '.kaakkaa', '.kaaaaaa', '.kacaakk', '.kaaaakk', '.kaaaaaa', '.kaaaaaa', '.kbakaab', '.kk.kbkk'],
  frost: ['..k......kkk', '..kk...kkaaa', '..kbk.kaaaaa', '...kbkaaaaaa', '...kkkaabbbb', '.....kabkkkk', '.....kakrrkk', '..kkkkaakkaa', '.kwwwkkaaaww', 'kwaaawkkawww', 'kaaaaaakkwww', 'kaabaaaakkkk', 'kabkkaaaaaaa', 'kaak.kaabaaa', 'kaak.kaaabaa', 'kaak.kbaaaaa', 'kabbk.kbbaaa', 'kaaak.kkkkbb', 'kbabk.kaaakk', '.kkk.kaaabk.', '.....kabbbk.', '.....kkkkkk.'],
  dragon: ['...k....k...', '...kk...kk..', 'k..kbk..kakk', 'kk..kbkkaaaa', 'kakk.kkaaaaa', 'kaaakkkayyka', 'kabaakkaaaaa', 'kaabaakkaaak', 'kbaabaakaaaa', 'kbbaabakkwkw', 'kkbbaabkkaaa', '.kkbbabkakkk', '..k.kbkaaccc', '.....kaaaccc', '....kaaaaccc', '....kabaaacc', '....kabbaccc', '...kaakbaacc', '...kaabkbbaa', '...kwkwkkkkk', '....k.k.....'],
  guard: ['......yyyyyy', '.....y......', '.........kkk', '.k.....kkaaa', 'kwk...kaaaaa', 'kwwk..kabbbb', 'kwwwk.kakyyk', 'kwwwwkkaaaaa', 'kwwwwwkkkaaa', 'kwwwwwkaakkk', '.kwwwkaaaacc', '.kwwwkabaacc', '..kwwkabkaac', '..kwk.kakaay', '...kk.kkkaaa', '....k..kaaaa', '......kaaaba', '......kaabaa', '......kabaab', '.......kbabk', '........kkk.'],
  star: ['..........kp', '.........kpp', 'k.......kaaa', 'pk....kkaaaa', 'kpk..kaaaaaa', '.kpkkaaaaaaa', '..kkaaaawwww', '...kaaawwkkk', '..kaaawwkrrk', '..kaaawwkrrk', '..kaaaawwkkk', 'kkkaaaaawwww', 'kpakaaaaaaaa', '.kpakabaaaab', '..kakkaabbaa', '.kpk.kaaaaaa', 'kpk..kabaaba', 'kk..kpkaakaa', '...kpk.kakka', '...kk..kk.kk'],
};
const P = (a, b, c = '#fff', r = '#ff5a5a', y = '#ffe95c') => ({ a, b, c, r, y, w: '#fff', p: '#c79cff' });
const LOOK = {
  slime: ['slime', P('#8fe3ff', '#4a9fd0')], mini: ['slime', P('#c0f2ff', '#6bb8dc')], bat: ['bat', P('#7d8ec9', '#4a5590')], icearch: ['arch', P('#5c7fb5', '#38527f', '#a9d4ee')], golem: ['golem', P('#e4f3fb', '#9cc3da', '#fff', '#3a7bd5')], wisp: ['wisp', P('#6fd0ff', '#3a8ccc')],
  lslime: ['slime', P('#ff8a3c', '#c23c1c')], imp: ['imp', P('#e2503c', '#96281f')], bomb: ['bomb', P('#3d3a4a', '#25222e', '#b08a5a')], hound: ['hound', P('#a83a2c', '#ff8a3c')], turtle: ['turtle', P('#7c6a55', '#54463a', '#5a3a34', '#ff7a3c')],
  cloud: ['cloud', P('#ffffff', '#b8cde6')], lancer: ['knight', P('#e8dcb4', '#ab9a68', '#5c8ed6', '#5c8ed6')], larch: ['arch', P('#f5ecca', '#c2ae70', '#ffe95c')], statue: ['statue', P('#c3c0b4', '#8e8a7d')], rune: ['rune', P('#6b5aa8', '#43366f', '#ffe95c')],
  frost: ['frost', P('#a9dcf5', '#5c9cc8', '#fff', '#ff5a5a')], dragon: ['dragon', P('#c8402e', '#7c211c', '#ffb45c')], guard: ['guard', P('#d9c98a', '#94814a', '#5c8ed6')], star: ['star', P('#4b3a86', '#30245c')], ghost: ['ghost', P('#f4f6ff', '#b9c2e8', '#ffb0c0')],
};
export const HATS = { w: { h: '#a9b4c8', H: '#76839c', c: '#d4483c', C: '#8f2b26', y: '#ffd35c' }, a: { h: '#4f9c57', H: '#356b3d', c: '#6e8f4a', C: '#465f30', y: '#c9955c' }, m: { h: '#5a63d8', H: '#3c429c', c: '#6b57c9', C: '#443689', y: '#ffd35c' }, h: { h: '#f3efe2', H: '#cfc7ae', c: '#fbf7ea', C: '#d3c49a', y: '#ffcf4a' } };
// 전직하면 옷 색이 바뀝니다
const PC = { pal: ['#ffe28a', '#b99433'], ber: ['#7a1f24', '#481013'], gla: ['#c78b4a', '#7d5227'], sni: ['#3d6fa3', '#254768'], tra: ['#8a6a3c', '#594223'], ass: ['#3a3648', '#211e2c'], ele: ['#e0703c', '#93401c'], sum: ['#3fa38c', '#22685a'], chr: ['#c9a63c', '#806820'], pri: ['#9fdcff', '#5a9cc9'], inq: ['#b8322c', '#751a18'], bar: ['#e07ab0', '#96406f'] };
function make(rows, pal, w) {
  const h = rows.length, c = document.createElement('canvas'), f = document.createElement('canvas'); c.width = f.width = w * 2; c.height = f.height = h; const x = c.getContext('2d'), y = f.getContext('2d'); y.fillStyle = '#fff';
  rows.forEach((r, j) => [...r].forEach((ch, i) => { const col = ch === 'k' ? '#17131f' : pal[ch]; if (ch === '.' || !col) return; x.fillStyle = col; x.fillRect(i, j, 1, 1); x.fillRect(w * 2 - 1 - i, j, 1, 1); y.fillRect(i, j, 1, 1); y.fillRect(w * 2 - 1 - i, j, 1, 1); }));
  c.white = f; return c;
}
const cache = {};
export function hero(cls, path) { const k = cls + (path || ''); if (cache[k]) return cache[k]; const p = { s: '#f2c49b', e: '#2a2030', w: '#2a2030', b: '#5a4030', ...HATS[cls] }; if (path) [p.c, p.C] = PC[path]; return cache[k] = make([...HEAD[cls], ...BODY], p, 8); }
export function foe(k) { if (cache['e' + k]) return cache['e' + k]; const [m, p] = LOOK[k], w = Math.max(...M[m].map(r => r.length)); return cache['e' + k] = make(M[m], p, w); }
export const BOSS = { frost: 1, dragon: 1, guard: 1, star: 1 };
const prop = (rows, pal) => make(rows, pal, rows[0].length);
export const PROPS = {
  kiosk: prop(['..kkkkkkkkkk', '.krwrwrwrwrw', 'krrwwrrwwrrw', 'kkkkkkkkkkkk', '..kbbbbbbbbb', '..kbkkkkkkkk', '..kbkcccccdc', '..kbkcdcccdd', '..kbkccccccc', '..kbkcccdccc', '..kbkkkkkkkk', '..kbbbbbbyyb', '..kbbkkkkbbb', '..kbbbbbbbbb', '..kBBBBBBBBB', '..kkkkkkkkkk'], { r: '#e05a4e', w: '#fff6e0', b: '#8a90a8', B: '#5e647c', c: '#2a5a6e', d: '#7dffcf', y: '#ffe95c' }),
  altar: prop(['.....rr', '....rrr', '..kkkkk', '.kaaaaa', 'kaaaaaa', 'kkkkkkk', '.kabaaa', '.kaabaa', '.kabaab', '.kaaaaa', 'kbbbbbb', 'kkkkkkk'], { a: '#8d86a3', b: '#625b78', r: '#ff5a7a' }),
  flag: prop(['kkkkkkkk', 'kryryryr', 'kyryryry', 'krkkkkkk', 'kykaaaaa', 'krkakkaa', 'kykakkaa', 'krkaaaak', 'kykaaaak', 'krkkkkkk', 'kryryryr', 'kkkkkkkk'], { r: '#ff7ab0', y: '#ffe95c', a: '#6fd0ff' }),
  shard: prop(['.....k', '....kp', '...kpw', '..kppw', '.kppaw', '..kpaa', '...kpa', '....kp', '.....k'], { p: '#c79cff', a: '#8f5cff', w: '#fff' }),
};
