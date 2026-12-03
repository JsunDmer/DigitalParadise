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

// 字形相近的字对，用于火眼金睛辨字游戏
export const SIMILAR_PAIRS: [string, string][] = [
  ['日', '目'],
  ['土', '士'],
  ['人', '入'],
  ['大', '太'],
  ['天', '夫'],
  ['干', '千'],
  ['未', '末'],
  ['乌', '鸟'],
  ['木', '禾'],
  ['白', '百'],
  ['己', '已'],
  ['刀', '力'],
];

// 差异细微的字对，用于高关卡
export const HARD_PAIRS: [string, string][] = [
  ['未', '末'],
  ['己', '已'],
  ['干', '千'],
  ['天', '夫'],
  ['土', '士'],
  ['人', '入'],
];

export interface HanziWordItem {
  word: string;
  emoji: string;
}

// 双字词，用于词语拼拼组词游戏
export const WORD_ITEMS: HanziWordItem[] = [
  { word: '太阳', emoji: '☀️' },
  { word: '月亮', emoji: '🌙' },
  { word: '苹果', emoji: '🍎' },
  { word: '香蕉', emoji: '🍌' },
  { word: '西瓜', emoji: '🍉' },
  { word: '汽车', emoji: '🚗' },
  { word: '小猫', emoji: '🐱' },
  { word: '小狗', emoji: '🐶' },
  { word: '雨伞', emoji: '☂️' },
  { word: '星星', emoji: '⭐' },
  { word: '花朵', emoji: '🌸' },
  { word: '米饭', emoji: '🍚' },
  { word: '牛奶', emoji: '🥛' },
  { word: '鸡蛋', emoji: '🥚' },
  { word: '书包', emoji: '🎒' },
  { word: '火车', emoji: '🚂' },
  { word: '飞机', emoji: '✈️' },
  { word: '大树', emoji: '🌳' },
  { word: '白云', emoji: '☁️' },
  { word: '石头', emoji: '🪨' },
];

export const shuffleHanzi = <T,>(list: T[]): T[] => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
