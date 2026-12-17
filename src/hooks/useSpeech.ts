import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import * as Speech from 'expo-speech';
import { createSpeechSession } from '../services/speechSession';
import { useSettingsStore } from '../stores/useSettingsStore';

export type { SpeakOptions, SpeechLanguage } from '../services/speechSession';

export function useSpeech() {
  const soundEnabled = useSettingsStore((state) => state.soundEnabled);
  const [session] = useState(() => createSpeechSession(Speech));

  // 返回小岛或进入其他游戏时，旧页面仍可能挂载，不能让它的延迟提示串过来。
  useFocusEffect(useCallback(() => {
    session.setEnabled(soundEnabled);
    return () => session.setEnabled(false);
  }, [session, soundEnabled]));

  const { speakNumber, speakText, stopSpeaking } = session;
  return { speakNumber, speakText, stopSpeaking, soundEnabled };
}
