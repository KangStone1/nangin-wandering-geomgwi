# 낭인: 방랑하는 검귀

**플레이:** https://kangstone1.github.io/nangin-wandering-geomgwi/ (GitHub Pages를 켠 뒤)

![홈 화면](out/home.png)

3D 뼈대와 천 물리로 움직이고, 화면에는 도트로 찍는 캐릭터입니다. `index.html`을 열면 바로 조작할 수 있습니다.

- `src/rig.js` 뼈대·클립 재생·역운동학 / `src/cloth.js` 옷 물리 / `src/render.js` 도트 렌더러 / `src/ronin.js` 캐릭터 / `src/moves.js` 동작표
- `src/game.js` 전투 규칙과 한 판의 흐름 / `src/room.js` 폐사당(벽·기둥·화로·바닥 예고) / `src/boss.js` 철귀 / `src/rival.js` 검은 낭인(대결 상대) / `src/remote.js`·`src/link.js`·`src/net.js` 온라인 대결 / `src/commands.js` 커맨드와 숙련 / `src/app.js`·`src/home.js`·`src/page.html`·`src/page.css` 화면 / `src/foe.js` 망자 / `src/fx.js` 불꽃·핏방울 / `src/sfx.js` 효과음 / `src/hud.js` 숫자·체력
- `npm install && npm run build` → `index.html` 다시 만들기
- `node tools/export.mjs out` → 동작별 GIF, 8방향 스프라이트(`out/sprites`, 정보는 `ronin.json`), 시연 영상 (Playwright, ffmpeg 필요)
- `node tools/test.mjs` → 전투 규칙 점검, `node tools/fight.mjs` → 전투 영상 (`"room":1,"theme":"crypt"` 이면 사당 한 판)
- `node tools/bake.mjs <UAL1.glb> <UAL2.glb> src/motion.json` → 모션 팩에서 데이터 다시 뽑기

## 조작
이동 WASD, **A** J, **B** K, **패링** L, **구르기** 스페이스 (Z·X·C도 A·B·패링). 폰에서는 조이스틱과 버튼 네 개.

버튼을 이어 누르면 커맨드 기술이 나갑니다. 커맨드는 기력을 쓰고, 기력은 기본 공격·패링·흘리기로 찹니다. 많이 쓸수록 숙련이 올라 새 커맨드가 열리고, 그중 네 개만 장착합니다. 기술 목록과 해금 조건은 `src/commands.js`에 있습니다.

## 친구와 겨루기
홈 화면의 **친구**에서 계정을 만들고 이름을 정한 뒤, 친구의 이름으로 신청합니다. 친구가 홈에 있으면 도전장을 보내 3판 2선승으로 겨룹니다. 두 사람을 직접(P2P) 잇고, 안 되면 서버를 거칩니다. 맞았는지는 맞는 쪽 화면에서 정합니다.

서버는 Firebase(계정, Realtime Database)이고 주소는 `src/server.js`, 권한 규칙은 `firebase/rules.json`입니다. 다른 게임과 함께 쓰는 데이터베이스라면 기존 규칙을 지우지 말고 `"rules": {` 바로 다음 줄에 `firebase/paste.txt`를 끼워 넣습니다.

## 철귀
베기는 패링할 수 있고, 패링하면 자세가 깎입니다. 붉은 원(내려찍기·도약)은 구르기로 벗어나고, 돌진은 기둥에 부딪히게 하면 4초 기절합니다. 생명력 절반에서 2단계: 더 빨라지고, 내려찍으면 충격파가 퍼지고, 망자를 부릅니다.

## 사용한 자료
- 모션과 기본 몸: [Universal Animation Library](https://opengameart.org/content/universal-animation-library), [Universal Animation Library 2](https://opengameart.org/content/universal-animation-library-2), Quaternius (CC0)
- 도트 글꼴: [Galmuri](https://github.com/quiple/galmuri) (SIL OFL 1.1). 제목 글씨: [East Sea Dokdo](https://fonts.google.com/specimen/East+Sea+Dokdo) (SIL OFL 1.1)를 도트로 바꿔 사용
- [three.js](https://threejs.org) (MIT)
