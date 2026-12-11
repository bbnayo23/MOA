# 데이터베이스 설계 (Phase 3: Supabase)

> 지금(MVP)은 기기 저장(localStorage)이다. 이 문서는 서버로 옮길 때의 **설계**이고, 아직 만들지 않았다. 지금 저장되는 모양은 `src/types/game.ts`의 `Save`에 있다.

## 1. 원칙

- 사용자 1 : 캐릭터 N
- **서버 시간이 기준이다.** 상태는 `stats_updated_at`과 `now()`의 차이로 서버 함수가 계산한다(클라이언트 계산은 화면 표시용).
- **재화와 아이템 변경은 서버 함수(RPC)에서 트랜잭션으로** 처리한다. 클라이언트는 직접 `insert`/`update` 하지 않는다.
- RLS: 모든 행은 `auth.uid()`의 것만 읽는다. 쓰기는 RPC만 한다(`security definer`). 남의 캐릭터나 인벤토리는 볼 수도, 고칠 수도 없다.
- 정적 데이터(species, items, achievements)는 모두 읽을 수 있고, 쓰기는 관리자만 한다.

## 2. ERD

```mermaid
erDiagram
  profiles ||--o{ characters : owns
  profiles ||--o{ inventories : has
  profiles ||--|| rooms : has
  profiles ||--o{ transactions : logs
  profiles ||--o{ activity_logs : logs
  profiles ||--o{ game_records : plays
  profiles ||--o{ user_achievements : earns
  species ||--o{ characters : "is a"
  species ||--o{ character_preferences : likes
  characters ||--|| character_appearances : wears
  characters ||--|| character_stats : feels
  characters ||--o{ character_evolutions : grows
  items ||--o{ inventories : "stacked in"
  items ||--o{ room_objects : placed
  rooms ||--o{ room_objects : contains
  achievements ||--o{ user_achievements : "earned as"
```

## 3. 테이블

| 테이블 | 주요 컬럼 | 비고 |
|---|---|---|
| **profiles** | `id uuid pk = auth.users.id`, `nickname`, `coins int ≥ 0`, `tickets int ≥ 0`, `hatching text → species`, `active_character uuid`, `settings jsonb`, `best_score int`, `last_seen_at`, `created_at` | 지갑과 진행 상태 |
| **species** | `id text pk` (dog…squirrel), `name`, `nature`, `trick`, `trick_line`, `main_color`, `belly_color`, `mark_color` | 정적 |
| **character_preferences** | `species_id`, `food_id → items`, `kind ('likes'\|'dislikes')` | 정적. 좋아함/싫어함 |
| **characters** | `id uuid pk`, `owner uuid → profiles`, `species_id`, `name varchar(8)`, `personality`, `level int`, `exp int`, `love numeric(5,2) 0..100`, `care jsonb`(돌본 횟수), `tasted text[]`, `born_at` | unique(`owner`, `species_id`): 같은 동물은 한 번만 |
| **character_appearances** | `character_id pk`, `color`, `sub_color`, `pattern bool`, `ears smallint`, `eyes`, `mouth`, `blush bool`, `head_item`, `face_item`, `body_item` | 착용 아이템은 인벤토리에 있어야 함(RPC 검사) |
| **character_stats** | `character_id pk`, `hunger`, `happy`, `clean`, `energy` (numeric 0..100, check), `asleep_since timestamptz null`, `stats_updated_at` | 시간 계산의 기준 |
| **character_evolutions** | `id`, `character_id`, `stage ('아기'…'성체')`, `level`, `reached_at`, `memory text` | 성장 기록·추억 앨범 |
| **items** | `id text pk`, `kind ('food'\|'wear'\|'furniture'\|'wall'\|'floor')`, `name`, `price int`, `slot`, `fill`, `set_name`, `season`, `width`, `on_wall bool` | 정적 카탈로그 |
| **inventories** | `owner`, `item_id`, `qty int ≥ 0`, pk(`owner`, `item_id`) | 음식은 수량, 나머지는 1 |
| **rooms** | `owner pk`, `wall_id`, `floor_id`, `updated_at` | |
| **room_objects** | `id uuid`, `owner`, `item_id`, `x numeric`, `y numeric`, unique(`owner`, `item_id`) | 가구 하나에 자리 하나 |
| **game_records** | `id`, `owner`, `character_id`, `game ('catch')`, `score`, `started_at`, `ended_at` | 점수는 서버 검증(시간·최대 점수) |
| **transactions** | `id bigserial`, `owner`, `delta_coins`, `delta_tickets`, `reason ('quest'\|'level'\|'game'\|'buy'\|'draw')`, `ref text`, `created_at` | 재화가 바뀔 때마다 한 줄(감사 로그) |
| **activity_logs** | `id`, `owner`, `character_id`, `action ('feed'\|'play'\|'wash'\|'sleep'\|'wake'\|'pet'\|'talk')`, `detail jsonb`, `created_at` | 일일 퀘스트 집계, 남용 감지 |
| **achievements** | `id text pk` (d-feed, m-lv3 …), `title`, `daily bool`, `goal int`, `reward_coins`, `reward_tickets` | 정적 |
| **user_achievements** | `owner`, `achievement_id`, `period date` (도전 과제는 `'epoch'`), `claimed_at`, pk(`owner`, `achievement_id`, `period`) | 중복 수령 방지 |

## 4. 서버 함수 (RPC, 모두 트랜잭션)

| 함수 | 하는 일 |
|---|---|
| `tick()` | 내 캐릭터 상태를 `now()`까지 진행(잠 → 자동 기상 포함) |
| `care(character, action, food?)` | tick → 규칙 적용 → `activity_logs` → 경험치·레벨업 → 레벨업 코인 `transactions` |
| `buy(item, qty)` | 코인 확인 → `profiles.coins` 차감 → `inventories` 증가 → `transactions`. 잔액이 음수가 되면 실패 |
| `claim(achievement)` | 진행도 계산(서버) → 미수령 확인 → 보상 → `user_achievements` + `transactions` |
| `draw()` | 뽑기권 확인 → 못 만난 동물 중 서버에서 랜덤 → `profiles.hatching` 고정 |
| `adopt(name, personality, appearance)` | `hatching`에서 캐릭터 생성 → 시작 음식 지급 |
| `set_appearance(character, look)` / `set_room(room)` | 보유·해금 검사 후 저장 |
| `finish_game(record_id, score)` | 경과 시간 대비 최대 점수 검사 → 코인·경험치 |

규칙은 지금의 `src/features/*` 순수 함수와 같아야 한다. 같은 테스트 데이터로 서버 결과를 확인하는 계약 테스트를 둔다.

## 5. RLS 예시

```sql
alter table characters enable row level security;
create policy "own characters: read" on characters for select using (owner = auth.uid());
-- no insert/update/delete policies: writes happen only inside security-definer RPCs

alter table items enable row level security;
create policy "catalog: read" on items for select using (true);
```

## 6. 옮기기 (로컬 → 서버)

1. 익명 로그인(Supabase Auth anonymous) → 계정 생성
2. `import_local_save(save jsonb)` RPC: 한 번만 실행. 값의 범위와 보유 가능 여부를 검사한 뒤 테이블로 나눠 넣는다
3. 이후 `SaveRepository`의 Supabase 구현이 `load`(조회 + tick)와 `save`(RPC 호출)를 맡는다
