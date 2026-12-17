import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { recordIslandSuccess } from '@/services/islandVisit';
import * as Haptics from 'expo-haptics';
import { useSound } from './useSound';

export type JuiceMood = 'idle' | 'joy' | 'sad';

/**
 * 统一的即时反馈手感：音效 + 震动 + 星星爆开 + 角色情绪 + 连击计数。
 * 学习语音仍由各游戏自己通过 useSpeech 播报，这里只负责“手感”。
 */
export function useJuice() {
  const { playSuccess, playError } = useSound();
  const { islandVisit } = useLocalSearchParams<{ islandVisit?: string }>();
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [mood, setMood] = useState<JuiceMood>('idle');
  const comboRef = useRef(0);
  const moodTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (moodTimer.current) clearTimeout(moodTimer.current);
    },
    []
  );

  const showMood = useCallback((next: JuiceMood, duration: number) => {
    setMood(next);
    if (moodTimer.current) clearTimeout(moodTimer.current);
    moodTimer.current = setTimeout(() => setMood('idle'), duration);
  }, []);

  const celebrate = useCallback(() => {
    if (islandVisit) recordIslandSuccess(islandVisit);
    playSuccess();
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    comboRef.current += 1;
    setCombo(comboRef.current);
    setBestCombo((best) => Math.max(best, comboRef.current));
    setBurstKey((key) => key + 1);
    showMood('joy', 1400);
  }, [islandVisit, playSuccess, showMood]);

  const oops = useCallback(() => {
    playError();
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    comboRef.current = 0;
    setCombo(0);
    showMood('sad', 1200);
  }, [playError, showMood]);

  return { combo, bestCombo, burstKey, mood, celebrate, oops };
}
