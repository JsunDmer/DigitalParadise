export const colors = {
  primary: '#FF6B6B',
  primaryLight: '#FF8A8A',
  primaryDark: '#E85555',

  secondary: '#4ECDC4',
  accent: '#FFE66D',

  game: {
    count: '#4A90E2',
    match: '#F5A623',
    sequence: '#7ED321',
    addition: '#9013FE',
    compare: '#00CEC9',
    pattern: '#7ED321',
    flash: '#FF5E7E',
    subtraction: '#EF5350',
    listen: '#5C6BC0',
    letterMatch: '#26C6DA',
    letterFind: '#FFA726',
    letterSequence: '#7E57C2',
    letterPhonics: '#26A69A',
    wordSpell: '#EC407A',
    hanziPicture: '#AB47BC',
    hanziListen: '#26A69A',
    hanziDifference: '#FFB300',
    hanziWord: '#5C6BC0',
    hanziRadical: '#E07A5F',
  },

  background: '#FFF9F0',
  surface: '#FFFFFF',

  text: {
    primary: '#2D3436',
    secondary: '#636E72',
  },

  success: '#7ED321',
  error: '#FF6B6B',
  warning: '#F5A623',

  star: '#FFE66D',
  locked: '#B2BEC3',
  overlay: 'rgba(0, 0, 0, 0.7)',
  border: '#E0E0E0',
};

export type ColorTheme = typeof colors;

export function lighten(hex: string, amount: number): string {
  const value = hex.replace('#', '');
  const channels = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16));
  const mixed = channels.map((c) => Math.round(c + (255 - c) * amount));
  return `#${mixed.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}
