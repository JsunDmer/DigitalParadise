export interface HanziItem {
  char: string;
  emoji: string;
}

// 具象高频字，emoji 与字形/字义对应直观
export const HANZI_BASIC: HanziItem[] = [
  { char: '日', emoji: '☀️' },
  { char: '月', emoji: '🌙' },
  { char: '山', emoji: '⛰️' },
  { char: '水', emoji: '💧' },
  { char: '火', emoji: '🔥' },
  { char: '花', emoji: '🌸' },
  { char: '树', emoji: '🌳' },
  { char: '鸟', emoji: '🐦' },
  { char: '鱼', emoji: '🐟' },
  { char: '猫', emoji: '🐱' },
  { char: '狗', emoji: '🐶' },
  { char: '车', emoji: '🚗' },
  { char: '星', emoji: '⭐' },
  { char: '手', emoji: '✋' },
  { char: '口', emoji: '👄' },
];

export const HANZI_EXTRA: HanziItem[] = [
  { char: '雨', emoji: '🌧️' },
  { char: '云', emoji: '☁️' },
  { char: '草', emoji: '🌿' },
  { char: '马', emoji: '🐴' },
  { char: '牛', emoji: '🐮' },
  { char: '羊', emoji: '🐑' },
  { char: '门', emoji: '🚪' },
  { char: '伞', emoji: '☂️' },
  { char: '心', emoji: '❤️' },
  { char: '耳', emoji: '👂' },
  { char: '目', emoji: '👀' },
  { char: '船', emoji: '⛵' },
  { char: '灯', emoji: '💡' },
  { char: '钟', emoji: '⏰' },
  { char: '书', emoji: '📖' },
];

export const HANZI_ALL: HanziItem[] = [...HANZI_BASIC, ...HANZI_EXTRA];

export const shuffleHanzi = <T,>(list: T[]): T[] => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
