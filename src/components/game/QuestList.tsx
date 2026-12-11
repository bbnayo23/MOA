import { QUESTS, questState } from '../../features/collection/quests';
import { useGame } from '../../stores/game';
import { Button, Icon, ProgressBar } from '../primitives';
import * as q from './quest.css';

/** Quests with progress and a claim button (quest sheet and the 업적 tab share it). */
export function QuestList({ daily }: { daily: boolean }) {
  const save = useGame((g) => g.save);
  return (
    <ul className={q.list}>
      {QUESTS.filter((x) => x.daily === daily).map((x) => {
        const st = questState(save, x);
        const [cur, goal] = x.progress(save);
        return (
          <li key={x.id} className={q.item} data-state={st}>
            <div className={q.main}>
              <span className={q.title}>{x.title}</span>
              <ProgressBar value={(cur / goal) * 100} color={st === 'doing' ? '#F2D18B' : '#B8C9A5'} label={`${x.title} ${cur}/${goal}`} />
              <span className={q.reward}>
                {x.reward.tickets ? (
                  <>
                    <Icon name="ticket" size={18} /> 뽑기권 {x.reward.tickets}
                  </>
                ) : (
                  <>
                    <Icon name="coin" size={18} /> {x.reward.coins}
                  </>
                )}
                <span className={q.count}>
                  {cur}/{goal}
                </span>
              </span>
            </div>
            {st === 'claimed' ? (
              <span className={q.done}>
                <Icon name="check" size={20} /> 완료
              </span>
            ) : (
              <Button size="small" disabled={st !== 'ready'} onClick={() => useGame.getState().claim(x.id)}>
                받기
              </Button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
