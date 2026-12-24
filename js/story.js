// 이야기: 처음 시작할 때의 이야기와 두 가지 엔딩, 제작진 화면
import * as KA from './keyart.js';
import { play } from './audio.js';
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const TALE = {
  intro: [['fall', '아주 오래전, 하늘 신전을 지키던 별이 떨어졌습니다.', 5.2], ['fall', '부서진 별의 조각은 땅속으로 스며들어, 끝없이 모양이 바뀌는 던전이 되었죠.', 5], ['store', '그리고 놀랍게도… 누군가 그 던전에 체인점을 냈습니다.', 4.4], ['store', '“어서 오세요! 부활은 선불입니다.”', 3.6], ['gather', '카드 한 벌과, 나를 살려 줄 돈이 있는 친구들.', 4.2], ['gather', '이제 여러분의 차례입니다.', 3.4]],
  win: [['home', '신전에 다시 빛이 켜지고, 마을에는 오랜만에 맑은 아침이 찾아왔습니다.', 5], ['home', '키오스크는 승리 기념 할인을 시작했습니다. 부활만 빼고요.', 4.4], ['dark', '하지만 신전 뒤편, 빛이 닿지 않는 곳에서 떨어진 별이 아직 울고 있습니다.', 5], ['dark', '별의 조각 세 개를 모으면, 그곳으로 가는 길이 열릴지도 모릅니다.', 4.6]],
  star: [['heal', '긴 악몽이 끝나고, 별은 하늘로 돌아갔습니다.', 5.4], ['heal', '누구도 혼자서는 할 수 없었던 일이었죠.', 4], ['home', '던전은 조용해졌지만, 키오스크는 오늘도 영업 중입니다.', 4.6], ['home', '“또 오실 거죠? 단골 손님.”', 3.8]],
};
let on = null; export const active = () => !!on; export const scene = () => on?.scn;
export function tell(kind, o = {}) {
  return new Promise(res => {
    const el = $('#story'); on = { L: TALE[kind], n: -1, res, kind, o, scn: TALE[kind][0][0] }; el.hidden = false; el.className = 'in'; el.innerHTML = `<i class="lb"></i><i class="lb b"></i><div class="cap"><p></p></div><div class="dots">${on.L.map(() => '<i></i>').join('')}</div><button class="btn ghost skip" data-skip="1">건너뛰기</button>`; next();
  });
}
function next() {
  const s = on; if (!s?.res) return; clearTimeout(s.t); clearTimeout(s.g); clearInterval(s.ty); $('#story').classList.remove('cut'); s.n++; if (s.n >= s.L.length) return s.kind === 'intro' ? end() : credits(); const [scn, text, d] = s.L[s.n], p = $('#story .cap p'), swap = scn !== s.scn && s.n, go = () => { if (on !== s) return; s.scn = scn; $('#story').classList.remove('cut'); let i = 0; p.textContent = ''; s.full = text; s.ty = setInterval(() => { i++; p.textContent = text.slice(0, i); if (i % 2 && text[i - 1] !== ' ') play('type'); if (i >= text.length) { clearInterval(s.ty); s.full = null; } }, 42); };
  document.querySelectorAll('#story .dots i').forEach((e, i) => e.classList.toggle('on', i <= s.n)); p.textContent = ''; if (swap) { $('#story').classList.add('cut'); s.g = setTimeout(go, 420); } else go(); s.t = setTimeout(next, d * 1000 + 700 + (swap ? 420 : 0));
}
export function advance() { const s = on; if (!s) return false; if (!s.res) return true; if (s.cr) { end(); return true; } if (s.full) { clearInterval(s.ty); $('#story .cap p').textContent = s.full; s.full = null; } else next(); return true; }
function credits() {
  const s = on, el = $('#story'), N = s.o.names || []; s.cr = 1; s.scn = 'home'; const R = [['', '덱 던전', 'big'], ['함께한 모험가', ...(N.length ? N : ['이름 없는 영웅들'])], ['출연', '전사 · 궁수 · 마법사 · 힐러', '도적 · 기계공 · 키오스크 점원', '그리고 수많은 슬라임'], ['글꼴', '블랙한산스 · Pretendard · Galmuri'], ['온라인 연결', 'PeerJS'], ['그림 · 음악 · 효과음', '모두 이 게임 안에서 코드로 그리고 연주했습니다'], ['', '플레이해 주셔서 고맙습니다', 'mid']];
  el.querySelector('.cap').remove(); el.querySelector('.dots').remove(); el.insertAdjacentHTML('beforeend', `<div class="cred"><div>${R.map(([h, ...r]) => { const c = ['big', 'mid'].includes(r.at(-1)) ? r.pop() : ''; return `<section class="${c}">${h ? `<small>${h}</small>` : ''}${r.map(t => `<b>${esc(t)}</b>`).join('')}</section>`; }).join('')}</div></div>`); el.querySelector('.skip').textContent = '닫기'; s.t = setTimeout(end, 21000);
}
export function end() { const s = on; if (!s?.res) return; clearTimeout(s.t); clearInterval(s.ty); const el = $('#story'); el.className = 'out'; on = { scn: s.scn, L: [], n: 99 }; setTimeout(() => { on = null; el.hidden = true; el.innerHTML = ''; el.className = ''; s.res(); }, 480); }
export const draw = (cv, t, dt) => KA.draw(cv, on ? on.scn : 'title', t, dt, on ? 1 : 0);
addEventListener('pointermove', e => KA.look(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1));
