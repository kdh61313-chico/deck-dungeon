// 워커: 캐릭터 장면을 화면과 따로 구워서 게임이 멈칫하지 않게 합니다
import { heroModel, foeModel, propModel } from './cast.js';
const F = { h: heroModel, e: foeModel, p: propModel };
onmessage = ({ data: [k, f, a] }) => { const r = F[f](...a).raster(); postMessage([k, r], [r.d.buffer]); };
postMessage(0);
