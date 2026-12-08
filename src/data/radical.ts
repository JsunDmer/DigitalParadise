import type { ImageSourcePropType } from 'react-native';

// 偏旁拼字：形声字拆合数据。
// 每阶一个声音家族，目标字的声旁读音与整字读音相近，供孩子用「意思 + 读音」两条线索拼字。

export interface RadicalMeaning {
  id: string;
  glyph: string;
  name: string;
  hint: string;
  emoji: string;
}

export interface RadicalSound {
  id: string;
  glyph: string;
  pinyin: string;
  spoken: string;
}

export interface RadicalChar {
  char: string;
  meaningId: string;
  soundId: string;
  word: string;
  pinyin: string;
  emoji: string;
}

export interface RadicalAnimal {
  id: string;
  name: string;
  emoji: string;
  image: ImageSourcePropType;
}

export interface RadicalStage {
  name: string;
  tip: string;
  animal: RadicalAnimal;
  meaningIds: string[];
  soundIds: string[];
  targets: RadicalChar[];
}

export const RADICAL_MEANINGS: Record<string, RadicalMeaning> = {
  water: { id: 'water', glyph: '氵', name: '三点水', hint: '和水有关', emoji: '💧' },
  speech: { id: 'speech', glyph: '讠', name: '言字旁', hint: '和说话有关', emoji: '💬' },
  heart: { id: 'heart', glyph: '忄', name: '竖心旁', hint: '和心情有关', emoji: '❤️' },
  sun: { id: 'sun', glyph: '日', name: '日字旁', hint: '和太阳有关', emoji: '☀️' },
  eye: { id: 'eye', glyph: '目', name: '目字旁', hint: '和眼睛有关', emoji: '👀' },
  hand: { id: 'hand', glyph: '扌', name: '提手旁', hint: '和手的动作有关', emoji: '✋' },
  foot: { id: 'foot', glyph: '足', name: '足字旁', hint: '和脚有关', emoji: '🦶' },
  fire: { id: 'fire', glyph: '火', name: '火字旁', hint: '和火有关', emoji: '🔥' },
  food: { id: 'food', glyph: '饣', name: '食字旁', hint: '和吃有关', emoji: '🍚' },
  cloth: { id: 'cloth', glyph: '衤', name: '衣字旁', hint: '和衣服有关', emoji: '👕' },
  grass: { id: 'grass', glyph: '艹', name: '草字头', hint: '和花草有关', emoji: '🌿' },
  woman: { id: 'woman', glyph: '女', name: '女字旁', hint: '和女孩有关', emoji: '👧' },
  beast: { id: 'beast', glyph: '犭', name: '反犬旁', hint: '和动物有关', emoji: '🐾' },
  metal: { id: 'metal', glyph: '钅', name: '金字旁', hint: '和金属有关', emoji: '🔔' },
};

export const RADICAL_SOUNDS: Record<string, RadicalSound> = {
  qing: { id: 'qing', glyph: '青', pinyin: 'qīng', spoken: '青草的青' },
  bao: { id: 'bao', glyph: '包', pinyin: 'bāo', spoken: '面包的包' },
  hua: { id: 'hua', glyph: '化', pinyin: 'huà', spoken: '变化的化' },
  zao: { id: 'zao', glyph: '早', pinyin: 'zǎo', spoken: '早上的早' },
  cai: { id: 'cai', glyph: '采', pinyin: 'cǎi', spoken: '采花的采' },
  ma: { id: 'ma', glyph: '马', pinyin: 'mǎ', spoken: '大马的马' },
  qie: { id: 'qie', glyph: '且', pinyin: 'qiě', spoken: '而且的且' },
  miao: { id: 'miao', glyph: '苗', pinyin: 'miáo', spoken: '禾苗的苗' },
  zhong: { id: 'zhong', glyph: '中', pinyin: 'zhōng', spoken: '中间的中' },
  ding: { id: 'ding', glyph: '丁', pinyin: 'dīng', spoken: '园丁的丁' },
};

const CAT: RadicalAnimal = {
  id: 'cat',
  name: '咪咪',
  emoji: '🐱',
  image: require('../../assets/game-art/radical/cat.png'),
};

const BEAR: RadicalAnimal = {
  id: 'bear',
  name: '熊大力',
  emoji: '🐻',
  image: require('../../assets/game-art/radical/bear.png'),
};

const RABBIT: RadicalAnimal = {
  id: 'rabbit',
  name: '兔苗苗',
  emoji: '🐰',
  image: require('../../assets/game-art/radical/rabbit.png'),
};

const FOX: RadicalAnimal = {
  id: 'fox',
  name: '狐小满',
  emoji: '🦊',
  image: require('../../assets/game-art/radical/fox.png'),
};

