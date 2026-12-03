export interface HanziItem {
  char: string;
  emoji?: string;
}

// 300 常用字按笔画与认知难度分 4 级，级别内保持由易到难
export const HANZI_TIER_1: HanziItem[] = [
  { char: '一' }, { char: '二' }, { char: '三' }, { char: '四' }, { char: '五' },
  { char: '六' }, { char: '七' }, { char: '八' }, { char: '九' }, { char: '十' },
  { char: '人' }, { char: '口', emoji: '👄' }, { char: '手', emoji: '✋' }, { char: '足', emoji: '🦶' },
  { char: '大' }, { char: '小' }, { char: '上' }, { char: '下' }, { char: '中' }, { char: '王', emoji: '👑' },
  { char: '山', emoji: '⛰️' }, { char: '水', emoji: '💧' }, { char: '火', emoji: '🔥' }, { char: '土' },
  { char: '石', emoji: '🪨' }, { char: '田' }, { char: '木', emoji: '🪵' }, { char: '竹', emoji: '🎋' },
  { char: '米' }, { char: '禾' },
  { char: '日', emoji: '☀️' }, { char: '月', emoji: '🌙' }, { char: '天' }, { char: '地', emoji: '🌍' },
  { char: '白' }, { char: '心', emoji: '❤️' }, { char: '目', emoji: '👀' }, { char: '耳', emoji: '👂' },
  { char: '牛', emoji: '🐮' }, { char: '羊', emoji: '🐑' },
  { char: '马', emoji: '🐴' }, { char: '鸟', emoji: '🐦' }, { char: '鱼', emoji: '🐟' }, { char: '虫', emoji: '🐛' },
  { char: '车', emoji: '🚗' }, { char: '门', emoji: '🚪' }, { char: '书', emoji: '📖' }, { char: '云', emoji: '☁️' },
  { char: '雨', emoji: '🌧️' }, { char: '力', emoji: '💪' },
];

export const HANZI_TIER_2: HanziItem[] = [
  { char: '东' }, { char: '南' }, { char: '西' }, { char: '北' }, { char: '前' },
  { char: '后' }, { char: '里' }, { char: '外' }, { char: '左' }, { char: '右' },
  { char: '百' }, { char: '千' }, { char: '万' }, { char: '半' },
  { char: '爸', emoji: '👨' }, { char: '妈', emoji: '👩' }, { char: '哥' }, { char: '弟' }, { char: '姐' },
  { char: '妹' }, { char: '男' }, { char: '女' }, { char: '我' }, { char: '你' }, { char: '他' }, { char: '好' },
  { char: '猫', emoji: '🐱' }, { char: '狗', emoji: '🐶' }, { char: '猪', emoji: '🐷' }, { char: '鸡', emoji: '🐔' },
  { char: '鸭', emoji: '🦆' }, { char: '兔', emoji: '🐰' }, { char: '象', emoji: '🐘' }, { char: '蛇', emoji: '🐍' },
  { char: '花', emoji: '🌸' }, { char: '草', emoji: '🌿' }, { char: '树', emoji: '🌳' }, { char: '叶', emoji: '🍃' },
  { char: '果', emoji: '🍎' }, { char: '瓜', emoji: '🍉' }, { char: '豆' }, { char: '星', emoji: '⭐' },
  { char: '风', emoji: '🌬️' }, { char: '雪', emoji: '❄️' }, { char: '电', emoji: '⚡' }, { char: '光', emoji: '🔆' },
  { char: '头', emoji: '👤' }, { char: '牙', emoji: '🦷' }, { char: '舌', emoji: '👅' }, { char: '眼', emoji: '👁️' },
  { char: '鼻', emoji: '👃' }, { char: '脸', emoji: '😊' },
  { char: '开' }, { char: '关' }, { char: '出' }, { char: '入' }, { char: '来' }, { char: '去' },
  { char: '走', emoji: '🚶' }, { char: '飞' }, { char: '坐' }, { char: '立' }, { char: '吃' }, { char: '喝', emoji: '🥤' }, { char: '玩' },
  { char: '早', emoji: '🌅' }, { char: '晚' }, { char: '午' }, { char: '今' }, { char: '明' }, { char: '年' },
  { char: '生' }, { char: '长' },
  { char: '红', emoji: '🔴' }, { char: '黄', emoji: '🟡' }, { char: '蓝', emoji: '🔵' }, { char: '绿', emoji: '🟢' },
  { char: '黑', emoji: '⚫' },
  { char: '见' }, { char: '听' },
];

