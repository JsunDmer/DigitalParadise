import { colors } from '@/theme';

export const GAME_SECTIONS = [
  {
    id: 'math',
    emoji: '🔢',
    label: '数学乐园',
    color: colors.game.count,
    games: [
      {
        id: 'counting',
        icon: require('../../assets/game-icons/counting.png'),
        title: '数数乐园',
        color: colors.game.count,
        route: '/games/counting',
      },
      {
        id: 'matching',
        icon: require('../../assets/game-icons/matching.png'),
        title: '数字配对',
        color: colors.game.match,
        route: '/matching-game',
      },
      {
        id: 'compare',
        icon: require('../../assets/game-icons/compare.png'),
        title: '比大小',
        color: colors.game.compare,
        route: '/games/compare',
      },
      {
        id: 'addition',
        icon: require('../../assets/game-icons/addition.png'),
        title: '趣味加法',
        color: colors.game.addition,
        route: '/games/addition',
      },
      {
        id: 'pattern',
        icon: require('../../assets/game-icons/pattern.png'),
        title: '找规律',
        color: colors.game.pattern,
        route: '/games/pattern',
      },
      {
        id: 'flash',
        icon: require('../../assets/game-icons/flash-count.png'),
        title: '快速认数',
        color: colors.game.flash,
        route: '/games/flash-count',
      },
      {
        id: 'subtraction',
        icon: require('../../assets/game-icons/subtraction.png'),
        title: '趣味减法',
        color: colors.game.subtraction,
        route: '/games/subtraction',
      },
      {
        id: 'listen',
        icon: require('../../assets/game-icons/listen-find.png'),
        title: '听音找数',
        color: colors.game.listen,
        route: '/games/listen-find',
      },
    ],
  },
  {
    id: 'letters',
    emoji: '🔤',
    label: '字母冒险',
    color: colors.game.letterFind,
    games: [
      {
        id: 'letter-match',
        icon: require('../../assets/game-icons/letter-match.png'),
        title: '大小写配对',
        color: colors.game.letterMatch,
        route: '/games/letter-match',
      },
      {
        id: 'letter-find',
        icon: require('../../assets/game-icons/letter-find.png'),
        title: '听音找字母',
        color: colors.game.letterFind,
        route: '/games/letter-find',
      },
      {
        id: 'letter-sequence',
        icon: require('../../assets/game-icons/letter-sequence.png'),
        title: '字母接龙',
        color: colors.game.letterSequence,
        route: '/games/letter-sequence',
      },
      {
        id: 'letter-phonics',
        icon: require('../../assets/game-icons/letter-phonics.png'),
        title: '首字母单词',
        color: colors.game.letterPhonics,
        route: '/games/letter-phonics',
      },
      {
        id: 'word-spell',
        icon: require('../../assets/game-icons/word-spell.png'),
        title: '单词拼拼',
        color: colors.game.wordSpell,
        route: '/games/word-spell',
      },
    ],
  },
  {
    id: 'hanzi',
    emoji: '📖',
    label: '识字乐园',
    color: colors.game.hanziPicture,
    games: [
      {
        id: 'hanzi-picture',
        icon: require('../../assets/game-icons/hanzi-picture.png'),
        title: '看图选字',
        color: colors.game.hanziPicture,
        route: '/games/hanzi-picture',
      },
      {
        id: 'hanzi-listen',
        icon: require('../../assets/game-icons/hanzi-listen.png'),
        title: '听音选字',
        color: colors.game.hanziListen,
        route: '/games/hanzi-listen',
      },
      {
        id: 'hanzi-difference',
        icon: require('../../assets/game-icons/hanzi-difference.png'),
        title: '火眼金睛',
        color: colors.game.hanziDifference,
        route: '/games/hanzi-difference',
      },
      {
        id: 'hanzi-word',
        icon: require('../../assets/game-icons/hanzi-word.png'),
        title: '词语拼拼',
        color: colors.game.hanziWord,
        route: '/games/hanzi-word',
      },
      {
        id: 'hanzi-radical',
        icon: require('../../assets/game-icons/hanzi-radical.png'),
        title: '偏旁拼字',
        color: colors.game.hanziRadical,
        route: '/games/hanzi-radical',
      },
    ],
  },
];

export type GameSection = (typeof GAME_SECTIONS)[number];
export type IslandGame = GameSection['games'][number];