export const RADICAL_STAGES: RadicalStage[] = [
  {
    name: '青字家族',
    tip: '这几个字，读音都像青。',
    animal: CAT,
    meaningIds: ['water', 'speech', 'heart', 'sun', 'eye'],
    soundIds: ['qing'],
    targets: [
      { char: '清', meaningId: 'water', soundId: 'qing', word: '清水', pinyin: 'qīng', emoji: '💧' },
      { char: '请', meaningId: 'speech', soundId: 'qing', word: '请客', pinyin: 'qǐng', emoji: '🙏' },
      { char: '情', meaningId: 'heart', soundId: 'qing', word: '心情', pinyin: 'qíng', emoji: '😊' },
      { char: '晴', meaningId: 'sun', soundId: 'qing', word: '晴天', pinyin: 'qíng', emoji: '☀️' },
      { char: '睛', meaningId: 'eye', soundId: 'qing', word: '眼睛', pinyin: 'jīng', emoji: '👀' },
    ],
  },
  {
    name: '包字家族',
    tip: '这几个字，读音都像包。',
    animal: BEAR,
    meaningIds: ['hand', 'foot', 'fire', 'food', 'cloth'],
    soundIds: ['bao'],
    targets: [
      { char: '抱', meaningId: 'hand', soundId: 'bao', word: '拥抱', pinyin: 'bào', emoji: '🤗' },
      { char: '跑', meaningId: 'foot', soundId: 'bao', word: '赛跑', pinyin: 'pǎo', emoji: '🏃' },
      { char: '炮', meaningId: 'fire', soundId: 'bao', word: '鞭炮', pinyin: 'pào', emoji: '🧨' },
      { char: '饱', meaningId: 'food', soundId: 'bao', word: '吃饱', pinyin: 'bǎo', emoji: '🍚' },
      { char: '袍', meaningId: 'cloth', soundId: 'bao', word: '长袍', pinyin: 'páo', emoji: '👘' },
    ],
  },
  {
    name: '花草',
    tip: '草字头的字，都和小草有关。按读音挑一挑。',
    animal: RABBIT,
    meaningIds: ['grass'],
    soundIds: ['hua', 'zao', 'cai', 'bao'],
    targets: [
      { char: '花', meaningId: 'grass', soundId: 'hua', word: '花朵', pinyin: 'huā', emoji: '🌸' },
      { char: '草', meaningId: 'grass', soundId: 'zao', word: '小草', pinyin: 'cǎo', emoji: '🌿' },
      { char: '菜', meaningId: 'grass', soundId: 'cai', word: '青菜', pinyin: 'cài', emoji: '🥬' },
      { char: '苞', meaningId: 'grass', soundId: 'bao', word: '花苞', pinyin: 'bāo', emoji: '🌱' },
    ],
  },
  {
    name: '动物镇',
    tip: '先看意思，再听读音。',
    animal: FOX,
    meaningIds: ['woman', 'beast', 'metal', 'fire'],
    soundIds: ['ma', 'qie', 'miao', 'zhong', 'ding'],
    targets: [
      { char: '妈', meaningId: 'woman', soundId: 'ma', word: '妈妈', pinyin: 'mā', emoji: '👩' },
      { char: '姐', meaningId: 'woman', soundId: 'qie', word: '姐姐', pinyin: 'jiě', emoji: '👧' },
      { char: '猫', meaningId: 'beast', soundId: 'miao', word: '小猫', pinyin: 'māo', emoji: '🐱' },
      { char: '钟', meaningId: 'metal', soundId: 'zhong', word: '闹钟', pinyin: 'zhōng', emoji: '⏰' },
      { char: '灯', meaningId: 'fire', soundId: 'ding', word: '台灯', pinyin: 'dēng', emoji: '💡' },
    ],
  },
];

// 不在订单里、但真实存在的组合，用于「拼出了真字，但不是这个」的纠正反馈
const EXTRA_REAL: RadicalChar[] = [
  { char: '钉', meaningId: 'metal', soundId: 'ding', word: '钉子', pinyin: 'dīng', emoji: '📌' },
];

export const RADICAL_PAIRS: Record<string, RadicalChar> = Object.fromEntries(
  [...RADICAL_STAGES.flatMap((stage) => stage.targets), ...EXTRA_REAL].map((item) => [
    `${item.meaningId}+${item.soundId}`,
    item,
  ])
);

export const RADICAL_STAGE_NAMES = RADICAL_STAGES.map((stage) => stage.name);

export const findRadicalChar = (meaningId: string, soundId: string): RadicalChar | undefined =>
  RADICAL_PAIRS[`${meaningId}+${soundId}`];

export const blankWord = (word: string, char: string): string => word.replace(char, '□');

export const shuffleRadical = <T,>(list: T[]): T[] => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
