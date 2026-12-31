# 낭인: 방랑하는 검귀

**플레이:** https://kangstone1.github.io/nangin-wandering-geomgwi/

![홈 화면](out/home.png)

3D 뼈대와 천 물리로 움직이고, 화면에는 도트로 찍는 캐릭터입니다. `index.html`을 열면 바로 조작할 수 있습니다.

- `src/rig.js` 뼈대·클립 재생·역운동학 / `src/cloth.js` 옷 물리 / `src/render.js` 도트 렌더러 / `src/ronin.js` 캐릭터 / `src/moves.js` 동작표
- `src/game.js` 전투 규칙과 한 판의 흐름 / `src/room.js` 폐사당(벽·기둥·화로·바닥 예고) / `src/boss.js` 철귀 / `src/rival.js` 검은 낭인(대결 상대) / `src/remote.js`·`src/link.js`·`src/net.js` 온라인 대결 / `src/commands.js` 커맨드와 숙련 / `src/app.js`·`src/home.js`·`src/page.html`·`src/page.css` 화면 / `src/foe.js` 망자 / `src/fx.js` 불꽃·핏방울 / `src/sfx.js` 효과음 / `src/hud.js` 숫자·체력
- `npm install && npm run build` → `index.html` 다시 만들기
- `node tools/export.mjs out` → 동작별 GIF, 8방향 스프라이트(`out/sprites`, 정보는 `ronin.json`), 시연 영상 (Playwright, ffmpeg 필요)
- `node tools/test.mjs` → 전투 규칙 점검(`6,7`처럼 부분만 고를 수 있음), `node tools/art.mjs` → 메뉴 그림·장비 그림·앱 아이콘(`icon-180.png`, `icon-600.png`), `node tools/fight.mjs` → 전투 영상 (`"room":1,"theme":"crypt"` 이면 사당 한 판)
- `node tools/bake.mjs <UAL1.glb> <UAL2.glb> src/motion.json` → 모션 팩에서 데이터 다시 뽑기

## 조작
이동 WASD, **A** J, **B** K, **패링** L, **구르기** 스페이스 (Z·X·C도 A·B·패링). 폰에서는 조이스틱과 버튼 네 개.

버튼을 이어 누르면 커맨드 기술이 나갑니다. 커맨드는 기력을 쓰고, 기력은 기본 공격·패링·흘리기로 찹니다. 많이 쓸수록 숙련이 올라 새 커맨드가 열리고, 그중 네 개만 장착합니다. 기술 목록과 해금 조건은 `src/commands.js`에 있습니다.

## 혼자 하기
- **던전** 넓은 폐허를 돌아다니며 붉은 문이 달린 보스방을 찾습니다. 들어서면 문이 막히고 보스가 나타나 전투가 시작됩니다. 이기면 보석상자가 솟고, 계단으로 다음 스테이지에 갑니다. 길에는 가끔 나무상자와 금상자가 있습니다. 깊을수록 적이 강해지고 높은 등급이 잘 나옵니다. 쓰러지면 끝이고, 10스테이지마다 다시 시작할 수 있는 길목이 남습니다.
- **대련** 나와 같은 등급의 장비를 찬 검은 낭인과 1대1.
- **허수아비** 기력이 줄지 않는 연습장.

등급은 일반·고급·희귀·영웅·전설·신화·불경. 등급별 능력과 확률은 `src/items.js`, 스테이지 모양은 `src/maze.js`, 던전 흐름은 `src/delve.js`, 상자는 `src/chest.js`에 있습니다.

**장비 숙련**은 입고 싸우면 네 부위 모두 저절로 쌓이고, 장비 하나마다 따로입니다. 서른 단계까지 단계마다 그 장비의 으뜸 능력이 1% 늘고, 무기는 12·21·30단계에서 칼자국에 등급 색이 번집니다. 필요한 양과 폭은 `src/items.js`의 `MASTER`, `STEP`, `gain`입니다.

## 공개 방과 장비 내기
**공개 방**에서는 친구가 아니어도 겨룹니다. 방을 여는 사람이 장비를 건 방으로 만들 수 있고, 두 사람 모두 자기 장비 중 능력 상위 셋 안의 전설 이상을 하나씩 겁니다. 이긴 쪽이 가져갑니다. 처리는 `src/bet.js`, 서버 규칙은 `firebase/make.mjs`(→ `rules.json`)에 있습니다. 온라인 대결에는 장비 능력이 적용되지 않습니다.

## 친구와 겨루기
게임을 하려면 계정을 만들고 이름을 정해야 합니다. 홈 화면의 **친구**에서 친구의 이름으로 신청합니다. 친구가 홈에 있으면 도전장을 보내 3판 2선승으로 겨룹니다. 두 사람을 직접(P2P) 잇고, 안 되면 서버를 거칩니다. 맞았는지는 맞는 쪽 화면에서 정합니다.

서버는 Firebase(계정, Realtime Database)이고 주소는 `src/server.js`, 권한 규칙은 `firebase/rules.json`입니다. 이 게임 전용 프로젝트를 쓰고, 규칙 탭에 이 파일 내용을 통째로 넣습니다.

