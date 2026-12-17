import type { Voice } from 'expo-speech';

export type SpeechLanguage = 'zh-CN' | 'en-US';

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  onDone?: () => void;
  /** 跟手数数和由网页自行安排停顿的播报。 */
  immediate?: boolean;
  /** 小岛需要在结束、取消、静音和错误时都收到一次回执。 */
  onSettled?: () => void;
}

type Engine = Pick<typeof import('expo-speech'), 'getAvailableVoicesAsync' | 'stop' | 'speak'>;
type Line = { text: string; language: SpeechLanguage; options: SpeakOptions };
const PAUSE_MS = 1200;

function preferredVoice(voices: Voice[], language: SpeechLanguage) {
  return voices.find((voice) =>
    voice.language.replace('_', '-').toLowerCase() === language.toLowerCase() &&
    (voice.quality === 'Enhanced' || /premium/i.test(voice.identifier)) &&
    !/network|online|remote/i.test(voice.identifier) &&
    !('localService' in voice && !voice.localService)
  )?.identifier;
}

export function createSpeechSession(engine: Engine) {
  let enabled = false;
  let voices: Voice[] = [];
  let retryVoices = false;
  let active: Line | undefined;
  let pending: Line | undefined;
  let stopping: Promise<void> | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let nextAt = 0;

  async function loadVoices() {
    try {
      voices = await engine.getAvailableVoicesAsync();
    } catch (error) {
      console.warn('读取语音列表失败，使用系统默认音色', error);
    }
  }

  function setEnabled(value: boolean) {
    enabled = value;
    if (enabled) {
      retryVoices = true;
      void loadVoices();
    } else {
      void stopSpeaking();
    }
  }

  function stopEngine() {
    stopping = engine.stop()
      .catch((error) => console.warn('停止语音失败', error))
      .finally(() => {
        stopping = undefined;
        playNext();
      });
  }

  function stopSpeaking() {
    clearTimeout(timer);
    nextAt = 0;
    const current = active;
    const queued = pending;
    active = undefined;
    pending = undefined;
    if (current) stopEngine();
    current?.options.onSettled?.();
    queued?.options.onSettled?.();
    return stopping ?? Promise.resolve();
  }

  function playNext() {
    if (!enabled || active || stopping || !pending) return;
    clearTimeout(timer);
    const wait = nextAt - Date.now();
    if (wait > 0) {
      timer = setTimeout(playNext, wait);
      return;
    }

    const line = pending;
    active = line;
    pending = undefined;
    const { language, text, options } = line;

    function finish(done: boolean) {
      if (active !== line) return;
      clearTimeout(timer);
      active = undefined;
      nextAt = Date.now() + PAUSE_MS;
      // 新题或作答结果已经到达时，旧题的连读回调不能把它覆盖掉。
      if (done && !pending) options.onDone?.();
      options.onSettled?.();
      playNext();
    }

    function fail(error: unknown) {
      if (active !== line) return;
      console.warn('语音播报失败', language, error);
      finish(false);
    }

    // 少数设备语音服务未就绪时不会回调，不能让后续题目永久等下去。
    timer = setTimeout(() => {
      if (active !== line) return;
      stopEngine();
      fail(new Error('等待系统语音结束超时'));
    }, Math.max(8000, text.length * 500 + 2000));

    try {
      engine.speak(text, {
        language,
        voice: preferredVoice(voices, language),
        rate: options.rate ?? (language === 'zh-CN' ? 0.82 : 0.8),
        pitch: options.pitch ?? 1,
        onStart: () => {
          // Android 引擎首次初始化期间可能返回空列表，确认能发声时再读一次。
          if (active !== line || !retryVoices) return;
          retryVoices = false;
          if (voices.length === 0) void loadVoices();
        },
        onDone: () => finish(true),
        onStopped: () => finish(false),
        onError: fail,
      });
    } catch (error) {
      fail(error);
    }
  }

  function speakText(text: string, language: SpeechLanguage = 'zh-CN', options: SpeakOptions = {}) {
    if (!enabled || !text.trim()) {
      options.onSettled?.();
      return;
    }
    if (options.immediate) void stopSpeaking();
    pending?.options.onSettled?.();
    pending = { text, language, options };
    playNext();
  }

  function speakNumber(number: number) {
    speakText(String(number), 'zh-CN', { immediate: true });
  }

  return { setEnabled, stopSpeaking, speakText, speakNumber };
}