export const HANZI_TIER_3: HanziItem[] = [
  { char: '春' }, { char: '夏' }, { char: '秋' }, { char: '冬' },
  { char: '家', emoji: '🏠' }, { char: '爷', emoji: '👴' }, { char: '奶', emoji: '👵' }, { char: '叔' },
  { char: '姨' }, { char: '宝' }, { char: '老' },
  { char: '说' }, { char: '话' }, { char: '读' }, { char: '写' }, { char: '字' }, { char: '学' }, { char: '问' }, { char: '答' },
  { char: '路' }, { char: '桥' }, { char: '站' }, { char: '街' }, { char: '园' },
  { char: '饭', emoji: '🍚' }, { char: '面', emoji: '🍜' }, { char: '肉', emoji: '🍖' }, { char: '蛋', emoji: '🥚' },
  { char: '汤', emoji: '🍲' }, { char: '茶', emoji: '🍵' }, { char: '糖', emoji: '🍬' }, { char: '盐' },
  { char: '衣', emoji: '👕' }, { char: '服' }, { char: '鞋', emoji: '👟' }, { char: '帽', emoji: '🧢' },
  { char: '裙', emoji: '👗' }, { char: '袜', emoji: '🧦' },
  { char: '笔', emoji: '✏️' }, { char: '纸', emoji: '📄' }, { char: '尺', emoji: '📏' }, { char: '包', emoji: '🎒' },
  { char: '画', emoji: '🎨' },
  { char: '看' }, { char: '拿' }, { char: '放' }, { char: '找' }, { char: '想' }, { char: '帮' }, { char: '送' },
  { char: '追' }, { char: '骑' }, { char: '爬' },
  { char: '河' }, { char: '海', emoji: '🌊' }, { char: '江' }, { char: '湖' }, { char: '林', emoji: '🌲' }, { char: '森' },
  { char: '高' }, { char: '矮' }, { char: '胖' }, { char: '瘦' }, { char: '快' }, { char: '慢' }, { char: '新' }, { char: '旧' },
  { char: '房' }, { char: '屋' }, { char: '床', emoji: '🛏️' }, { char: '桌' }, { char: '椅', emoji: '🪑' },
  { char: '窗', emoji: '🪟' }, { char: '灯', emoji: '💡' }, { char: '钟', emoji: '⏰' }, { char: '伞', emoji: '☂️' },
  { char: '笑', emoji: '😄' }, { char: '哭', emoji: '😢' }, { char: '怕', emoji: '😨' }, { char: '爱', emoji: '💖' },
  { char: '乐' }, { char: '美' },
  { char: '身' }, { char: '体' },
  { char: '安' }, { char: '全' }, { char: '平' }, { char: '静' },
  { char: '紫' },
  { char: '菜', emoji: '🥬' },
];

