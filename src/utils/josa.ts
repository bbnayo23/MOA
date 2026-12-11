// Korean particles change with the last syllable (받침): 북극곰이 / 강아지가, 콩떡이와 / 몽글이와.

const hasBatchim = (word: string) => {
  const c = word.charCodeAt(word.length - 1);
  return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 !== 0;
};

/** Subject: 이 / 가. */
export const iga = (w: string) => w + (hasBatchim(w) ? '이' : '가');
/** Topic: 은 / 는. */
export const eunneun = (w: string) => w + (hasBatchim(w) ? '은' : '는');

/** How you call a pet by name: 콩떡 → 콩떡이 (then any particle fits: 콩떡이가, 콩떡이와). */
export const called = (name: string) => name + (hasBatchim(name) ? '이' : '');
