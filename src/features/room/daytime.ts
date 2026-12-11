export type Daytime = 'morning' | 'day' | 'evening' | 'night';

/** 현재 시간에 따른 배경: the window and the room's light follow the clock. */
export function daytimeOf(d: Date): Daytime {
  const h = d.getHours();
  if (h >= 5 && h < 10) return 'morning';
  if (h >= 10 && h < 17) return 'day';
  if (h >= 17 && h < 20) return 'evening';
  return 'night';
}

/** The floor line, as % of the room's height (wall above, floor below). */
export const FLOOR_TOP = 56;
