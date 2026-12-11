# MONGLE · 몽글

> 나의 손끝에서 자라나는 작은 세상

![몽글 캐릭터 라인업](docs/images/lineup.png)

말랑한 찹쌀떡 같은 동물 친구를 뽑아서 이름을 지어 주고, 먹이고 씻기고 재우며 키우는 모바일 힐링 육성 게임입니다. 다마고치의 육성, 동물의 숲의 포근함, 캐릭터 꾸미기를 섞었습니다.

- 10종 동물(강아지 · 고양이 · 북극곰 · 사막여우 · 레서팬더 · 팬더 · 기니피그 · 햄스터 · 토끼 · 다람쥐)을 SVG 레이어로 그렸습니다. 색 · 표정 · 옷 · 귀 · 꼬리가 따로 움직이고, 앞 · 옆 · 뒤 모습과 잠자는 · 걷는 자세가 있습니다([모델 시트](docs/images/model-sheet.png))
- 동물은 랜덤으로 뽑힙니다. 퀘스트를 깨면 뽑기권을 받아 새 친구를 만납니다
- 상태는 시간으로 계산합니다(앱을 꺼도 흘러감). 캐릭터는 죽지 않고, 돌아오면 반갑게 맞아 줍니다

스택: React 19 · TypeScript · Vite · Zustand · vanilla-extract · Motion · Vitest · Playwright · Storybook

```bash
pnpm install
pnpm dev              # http://localhost:5173 (폰 화면 기준 390×844)
pnpm test             # 게임 규칙 단위 테스트
pnpm test:e2e         # 핵심 사용자 흐름 E2E
pnpm storybook        # 컴포넌트 문서
pnpm build            # 타입 검사 + 빌드
```

저장은 이 기기(localStorage)에 됩니다. 서버(Supabase) 연동은 Phase 3입니다.

## 문서

| 문서 | 내용 |
|---|---|
| [game-design.md](docs/game-design.md) | 기획: 루프, 상태 수치, 돌보기 규칙, 성장, 경제, 퀘스트, 뽑기 |
| [character-design.md](docs/character-design.md) | 캐릭터: 좌표계, 레이어, 10종 스펙, 애니메이션 |
| [design-system.md](docs/design-system.md) | 토큰, 글꼴, 간격, 컴포넌트, 대비 |
| [screen-specification.md](docs/screen-specification.md) | 화면별 구성과 동작 |
| [architecture.md](docs/architecture.md) | 폴더, 데이터 흐름, 저장·복구, 테스트 |
| [database.md](docs/database.md) | Supabase 스키마 · RLS · RPC 설계 |
| [development-roadmap.md](docs/development-roadmap.md) | Phase 1~3 진행 상황 |

## 배포 (Vercel)

- `main`에 push하면 프로덕션에 자동 배포됩니다
- 다른 브랜치를 push하면 브랜치별 미리보기 URL이 생깁니다(커밋 옆 Vercel 체크에서 확인)
- PWA: 휴대폰에서 ‘홈 화면에 추가’하면 앱처럼 열립니다
