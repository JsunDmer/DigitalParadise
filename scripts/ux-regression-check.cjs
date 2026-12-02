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
        'app/index.tsx',
        'GameCard',
        '首页必须提供游戏入口卡片'
      ),
    () =>
      assertIncludes(
        'app/index.tsx',
        'SafeAreaView',
        '首页必须接入安全区'
      ),
    () =>
      assertIncludes(
        'app/_layout.tsx',
        '重试',
        '启动失败场景必须提供重试'
      ),
    () =>
      assertIncludes(
        'app/matching-game.tsx',
        'useWindowDimensions',
        '配对游戏必须使用动态尺寸适配'
      ),
    () =>
      assertIncludes(
        'app/matching-game.tsx',
        'SafeAreaView',
        '配对游戏必须接入安全区'
      ),
    () =>
      assertIncludes(
        'app/settings.tsx',
        'SettingSwitch',
        '设置页必须使用统一开关组件'
      ),
    () =>
      assertIncludes(
        'src/services/audioService.ts',
        'subscribe',
        '音频必须单例管理并响应设置变化'
      ),
    () =>
      assertIncludes(
        'src/components/layout/BackButton.tsx',
        'accessibilityLabel',
        '返回按钮必须带无障碍标签'
      ),
    () =>
      assertIncludes(
        'src/components/game/CompletionModal.tsx',
        'accessibilityRole',
        '完成弹窗按钮必须带无障碍属性'
      ),
    () =>
      assertIncludes(
        'src/utils/performance.ts',
        'markPerfStart',
        '必须存在性能埋点工具'
      ),
    () =>
      assertIncludes(
        'scripts/ux-priority-board.json',
        '"p0"',
        '必须维护P0/P1/P2优先级看板'
      ),
    () =>
      assertIncludes(
        'scripts/ui-compat-regression-checklist.md',
        '手机竖屏',
        '必须维护跨设备回归检查清单'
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
    console.error('UX regression check failed:');
    failures.forEach((failure) => console.error(`- ${failure}`));
    process.exit(1);
  }

  console.log('UX regression check passed.');
}

run();
