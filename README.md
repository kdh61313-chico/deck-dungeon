# 덱 던전 (Deck Dungeon) 베타

**게임 주소: https://kdh61313-chico.github.io/deck-dungeon/**

친구들과 최대 4명이 함께하는 탑다운 액션 덱빌딩 로그라이트입니다. 설치 없이 브라우저에서 바로 플레이해요.

## 친구와 플레이하기

1. 한 명이 **모험 시작 → 방 만들기**를 누르고 **초대 링크 복사**로 링크를 보냅니다.
2. 친구들은 링크를 열어 이름을 쓰고 방에 들어갑니다. PC와 모바일이 함께할 수 있어요.
3. 직업을 고르고 모두 준비하면 방장이 출발합니다.

방장의 브라우저가 게임 서버 역할을 합니다. 방장은 PC를 추천하고, 게임 중에 탭을 닫지 마세요. 실수로 닫아도 **이어하기**로 현재 구역의 처음부터 이어 할 수 있습니다.

## 조작

| | PC | 모바일 |
|---|---|---|
| 이동 | WASD, 방향키 | 왼쪽 스틱 |
| 공격 | 마우스 왼쪽 | 오른쪽 스틱 (누르면 자동 조준) |
| 카드 | 1, 2, 3, 4 | 카드 누르기 |
| 회피 | 스페이스, 마우스 오른쪽 | 회피 버튼 |
| 소모품 / 사용 | Q, R / E | 버튼 |
| 덱과 장비 | Tab | 🎒 |
| 채팅 / 이모티콘 / 핑 | Enter / T / G | 💬 / 😀 |

## 연결이 안 될 때

플레이어끼리 직접 연결(WebRTC)하는 방식이라 회사, 학교 와이파이나 일부 통신망에서는 막힐 수 있습니다. 모바일 데이터 등 다른 네트워크로 바꿔 보세요. 직접 연결되는 특성상 같은 방 사람의 기기끼리는 서로의 IP 주소가 오가므로, 아는 사람과만 플레이하세요.

## 개발

빌드 과정이 없는 정적 웹페이지입니다.

```bash
python3 -m http.server 8000
```

```bash
npm test
```

`npm test`는 봇이 게임을 끝까지 플레이하며 오류와 진행 멈춤을 찾습니다. 밸런스 수치는 대부분 `js/data.js`에 있습니다.

| 파일 | 역할 |
|---|---|
| `js/data.js` | 카드, 직업, 아이템, 적, 해금 |
| `js/sim.js`, `combat.js`, `ai.js`, `world.js`, `map.js` | 게임 규칙 (방장 쪽에서 실행) |
| `js/net.js` | 온라인 연결, 재접속, 음성 |
| `js/model.js`, `cast.js`, `anim.js` | 입체 모델을 픽셀로 굽는 렌더러, 캐릭터와 적, 동작 |
| `js/frames.js`, `baker.js` | 동작 장면을 워커에서 미리 굽고 보관 |
| `js/render.js`, `room.js`, `sprites.js`, `color.js`, `ui.js`, `input.js`, `audio.js`, `main.js` | 화면, 조작, 소리 |

사용한 라이브러리와 글꼴: [PeerJS](https://peerjs.com) (MIT), [Galmuri](https://galmuri.quiple.dev) (SIL OFL 1.1), [Pretendard](https://github.com/orioncactus/pretendard) (SIL OFL 1.1), [Black Han Sans](https://github.com/zesstype/Black-Han-Sans) (SIL OFL 1.1). 라이선스 전문은 `lib/`에 있습니다.
