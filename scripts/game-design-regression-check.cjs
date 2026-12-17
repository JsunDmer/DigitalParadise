const fs = require('fs');
const path = require('path');

const rootDir = process.cwd();

function read(filePath) {
  return fs.readFileSync(path.join(rootDir, filePath), 'utf8');
}

function assertIncludes(filePath, expected, message) {
  const content = read(filePath);
  if (!content.includes(expected)) {
    throw new Error(`${message} -> ${filePath}`);
  }
}

function run() {
  const checks = [
    () =>
      assertIncludes(
        'src/stores/useMatchingGameStore.ts',
        'getPairsByLevel',
        '配对玩法需具备按关卡提升难度'
      ),
    () =>
      assertIncludes(
        'src/stores/useSequenceGameStore.ts',
        'getTotalNumbersByLevel',
        '接龙玩法需具备按关卡提升难度'
      ),
    () =>
      assertIncludes(
        'src/stores/useCountingGameStore.ts',
        'getTargetRangeByLevel',
        '数数玩法需具备按关卡提升难度'
      ),
    () =>
      assertIncludes(
        'scripts/game-design-regression-checklist.md',
        '目标闭环',
        '必须维护游戏设计回归清单'
      ),
    () =>
      assertIncludes('app/games/pattern.tsx', 'useSpeech', '找规律玩法必须接入语音辅助'),
    () =>
      assertIncludes('app/games/flash-count.tsx', 'useSpeech', '快速认数玩法必须接入语音辅助'),
    () =>
      assertIncludes('app/games/subtraction.tsx', 'useSpeech', '减法玩法必须接入语音辅助'),
    () =>
      assertIncludes('app/games/listen-find.tsx', 'useSpeech', '听音找数玩法必须接入语音辅助'),
    () =>
      assertIncludes('app/games/letter-match.tsx', 'useSpeech', '大小写配对玩法必须接入语音辅助'),
    () =>
      assertIncludes('app/games/letter-find.tsx', "'en-US'", '听音找字母必须使用英文语音播报'),
    () =>
      assertIncludes('app/games/hanzi-picture.tsx', 'useSpeech', '看图选字玩法必须接入语音辅助'),
    () =>
      assertIncludes('app/games/hanzi-picture.tsx', 'useJuice', '看图选字玩法必须接入连击手感反馈'),
    () =>
      assertIncludes('app/games/hanzi-picture.tsx', 'Mascot', '看图选字玩法必须接入角色陪伴'),
    () =>
      assertIncludes('app/games/hanzi-listen.tsx', 'useSpeech', '听音选字玩法必须接入语音辅助'),
    () =>
      assertIncludes('app/games/letter-sequence.tsx', 'useSpeech', '字母接龙玩法必须接入语音辅助'),
    () =>
      assertIncludes('app/games/letter-phonics.tsx', "'en-US'", '首字母单词必须使用英文语音播报'),
    () =>
      assertIncludes('app/games/word-spell.tsx', "'en-US'", '单词拼拼必须使用英文语音播报'),
    () =>
      assertIncludes('app/games/hanzi-difference.tsx', 'useSpeech', '火眼金睛玩法必须接入语音辅助'),
    () =>
      assertIncludes('app/games/hanzi-word.tsx', 'useSpeech', '词语拼拼玩法必须接入语音辅助'),
    () =>
      assertIncludes('app/games/hanzi-radical.tsx', 'useSpeech', '偏旁拼字玩法必须接入语音辅助'),
    () =>
      assertIncludes('app/games/hanzi-radical.tsx', 'useSpeech', '偏旁拼字玩法必须接入语音辅助'),
    () =>
      assertIncludes('app/games/hanzi-radical.tsx', 'StageSelector', '偏旁拼字必须支持选择学习阶段'),
    () =>
      assertIncludes('src/data/gameSections.ts', '/games/hanzi-radical', '首页必须提供偏旁拼字入口'),
    ...[
      'counting',
      'compare',
      'addition',
      'pattern',
      'flash-count',
      'subtraction',
      'listen-find',
      'letter-match',
      'letter-find',
      'letter-sequence',
      'letter-phonics',
      'word-spell',
      'hanzi-picture',
      'hanzi-listen',
      'hanzi-difference',
      'hanzi-word',
      'hanzi-radical',
    ].map(
      (game) => () =>
        assertIncludes(`app/games/${game}.tsx`, 'useJuice', `${game} 必须接入连击手感反馈`)
    ),
    () =>
      assertIncludes('app/matching-game.tsx', 'useJuice', '数字配对必须接入连击手感反馈'),
    () =>
      assertIncludes('src/data/hanzi.ts', 'HANZI_TIER_4', '识字字库必须按难度分级'),
    () => {
      const source = read('src/data/hanzi.ts');
      const count = (source.match(/char: '/g) || []).length;
      if (count < 300) {
        throw new Error(`识字字库需覆盖至少 300 个常用字，当前 ${count} 个 -> src/data/hanzi.ts`);
      }
    },
    () => {
      const source = read('src/data/hanzi.ts');
      const emojiCount = (source.match(/char: '[^']+', emoji: '/g) || []).length;
      if (emojiCount < 100) {
        throw new Error(`可配图具象字需覆盖至少 100 个，当前 ${emojiCount} 个 -> src/data/hanzi.ts`);
      }
    },
    () =>
      assertIncludes('app/games/hanzi-listen.tsx', 'HANZI_TIERS[stage - 1]', '听音选字必须按学习阶段取字池'),
    () =>
      assertIncludes('app/games/hanzi-picture.tsx', 'HANZI_PICTURABLE_TIERS', '看图选字必须使用可配图字池'),
    () =>
      assertIncludes('src/stores/useHanziProgressStore.ts', 'resetProgress', '识字阶梯进度必须支持家长重置'),
    () =>
      assertIncludes('app/games/hanzi-listen.tsx', 'StageSelector', '听音选字必须支持选择学习阶段'),
    () =>
      assertIncludes('app/games/hanzi-picture.tsx', 'StageSelector', '看图选字必须支持选择学习阶段'),
    () =>
      assertIncludes('app/settings.tsx', 'resetProgress', '设置页必须提供识字学习进度重置入口'),
    () =>
      assertIncludes('src/data/gameSections.ts', '/games/pattern', '首页必须提供找规律入口'),
    () =>
      assertIncludes('src/data/gameSections.ts', '/games/flash-count', '首页必须提供快速认数入口'),
    () =>
      assertIncludes('src/data/gameSections.ts', '/games/subtraction', '首页必须提供减法入口'),
    () =>
      assertIncludes('src/data/gameSections.ts', '/games/listen-find', '首页必须提供听音找数入口'),
    () =>
      assertIncludes('src/data/gameSections.ts', '/games/letter-match', '首页必须提供大小写配对入口'),
    () =>
      assertIncludes('src/data/gameSections.ts', '/games/letter-find', '首页必须提供听音找字母入口'),
    () =>
      assertIncludes('src/data/gameSections.ts', '/games/hanzi-picture', '首页必须提供看图选字入口'),
    () =>
      assertIncludes('src/data/gameSections.ts', '/games/hanzi-listen', '首页必须提供听音选字入口'),
    () =>
      assertIncludes('src/data/gameSections.ts', '/games/letter-sequence', '首页必须提供字母接龙入口'),
    () =>
      assertIncludes('src/data/gameSections.ts', '/games/letter-phonics', '首页必须提供首字母单词入口'),
    () =>
      assertIncludes('src/data/gameSections.ts', '/games/word-spell', '首页必须提供单词拼拼入口'),
    () =>
      assertIncludes('src/data/gameSections.ts', '/games/hanzi-difference', '首页必须提供火眼金睛入口'),
    () =>
      assertIncludes('src/data/gameSections.ts', '/games/hanzi-word', '首页必须提供词语拼拼入口'),
    () =>
      assertIncludes('app/index.tsx', '@/data/gameSections', '首页必须使用共享游戏目录'),
    () =>
      assertIncludes('app/island-demo.tsx', '@/data/gameSections', '小岛必须使用共享游戏目录'),
    () =>
      assertIncludes('app/index.tsx', 'GAME_SECTIONS.find', '首页必须按科目分区展示游戏'),
    () =>
      assertIncludes('app/index.tsx', 'tabBar', '首页必须提供底部科目切换栏'),
    () =>
      assertIncludes('src/data/gameSections.ts', '字母冒险', '首页必须按科目分区展示字母游戏'),
    () =>
      assertIncludes('src/data/gameSections.ts', '识字乐园', '首页必须按科目分区展示识字游戏'),
    () =>
      assertIncludes(
        'src/stores/useMathProgressStore.ts',
        'recordCorrect',
        '数学阶梯必须按阶累计答对题数'
      ),
    () =>
      assertIncludes(
        'src/stores/useMathProgressStore.ts',
        'resetProgress',
        '数学阶梯进度必须支持家长重置'
      ),
    () =>
      assertIncludes('app/games/addition.tsx', 'StageSelector', '加法必须支持选择学习阶段'),
    () =>
      assertIncludes('app/games/subtraction.tsx', 'StageSelector', '减法必须支持选择学习阶段'),
    () =>
      assertIncludes('app/games/pattern.tsx', 'StageSelector', '找规律必须支持选择学习阶段'),
    () =>
      assertIncludes('app/games/flash-count.tsx', 'StageSelector', '快速认数必须支持选择学习阶段'),
    () =>
      assertIncludes('app/games/listen-find.tsx', 'StageSelector', '听音找数必须支持选择学习阶段'),
    () =>
      assertIncludes(
        'app/settings.tsx',
        'useMathProgressStore',
        '设置页必须提供数学学习进度重置入口'
      ),
  ];

  const failures = [];
  for (const check of checks) {
    try {
      check();
    } catch (err) {
      failures.push(err.message);
    }
  }

  if (failures.length > 0) {
    console.error('Game design regression check failed:');
    failures.forEach((failure) => console.error(`- ${failure}`));
    process.exit(1);
  }

  console.log('Game design regression check passed.');
}

run();
