# 아키텍처

## 1. 스택

| 영역 | 사용 | 비고 |
|---|---|---|
| UI | React 19 + TypeScript (strict) | `tsc --noEmit` 통과 필수 |
| 빌드 | Vite 8 | |
| 상태 | Zustand 5 | 게임 저장(`stores/game`) / 화면 상태(`stores/ui`) 분리 |
| 스타일 | vanilla-extract | 토큰 `styles/tokens.css.ts` |
| 애니메이션 | Motion 15 | 캐릭터 레이어별 애니메이션, 시트·팝업·화면 전환 |
| 그래픽 | SVG (코드로 그림) | 캐릭터·음식·가구·아이콘 |
| 테스트 | Vitest (규칙), Playwright (E2E) | `pnpm test`, `pnpm test:e2e` |
| 문서화 | Storybook 11 | `pnpm storybook` |
| 배포 | Vercel, PWA(manifest + service worker) | |

**아직 쓰지 않는 것과 이유**
- Phaser: 미니게임 1종(간식 받기)은 DOM + `requestAnimationFrame`으로 충분하다. 물리나 타일맵이 필요한 게임을 만들 때 넣는다.
- Supabase: MVP는 기기 저장이다. 저장소 인터페이스를 분리해 두었다(§4).
- Capacitor: Phase 3(앱 패키징)에 넣는다. 지금은 PWA로 홈 화면에 설치할 수 있다.

## 2. 폴더

```
src/
  app/            App(온보딩·게임 라우팅, 헤더·내비·팝업), ErrorBoundary
  types/          game.ts: Save, Pet, Look, Room … 데이터 모양
  features/       게임 규칙 (순수 함수, React 없음)
    character/    species(10종), growth(레벨·단계·해금·키운 성격), lines(대사)
    customization/looks(색·눈·입·성격·랜덤 생성·paint)
    care/         stats(시간 계산·감정), care(먹이·놀이·목욕·잠·쓰다듬기·대화)
    room/         daytime(시간대)
    shop/         catalog(음식·의상·가구·벽지·바닥·시즌)
    collection/   quests(퀘스트·뽑기·하루 초기화)
    mini-games/   catch(간식 받기)
    game.ts       저장 전체 규칙: newSave · tick · adopt · gainExp · buy · setLook · setRoom · finishGame
  stores/         game.ts(Zustand: 규칙 호출 + 저장), ui.ts(페이지·시트·토스트·팝업)
  services/       storage(저장소 인터페이스 + localStorage 구현 + 복구), sound(Web Audio 효과음)
  hooks/          usePetActor(지금 하는 동작·말풍선), useNow
  components/
    primitives/   Button, IconButton, ProgressBar, Input, Toggle, Chip, Icon
    composites/   GameHeader, BottomNavigation, StatusBar, SpeechBubble, BottomSheet, RewardPopup …
    game/         character/(geometry · anatomy · face · wear · effects · anims · Character),
                  CharacterCustomizer, Room, Furniture, Food, QuestList
  layouts/        레이아웃 클래스(frame · page · scene · panel) + Tabs · BackBar · ScrollPage
  pages/          Splash, Select, Create, Home, Feed, Bath, Sleep, Dress, Play, Collection, Shop, Sheets
  styles/         tokens.css.ts, global.css.ts
  utils/          josa(한국어 조사)
  tests/          Vitest 단위 테스트
e2e/              Playwright 핵심 흐름
docs/             기획·디자인·아키텍처 문서
```

`assets/`는 없다. 그림이 모두 SVG 코드이고, 효과음도 코드로 만든다.

## 3. 데이터 흐름

```
사용자 입력 → page → useGame 액션 → features/* 순수 함수(Save → Save) → set() → 구독자 재렌더
                                                                  └→ 250ms 모아서 repo.save()
```

- **규칙과 그리기를 분리한다.** `features/`는 React도 DOM도 모른다. 그래서 Vitest로 바로 테스트한다.
- 스토어 액션은 늘 `tick()`(시간을 지금까지 진행) → 규칙 → 경험치·레벨업 정산 순서로 처리한다.
- 컴포넌트는 필요한 조각만 구독해서 불필요한 재렌더를 줄인다(`useGame((g) => g.save.room)`). 썸네일 캐릭터는 `still`이라 애니메이션 루프가 없다.

## 4. 저장 · 복구 (`services/storage.ts`)

```ts
interface SaveRepository { load(): Save | null; save(s: Save): void; clear(): void }
```

- MVP 구현은 `localRepository`(키 `mongle-save`). Supabase로 옮길 때는 같은 인터페이스로 구현하고 `stores/game.ts`의 `repo`만 바꾼다.
- 저장 시점: 변경 후 250ms 모아서, 그리고 `pagehide`·탭 숨김 때 즉시.
- 불러오기: `restore()`가 버전을 확인하고, 빠진 필드는 새 저장의 기본값으로 채운다(예전 저장도 열림). JSON이 깨졌으면 `mongle-save-broken-<시각>`으로 따로 보관하고 새로 시작한다. 저장소가 막혀 있으면(사생활 보호 모드) 저장 없이 계속 플레이한다.
- 알 수 없는 아이템 ID(삭제된 아이템 등)는 외형에서 조용히 빠진다(`sanitizeLook`).
- 화면 그리기에서 오류가 나면 ErrorBoundary가 ‘다시 열기’를 보여 준다. 저장은 건드리지 않는다.

## 5. 시간

- 상태는 `updatedAt`부터 지금까지의 시간 차이로 계산한다(`advance`). 앱이 열려 있는 동안 30초마다, 탭이 다시 보일 때, 모든 행동 직전에 계산한다.
- 잠은 시작 시각(`asleep`)을 저장한다. 체력이 차는 시점에 스스로 깨고, 남은 시간은 깨어 있는 비율로 계산한다.
- 하루 퀘스트는 기기의 날짜로 바뀐다(`dayKey`). 서버를 붙이면 서버 시간을 기준으로 한다(§database).

## 6. 테스트

- `pnpm test`: 상태 계산, 돌보기 반응, 성장·레벨업 보상, 상점·외형·방 검증, 퀘스트·뽑기, 저장·복구, 미니게임, 조사 (34개)
- `pnpm test:e2e`: (1) 뽑기 → 생성 → 먹이·놀이·쓰다듬기 → 새로고침 후 유지 (2) 퀘스트 보상 → 모든 탭
- `pnpm build`: 타입 검사 + 프로덕션 빌드

## 7. 접근성 · 성능

- 모든 버튼에 이름, 진행 막대는 `role=progressbar` + 값, 시트는 `role=dialog`, 말풍선·토스트는 `role=status`
- 캐릭터: 탭 = 대화, 문지르기 = 쓰다듬기, 키보드 Enter = 대화. 먹이는 탭으로도 줄 수 있고, 목욕은 버튼으로도 할 수 있으며, 가구는 방향키로도 옮길 수 있다
- `prefers-reduced-motion`과 설정의 ‘움직임 줄이기’를 따른다
- 애니메이션은 transform·opacity만 쓴다. 썸네일은 멈춰 둔다
