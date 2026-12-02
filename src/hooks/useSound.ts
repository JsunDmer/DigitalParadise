import { useCallback, useEffect } from 'react';
import { audioManager } from '../services/audioService';
import type { SoundType } from '../services/audioService';
import { useSettingsStore } from '../stores/useSettingsStore';

export type { SoundType };

export function useSound() {
  const soundEnabled = useSettingsStore((state) => state.soundEnabled);

  useEffect(() => {
    void audioManager.init();
  }, []);

  const playSound = useCallback(
    async (type: SoundType, volume?: number): Promise<void> => {
      if (!soundEnabled) return;
      await audioManager.play(type, volume);
    },
    [soundEnabled]
  );

  const playClick = useCallback(
    (volume?: number) => playSound('click', volume),
    [playSound]
  );

  const playSuccess = useCallback(
    (volume?: number) => playSound('success', volume),
    [playSound]
  );

  const playError = useCallback(
    (volume?: number) => playSound('error', volume),
    [playSound]
  );

  const stopAllSounds = useCallback(() => audioManager.stopAll(), []);
  const playBackgroundMusic = useCallback(() => audioManager.playMusic(), []);
  const pauseBackgroundMusic = useCallback(() => audioManager.pauseMusic(), []);
  const stopBackgroundMusic = useCallback(() => audioManager.stopMusic(), []);

  return {
    playSound,
    playClick,
    playSuccess,
    playError,
    stopAllSounds,
    soundEnabled,
    playBackgroundMusic,
    pauseBackgroundMusic,
    stopBackgroundMusic,
  };
}
