import { useState } from 'react';
import { BODY_WEAR_LEVEL } from '../../features/character/growth';
import { SPECIES } from '../../features/character/species';
import { EYE_IDS, EYES, MOUTH_IDS, MOUTHS, paint } from '../../features/customization/looks';
import { seasonOf, WEAR_IDS, WEARS } from '../../features/shop/catalog';
import { Tabs } from '../../layouts';
import type { ItemId, Look, SpeciesId, WearId, WearSlot } from '../../types/game';
import { ColorPicker, InventoryGrid, ItemCard, Row, Section, ToggleRow } from '../composites';
import { Chip, Icon } from '../primitives';
import { Character } from './character/Character';
import { eunneun } from '../../utils/josa';

type Part = 'color' | 'face' | 'head' | 'body';

interface Props {
  species: SpeciesId;
  look: Look;
  level: number;
  owned: ItemId[];
  onChange(look: Look): void;
  /** A locked thing was tapped (not owned yet / not grown enough). */
  onLocked(why: string): void;
  /** The parts to offer (creation skips clothes). */
  parts?: Part[];
}

const PART_NAMES: Record<Part, string> = { color: '색 · 무늬', face: '얼굴', head: '액세서리', body: '의상' };
const SLOT_OF: Record<Exclude<Part, 'color' | 'face'>, WearSlot[]> = { head: ['head', 'face'], body: ['body'] };

/** CharacterCustomizer: every look option, live on the preview above it. */
export function CharacterCustomizer({ species, look, level, owned, onChange, onLocked, parts = ['color', 'face', 'head', 'body'] }: Props) {
  const [part, setPart] = useState<Part>(parts[0]);
  const sp = SPECIES[species];
  const set = (patch: Partial<Look>) => onChange({ ...look, ...patch });
  const base = paint(species, { ...look, color: 'base', sub: 'base' });
  const season = seasonOf(new Date());

  const wearCard = (id: WearId) => {
    const w = WEARS[id];
    const has = owned.includes(id);
    const tooYoung = w.slot === 'body' && level < BODY_WEAR_LEVEL;
    const worn = look[w.slot] === id;
    const offSeason = w.season && w.season !== season && !has;
    if (offSeason) return null;
    return (
      <ItemCard
        key={id}
        name={w.name}
        meta={!has ? `${w.price} 코인` : w.set ? w.set : w.season ? '겨울 한정' : undefined}
        corner={!has || tooYoung ? <Icon name="lock" size={18} /> : worn ? <Icon name="check" size={18} /> : null}
        selected={worn}
        label={`${w.name}${worn ? ' 벗기' : ' 입기'}`}
        art={<Character species={species} look={{ ...look, head: null, face: null, body: null, [w.slot]: id }} still />}
        onClick={() => {
          if (!has) return onLocked(`${eunneun(w.name)} 상점에서 만날 수 있어요`);
          if (tooYoung) return onLocked(`의상은 어린이(레벨 ${BODY_WEAR_LEVEL})부터 입을 수 있어요`);
          set({ [w.slot]: worn ? null : id });
        }}
      />
    );
  };

  return (
    <div>
      {parts.length > 1 && <Tabs label="꾸밀 곳" tabs={Object.fromEntries(parts.map((p) => [p, PART_NAMES[p]])) as Record<Part, string>} value={part} onChange={setPart} />}

      {part === 'color' && (
        <>
          <Section title="몸 색상">
            <ColorPicker label="몸 색상" value={look.color} base={base.main} onChange={(color) => set({ color })} />
          </Section>
          <Section title="보조 색상 (귀 · 무늬)">
            <ColorPicker label="보조 색상" value={look.sub} base={base.mark} onChange={(sub) => set({ sub })} />
          </Section>
          {(sp.pattern || sp.altEars) && (
            <Section title="털 무늬 · 귀 모양">
              {sp.pattern && <ToggleRow label="털 무늬" checked={look.pattern} onChange={(pattern) => set({ pattern })} />}
              <Row>
                {sp.altEars && (
                  <>
                    <Chip selected={look.ears === 0} onClick={() => set({ ears: 0 })}>
                      기본 귀
                    </Chip>
                    <Chip selected={look.ears === 1} onClick={() => set({ ears: 1 })}>
                      {sp.altEars}
                    </Chip>
                  </>
                )}
              </Row>
            </Section>
          )}
        </>
      )}

      {part === 'face' && (
        <>
          <Section title="눈 모양">
            <Row>
              {EYE_IDS.map((id) => (
                <Chip
                  key={id}
                  selected={look.eyes === id}
                  onClick={() => (EYES[id].level > level ? onLocked(`레벨 ${EYES[id].level}에 열리는 표정이에요`) : set({ eyes: id }))}
                >
                  {EYES[id].level > level && <Icon name="lock" size={16} />}
                  {EYES[id].name}
                </Chip>
              ))}
            </Row>
          </Section>
          <Section title="입 모양">
            <Row>
              {MOUTH_IDS.map((id) => (
                <Chip
                  key={id}
                  selected={look.mouth === id}
                  onClick={() => (MOUTHS[id].level > level ? onLocked(`레벨 ${MOUTHS[id].level}에 열리는 표정이에요`) : set({ mouth: id }))}
                >
                  {MOUTHS[id].level > level && <Icon name="lock" size={16} />}
                  {MOUTHS[id].name}
                </Chip>
              ))}
            </Row>
          </Section>
          <Section title="볼터치">
            <ToggleRow label="볼터치" checked={look.blush} onChange={(blush) => set({ blush })} />
          </Section>
        </>
      )}

      {(part === 'head' || part === 'body') && (
        <Section title={part === 'head' ? '머리 · 얼굴 소품' : '옷 (세트 · 계절 의상 포함)'}>
          <InventoryGrid label={PART_NAMES[part]}>{WEAR_IDS.filter((id) => SLOT_OF[part].includes(WEARS[id].slot)).map(wearCard)}</InventoryGrid>
        </Section>
      )}
    </div>
  );
}
