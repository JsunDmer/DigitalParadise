export interface PhonicsWord {
  letter: string;
  word: string;
  emoji: string;
}

// 首字母单词（自然拼读启蒙），X 用 xylophone 近似
export const PHONICS_WORDS: PhonicsWord[] = [
  { letter: 'A', word: 'apple', emoji: '🍎' },
  { letter: 'B', word: 'ball', emoji: '⚽' },
  { letter: 'C', word: 'cat', emoji: '🐱' },
  { letter: 'D', word: 'dog', emoji: '🐶' },
  { letter: 'E', word: 'egg', emoji: '🥚' },
  { letter: 'F', word: 'fish', emoji: '🐟' },
  { letter: 'G', word: 'grapes', emoji: '🍇' },
  { letter: 'H', word: 'house', emoji: '🏠' },
  { letter: 'I', word: 'ice cream', emoji: '🍦' },
  { letter: 'J', word: 'juice', emoji: '🧃' },
  { letter: 'K', word: 'kite', emoji: '🪁' },
  { letter: 'L', word: 'lion', emoji: '🦁' },
  { letter: 'M', word: 'moon', emoji: '🌙' },
  { letter: 'N', word: 'nose', emoji: '👃' },
  { letter: 'O', word: 'orange', emoji: '🍊' },
  { letter: 'P', word: 'panda', emoji: '🐼' },
  { letter: 'Q', word: 'queen', emoji: '👸' },
  { letter: 'R', word: 'rabbit', emoji: '🐰' },
  { letter: 'S', word: 'sun', emoji: '☀️' },
  { letter: 'T', word: 'tiger', emoji: '🐯' },
  { letter: 'U', word: 'umbrella', emoji: '☂️' },
  { letter: 'V', word: 'van', emoji: '🚐' },
  { letter: 'W', word: 'watermelon', emoji: '🍉' },
  { letter: 'X', word: 'xylophone', emoji: '🎹' },
  { letter: 'Y', word: 'yoyo', emoji: '🪀' },
  { letter: 'Z', word: 'zebra', emoji: '🦓' },
];

// 低关卡使用高频首字母，降低难度
export const PHONICS_EASY_LETTERS = 'ABCDFKHLMPST'.split('');

export interface SpellWord {
  word: string;
  emoji: string;
}

export const SPELL_WORDS_3: SpellWord[] = [
  { word: 'cat', emoji: '🐱' },
  { word: 'dog', emoji: '🐶' },
  { word: 'sun', emoji: '☀️' },
  { word: 'bus', emoji: '🚌' },
  { word: 'cup', emoji: '🥤' },
  { word: 'pig', emoji: '🐷' },
  { word: 'bee', emoji: '🐝' },
  { word: 'egg', emoji: '🥚' },
  { word: 'fox', emoji: '🦊' },
  { word: 'hat', emoji: '🎩' },
];

export const SPELL_WORDS_4: SpellWord[] = [
  { word: 'fish', emoji: '🐟' },
  { word: 'bird', emoji: '🐦' },
  { word: 'cake', emoji: '🍰' },
  { word: 'star', emoji: '⭐' },
  { word: 'moon', emoji: '🌙' },
  { word: 'tree', emoji: '🌳' },
  { word: 'frog', emoji: '🐸' },
  { word: 'boat', emoji: '⛵' },
  { word: 'duck', emoji: '🦆' },
];

export const SPELL_WORDS_5: SpellWord[] = [
  { word: 'apple', emoji: '🍎' },
  { word: 'tiger', emoji: '🐯' },
  { word: 'house', emoji: '🏠' },
  { word: 'panda', emoji: '🐼' },
  { word: 'lemon', emoji: '🍋' },
  { word: 'plant', emoji: '🌱' },
];
