const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const ts = require('typescript');

// 项目兼容 Node 20，只编译不依赖 React Native 的播报调度逻辑。
const source = readFileSync(require.resolve('../src/services/speechSession.ts'), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const service = {};
new Function('exports', outputText)(service);

function setup(t, voices = []) {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'] });
  const calls = [];
  const engine = {
    getAvailableVoicesAsync: async () => voices,
    stop: t.mock.fn(async () => {}),
    speak: (text, options) => calls.push({ text, ...options }),
  };
  const session = service.createSpeechSession(engine);
  session.setEnabled(true);
  return { ...session, engine, calls, tick: (ms) => t.mock.timers.tick(ms) };
}

test('读完后才开始留白，后到的下一题只补足剩余时间', (t) => {
  const { speakText, calls, tick } = setup(t);
  speakText('第一题');
  speakText('第二题');
  tick(3500);
  assert.equal(calls.length, 1);
  calls[0].onDone();
  tick(1199);
  assert.equal(calls.length, 1);
  tick(1);
  calls[1].onDone();
  tick(800);
  speakText('第三题');
  tick(399);
  assert.equal(calls.length, 2);
  tick(1);
  assert.deepEqual(calls.map((c) => c.text), ['第一题', '第二题', '第三题']);
});

test('连读回调也留白，有新题后不再补读旧题', (t) => {
  const { speakText, calls, tick } = setup(t);
  const ask = () => speakText('找出山字', 'zh-CN', { onDone: () => speakText('山') });
  ask();
  calls[0].onDone();
  tick(1199);
  assert.equal(calls.length, 1);
  tick(1);
  assert.equal(calls[1].text, '山');
  calls[1].onDone();
  tick(2000);
  ask();
  speakText('旧反馈');
  speakText('新题');
  calls[2].onDone();
  tick(1200);
  assert.equal(calls[3].text, '新题');
});

test('数数跟手，快速连点只保留最后一次，旧完成事件无效', async (t) => {
  const { speakText, speakNumber, stopSpeaking, calls, engine } = setup(t);
  const advance = t.mock.fn();
  speakText('数一数', 'zh-CN', { onDone: advance });
  speakNumber(1);
  speakNumber(2);
  calls[0].onDone();
  await new Promise(setImmediate);
  assert.equal(engine.stop.mock.callCount(), 1);
  assert.equal(advance.mock.callCount(), 0);
  assert.deepEqual(calls.map((c) => c.text), ['数一数', '2']);
  calls[1].onDone();
  speakNumber(3);
  assert.equal(calls[2].text, '3');
  await stopSpeaking();
});

test('退出、静音取消等待中的题目，不触发切题', (t) => {
  const { speakText, setEnabled, calls, tick } = setup(t);
  speakText('第一题');
  calls[0].onDone();
  speakText('第二题');
  setEnabled(false);
  speakText('第三题');
  tick(5000);
  assert.equal(calls.length, 1);
});

test('小岛自行控制停顿，播完、失败、中断、关闭声音均只确认一次', async (t) => {
  const { speakText, calls, setEnabled, stopSpeaking } = setup(t);
  const warn = t.mock.method(console, 'warn', () => {});
  const onSettled = t.mock.fn();
  const say = () => speakText('你好', 'zh-CN', { immediate: true, onSettled });
  say();
  calls[0].onDone();
  say();
  calls[1].onError(new Error('模拟系统语音失败'));
  calls[1].onDone();
  say();
  await stopSpeaking();
  calls[2].onStopped();
  setEnabled(false);
  say();
  assert.equal(onSettled.mock.callCount(), 4);
  assert.equal(calls.length, 3);
  assert.equal(warn.mock.callCount(), 1);
});

test('优先语言匹配的增强音色，保留自定义速度和音调', async (t) => {
  const { speakText, calls, tick } = setup(t, [
    { language: 'zh-CN', identifier: 'zh-network', quality: 'Enhanced' },
    { language: 'en-US', identifier: 'en-us-local', quality: 'Enhanced' },
    { language: 'zh_CN', identifier: 'zh-local', quality: 'Enhanced' },
  ]);
  await new Promise(setImmediate);
  speakText('你好');
  assert.deepEqual([calls[0].voice, calls[0].pitch, calls[0].rate], ['zh-local', 1, 0.82]);
  calls[0].onDone();
  tick(1200);
  speakText('Hello', 'en-US', { rate: 0.75, pitch: 1.05 });
  assert.deepEqual([calls[1].voice, calls[1].pitch, calls[1].rate], ['en-us-local', 1.05, 0.75]);
});

test('语音引擎冷启动时回退系统音色，首次出声后重新查找增强语音', async (t) => {
  const { speakText, calls, engine, tick } = setup(t);
  await new Promise(setImmediate);
  engine.getAvailableVoicesAsync = async () => [
    { language: 'zh-CN', identifier: 'zh-local', quality: 'Enhanced' },
  ];
  speakText('第一次');
  assert.equal(calls[0].voice, undefined);
  calls[0].onStart();
  await new Promise(setImmediate);
  calls[0].onDone();
  tick(1200);
  speakText('第二次');
  assert.equal(calls[1].voice, 'zh-local');
});

test('语音服务缺少结束事件时可恢复，不误触发旧题完成回调', async (t) => {
  const { speakText, calls, engine, tick } = setup(t);
  const warn = t.mock.method(console, 'warn', () => {});
  const onDone = t.mock.fn();
  speakText('第一题', 'zh-CN', { onDone });
  speakText('第二题');
  tick(8000);
  await new Promise(setImmediate);
  assert.equal(engine.stop.mock.callCount(), 1);
  assert.equal(warn.mock.callCount(), 1);
  tick(1200);
  calls[0].onDone();
  assert.equal(calls[1].text, '第二题');
  assert.equal(onDone.mock.callCount(), 0);
});