export const HANZI_TIER_4: HanziItem[] = [
  { char: '校', emoji: '🏫' }, { char: '班' }, { char: '课' }, { char: '本' }, { char: '题' },
  { char: '数' }, { char: '算' }, { char: '词' }, { char: '语' },
  { char: '医' }, { char: '院' }, { char: '警' }, { char: '察' },
  { char: '跳' }, { char: '舞' }, { char: '唱' }, { char: '歌' }, { char: '睡' }, { char: '觉' },
  { char: '洗' }, { char: '刷' }, { char: '穿' }, { char: '脱' },
  { char: '阳' }, { char: '冰', emoji: '🧊' }, { char: '空' }, { char: '球', emoji: '⚽' },
  { char: '雷', emoji: '⛈️' }, { char: '虹', emoji: '🌈' },
  { char: '昨' }, { char: '周' }, { char: '岁' }, { char: '时' }, { char: '分' }, { char: '秒' },
  { char: '气' }, { char: '声' },
  { char: '谢' }, { char: '请' },
  { char: '视' }, { char: '脑', emoji: '🧠' }, { char: '柜' }, { char: '镜', emoji: '🪞' },
  { char: '蜜', emoji: '🍯' },
  { char: '苗', emoji: '🌱' }, { char: '芽' }, { char: '根' },
  { char: '城' }, { char: '市' }, { char: '村' }, { char: '店', emoji: '🏪' }, { char: '馆' },
  { char: '机', emoji: '✈️' }, { char: '船', emoji: '⛵' }, { char: '轮' },
  { char: '暖' }, { char: '冷', emoji: '🥶' }, { char: '凉' }, { char: '热', emoji: '🥵' }, { char: '香' }, { char: '臭' },
  { char: '加' }, { char: '减' }, { char: '等' }, { char: '于' },
  { char: '用' }, { char: '事' },
  { char: '队' },
  { char: '世' }, { char: '界' },
  { char: '别' }, { char: '音', emoji: '🎵' }, { char: '赛', emoji: '🏁' }, { char: '彩' }, { char: '喜' },
  { char: '亮', emoji: '✨' }, { char: '疼', emoji: '🤕' }, { char: '甜', emoji: '🍭' },
  { char: '作' }, { char: '业' },
];

export const HANZI_TIERS: HanziItem[][] = [HANZI_TIER_1, HANZI_TIER_2, HANZI_TIER_3, HANZI_TIER_4];

export const HANZI_ALL: HanziItem[] = HANZI_TIERS.flat();

// 学习阶段名，与 4 级字库一一对应
export const HANZI_STAGE_NAMES = ['基础', '生活', '扩展', '进阶'];

// 各阶段可配图的具象字，用于看图选字
export const HANZI_PICTURABLE_TIERS: HanziItem[][] = HANZI_TIERS.map((tier) =>
  tier.filter((item) => item.emoji)
);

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
  ['木', '本'],
  ['大', '犬'],
  ['王', '玉'],
  ['云', '去'],
  ['牛', '午'],
  ['手', '毛'],
  ['田', '由'],
  ['贝', '见'],
];

// 差异细微的字对，用于高关卡
export const HARD_PAIRS: [string, string][] = [
  ['未', '末'],
  ['己', '已'],
  ['干', '千'],
  ['天', '夫'],
  ['土', '士'],
  ['人', '入'],
  ['乌', '鸟'],
  ['刀', '力'],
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
  { word: '蜜蜂', emoji: '🐝' },
  { word: '玉米', emoji: '🌽' },
  { word: '面包', emoji: '🍞' },
  { word: '蛋糕', emoji: '🍰' },
  { word: '果汁', emoji: '🧃' },
  { word: '糖果', emoji: '🍬' },
  { word: '风筝', emoji: '🪁' },
  { word: '气球', emoji: '🎈' },
  { word: '玩具', emoji: '🧸' },
  { word: '轮船', emoji: '⛴️' },
  { word: '电脑', emoji: '💻' },
  { word: '电视', emoji: '📺' },
  { word: '手机', emoji: '📱' },
  { word: '雪山', emoji: '🏔️' },
  { word: '彩虹', emoji: '🌈' },
  { word: '森林', emoji: '🌲' },
  { word: '花园', emoji: '🌷' },
  { word: '学校', emoji: '🏫' },
  { word: '老师', emoji: '👩‍🏫' },
  { word: '白菜', emoji: '🥬' },
];

export const shuffleHanzi = <T,>(list: T[]): T[] => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