## 철귀
베기는 패링할 수 있고, 패링하면 자세가 깎입니다. 붉은 원(내려찍기·도약)은 구르기로 벗어나고, 돌진은 기둥에 부딪히게 하면 4초 기절합니다. 생명력 절반에서 2단계: 더 빨라지고, 내려찍으면 충격파가 퍼지고, 망자를 부릅니다.

다섯 스테이지마다 나찰이 나옵니다. 철귀의 네 가지에 회오리, 칼바람, 칼비, 그림자 베기, 땅울림, 칼 감옥을 더해 열 가지 수를 섞어 씁니다.

땅은 열세 가지(폐허·대숲·단풍숲·갈대늪·무덤·버려진 마을·눈밭·얼음굴·광산·황무지·용암굴·피의 신사·저승)이고, 다섯 스테이지마다 다음 땅으로 서서히 넘어갑니다(`src/world.js`). 땅마다 몬스터도 다릅니다(`src/kin.js`). 보스를 깨면 투기장 맞은편 문이 열리고, 나갔다 오면 마지막 스테이지에서, 쓰러지면 한 스테이지 뒤에서 이어집니다.

## 사용한 자료
- 모션과 기본 몸: [Universal Animation Library](https://opengameart.org/content/universal-animation-library), [Universal Animation Library 2](https://opengameart.org/content/universal-animation-library-2), Quaternius (CC0)
- 도트 글꼴: [Galmuri](https://github.com/quiple/galmuri) (SIL OFL 1.1). 제목 글씨: [East Sea Dokdo](https://fonts.google.com/specimen/East+Sea+Dokdo) (SIL OFL 1.1)를 도트로 바꿔 사용
- [three.js](https://threejs.org) (MIT)

### 2차 전직 (레벨 30)

| 전직 | 자동 효과 | 커맨드 |
|---|---|---|
| 무사 | 체력이 절반 이상이면 베는 동안 밀리지 않음 | 일도양단 `B B`, 거합 자세 `패 패 B` |
| 혈검사 | 피 흘리는 적을 벨 때마다 체력 2 회복 | 혈풍 `A B`(체력 10), 원혼 `패 B` |
| 쾌검사 | 연타가 이어질수록 공격이 빨라짐 | 섬광 `이동 B`, 잔상 `구 A` |

1차의 효과와 기술은 그대로 이어집니다. 수치는 `src/jobs.js`, `src/commands.js`, `src/game.js` 의 `POW`, 차림은 `src/garb.js` 에 있습니다.

### 3차 전직 (레벨 45)

| 전직 | 자동 효과 | 커맨드 |
| --- | --- | --- |
| 사무라이 | 패링할 때마다 다음 한 칼이 무거워짐(셋까지) | 천하일섬 `패 B B`, 낙화 `A B A B` |
| 혈귀 | 스테이지마다 한 번 체력 30으로 버팀 | 혈귀 강림 `B B B`(피가 차기 전에는 핏발), 피의 달 `패 B B` |
| 검제 | 떠다니는 검 세 자루가 함께 벰 | 만검 `A A A B`, 검의 감옥 `패 B` |

떠다니는 검은 `src/swords.js` 에 있습니다. 커맨드는 앞 버튼에서 0.4초(`src/game.js` 의 `LINK`) 안에 다음 버튼을 눌러야 이어집니다.

### 수치

공격력은 A 한 번의 평균 피해, 방어력은 맞을 때마다 덜어 내는 피해입니다. 엽전은 상자에서만, 장비는 한 스테이지에 하나나 둘 나옵니다(`src/items.js`의 `loot`, `GIFT`). 입은 장비의 등급은 몸 둘레의 얇은 빛으로 보입니다.

추가 옵션은 영웅이 열에 셋꼴로 하나, 전설 4개, 신화 5개, 불경 6개입니다. 종류와 범위는 `src/items.js` 의 `SPAN`, `COUNT` 입니다. 치명타 데미지는 기본 150% 에 옵션을 더합니다.

**관리자 계정**: Firebase 콘솔의 Realtime Database 에서 `nangin` 아래에 `admin` 을 만들고 값으로 게임 안 이름을 적으면, 그 이름의 설정 창에 관리자 단추가 생깁니다. 게임에서는 이 값을 바꿀 수 없습니다. 관리자 기능을 한 번이라도 쓴 계정은 랭킹에 새로 오르지 않고 장비를 걸 수 없습니다.

무기는 갈래마다 세 종류로 모두 아홉입니다: 카타나·환도·태도, 요검·혈검·귀도, 쌍단검·쌍검·쌍도. 수치는 `src/items.js` 의 `FORM`, 생김새와 길이는 `src/ronin.js` 의 `FORGE`, 장비 그림은 `src/arms.js` 의 `LOOK` 입니다. 귀검 갈래의 무기는 벨 때마다 확률로 출혈(3초)을 내고 귀도가 가장 깊습니다. 온라인 대결에서는 모습만 다르고 닿는 거리와 빠르기는 같습니다.

땅은 세 스테이지마다 바뀌고 나찰은 다섯 스테이지마다 나옵니다(`src/world.js` 의 `STAY`, `LORD`). 적은 공격을 준비하는 동안, 보스는 게이지가 깨지기 전까지 맞아도 밀리지 않습니다. 2스테이지부터 나오는 정예(방패·분열·광폭·흡혈·지휘)는 `src/foe.js` 의 `ELITE` 입니다.
