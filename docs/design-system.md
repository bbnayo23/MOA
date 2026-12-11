# 디자인 시스템

따뜻한 크림색 바탕, 파스텔 포인트, 코코아 브라운 선. 키워드는 Soft · Cozy · Warm · Chubby · Rounded · Minimal · Kawaii · Healing · Playful · Mochi-like.

구현: vanilla-extract (`src/styles/tokens.css.ts`). 컴포넌트는 **semantic 토큰(`vars`)만** 쓴다. primitive 토큰은 semantic을 정의할 때만 쓴다.

## 1. 색

### Primitive

| 토큰 | 값 | | 토큰 | 값 |
|---|---|---|---|---|
| milk | #FCF3E7 | | green | #B8C9A5 |
| ivory | #FFFDF8 | | blue | #B9CFE3 |
| honey | #E9B476 | | lavender | #D5C4E6 |
| honeyDeep | #D59A57 | | butter | #F2D18B |
| peach | #EAB7B5 | | rose | #D99595 |
| cocoa | #74513D | | sand | #E6D7C7 |
| cocoaDeep | #5A3C2B | | sandLight | #F3E8DB |
| cocoaSoft | #9C8270 | | cocoaSoftDark | #7E624E |

### Semantic

| 용도 | 토큰 | 값 |
|---|---|---|
| Primary | `color.primary` / `primaryPressed` | honey / honeyDeep |
| Primary 위 글자 | `color.onPrimary` | cocoaDeep (5.3:1) |
| Secondary | `color.secondary` | peach |
| Background | `color.bg` | milk |
| Surface | `color.surface` / `surfaceSunk` | ivory / sandLight |
| Text Primary | `color.text` | cocoa (밀크 위 6.4:1) |
| Text Secondary | `color.textSoft` | cocoaSoftDark (밀크 위 5.1:1) |
| Border | `color.border` | sand |
| Success / Info / Accent / Warning / Error | | green / blue / lavender / butter / rose |

**대비**: 명세의 Text Secondary `#9C8270`은 밀크 배경 위에서 3.3:1이라 작은 글자로는 부족하다. 그래서 보조 글자에는 `#7E624E`(밀크 5.1:1, 가장 어두운 바탕 sandLight에서도 4.6:1)를 쓰고, `#9C8270`은 장식(테두리, 아이콘)에만 쓴다. honey 버튼 위 글자도 cocoa(3.8:1) 대신 더 어두운 cocoaDeep(5.3:1)으로 했다.

## 2. 글꼴

- 한국어: Pretendard Variable (CDN dynamic subset)
- 로고·숫자 강조: Fredoka (둥근 영문)
- 크기: xs 12 · s 13 · m 15(본문) · l 17 · xl 22(제목) · xxl 28
- 입력창은 터치 기기에서 16px (iOS 확대 방지)

## 3. 간격 · 모서리 · 그림자

- 간격(4px 기반): 4 · 8 · 12 · 16 · 20 · 24 · 32. 화면 좌우 여백 16, 카드 안 16
- 모서리: s 8 · m 12 · l 20 · xl 28 · pill 9999
- 그림자: s `0 2px 6px` 10%, m `0 8px 22px` 14%, lip(버튼 아래 입술) `inset 0 -3px 0`
- 터치 영역 최소 44 × 44 (`vars.touch`)

## 4. 레이아웃

- 기준 390 × 844, 320~480 대응. 480보다 넓으면 가운데에 폰 비율 프레임(둥근 모서리, 그림자)
- Safe Area: 위 헤더와 아래 내비에 `env(safe-area-inset-*)`
- 헤더는 장면 위에 떠 있다(방이 화면 끝까지 보이도록). 하단 내비는 고정
- 장면 화면(홈·먹이·목욕·잠): 위는 장면, 아래는 둥근 패널(상태 + 버튼)

## 5. 컴포넌트

| 분류 | 컴포넌트 (`src/components`) |
|---|---|
| Primitives | Button(primary·secondary·soft, small·medium·large), IconButton(+배지), ProgressBar, Input, Toggle(체크박스 역할), Chip(라디오 역할), Icon |
| Composites | GameHeader, CurrencyDisplay, BottomNavigation, StatusBar, SpeechBubble, BottomSheet, RewardPopup, Toast, InventoryGrid, ItemCard, ColorPicker, Section, Row, ToggleRow |
| Game | Character(Renderer + Animator), CharacterCustomizer, Room, FurnitureArt, FoodArt, QuestList |
| Layout | Tabs, BackBar, ScrollPage, 레이아웃 클래스(frame · page · scene · panel) |

명세의 Text · Badge · Slider · Radio · Divider는 따로 만들지 않았다. 글자는 토큰 클래스로 처리하고, 배지는 IconButton 안에, 라디오는 Chip, 체크박스는 Toggle이 맡는다. 슬라이더와 구분선은 쓰는 화면이 없다.

Storybook(`pnpm storybook`): Character(10종 · 전체 상태 · 고유 행동 · 꾸민 모습), Primitives, Composites.

## 6. 아이콘

이모지를 쓰지 않는다. 32×32 SVG 아이콘(`Icon.tsx`)과 음식·가구 그림이 캐릭터와 같은 외곽선과 파스텔 색을 쓴다.

## 7. 움직임

- 눌리는 것은 아래로 2px + 0.98배 (`:active`)
- 시트·팝업·말풍선은 스프링(stiffness 360~420)
- 화면 전환은 0.22초 페이드 + 12px 위로
- `MotionConfig reducedMotion="user"`: 기기 설정을 따르고, 설정의 ‘움직임 줄이기’를 켜면 `"always"`. 썸네일 캐릭터는 늘 멈춰 있다(성능)
