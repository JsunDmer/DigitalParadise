import { useCallback } from 'react';
import * as Speech from 'expo-speech';
import { useSettingsStore } from '../stores/useSettingsStore';

export type SpeechLanguage = 'zh-CN' | 'en-US';

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  onDone?: () => void;
}

export function useSpeech() {
  const soundEnabled = useSettingsStore((state) => state.soundEnabled);

  const speakNumber = useCallback(
    async (number: number): Promise<void> => {
      if (!soundEnabled) return;

      try {
        // 停止当前播放的语音
        await Speech.stop();

        // 播报数字
        await Speech.speak(number.toString(), {
          language: 'zh-CN',
          pitch: 1.2,
          rate: 0.8,
        });
      } catch (error) {
        console.error('Failed to speak number:', error);
      }
    },
    [soundEnabled]
  );

  const speakText = useCallback(
    async (
      text: string,
      language: SpeechLanguage = 'zh-CN',
      options: SpeakOptions = {}
    ): Promise<void> => {
      if (!soundEnabled) return;

      try {
        await Speech.stop();
        await Speech.speak(text, {
          language,
          pitch: options.pitch ?? (language === 'en-US' ? 1.0 : 1.1),
          rate: options.rate ?? (language === 'en-US' ? 0.85 : 0.9),
          onDone: options.onDone,
        });
      } catch (error) {
        console.error('Failed to speak text:', error);
        options.onDone?.();
      }
    },
    [soundEnabled]
  );

  const stopSpeaking = useCallback(async (): Promise<void> => {
    try {
      await Speech.stop();
    } catch (error) {
      console.error('Failed to stop speaking:', error);
    }
  }, []);

  return {
    speakNumber,
    speakText,
    stopSpeaking,
    soundEnabled,
  };
}
