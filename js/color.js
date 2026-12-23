// 색을 밝게(k>0) 또는 어둡게(k<0). 어두운 쪽은 보랏빛, 밝은 쪽은 노란빛으로 기웁니다
const hex = c => c.length === 4 ? [1, 2, 3].map(i => parseInt(c[i] + c[i], 16)) : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const tone = (c, k) => { const [r, g, b] = hex(c), m = k > 0 ? [255, 246, 214] : [26, 16, 52], a = Math.abs(k); return '#' + [r, g, b].map((v, i) => Math.round(v + (m[i] - v) * a).toString(16).padStart(2, '0')).join(''); };
