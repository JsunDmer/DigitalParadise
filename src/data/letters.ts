export interface LetterPairInfo {
  upper: string;
  lower: string;
}

export const ALL_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

// 大小写形态差异小、不易混淆的字母，用于低关卡降低难度
export const SAFE_LETTERS = 'A C E G H J K O R S V X Y Z'.split(' ');

// 视觉或发音易混的字母组，高关卡混入增加挑战
export const CONFUSABLE_GROUPS: string[][] = [
  ['b', 'd'],
  ['p', 'q'],
  ['m', 'w'],
  ['u', 'n'],
  ['i', 'l'],
  ['f', 't'],
];

export const shuffle = <T,>(list: T[]): T[] => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
