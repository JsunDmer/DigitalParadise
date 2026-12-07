import { useCallback } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const MATH_STAGE_COUNT = 4;
export const MATH_UNLOCK_CORRECT_TARGET = 10;

export const MATH_STAGED_GAME_IDS = [
  'addition',
  'subtraction',
  'pattern',
  'flash',
  'listen',
] as const;

export type MathStagedGameId = (typeof MATH_STAGED_GAME_IDS)[number];

export interface MathStageProgress {
  activeStage: number;
  unlockedStage: number;
  stageCorrects: number[];
}

interface MathProgressState {
  progress: Record<string, MathStageProgress>;
  setActiveStage: (gameId: string, stage: number) => void;
  recordCorrect: (gameId: string, stage: number) => number | null;
  resetProgress: (gameId?: string) => void;
}

const createInitialProgress = (): MathStageProgress => ({
  activeStage: 1,
  unlockedStage: 1,
  stageCorrects: Array.from({ length: MATH_STAGE_COUNT }, () => 0),
});

export const useMathProgressStore = create<MathProgressState>()(
  persist(
    (set, get) => ({
      progress: {},

      setActiveStage: (gameId, stage) => {
        const entry = get().progress[gameId] ?? createInitialProgress();
        if (stage < 1 || stage > MATH_STAGE_COUNT || stage > entry.unlockedStage) return;
        set((state) => ({
          progress: { ...state.progress, [gameId]: { ...entry, activeStage: stage } },
        }));
      },

      recordCorrect: (gameId, stage) => {
        const entry = get().progress[gameId] ?? createInitialProgress();
        const index = stage - 1;
        if (index < 0 || index >= MATH_STAGE_COUNT) return null;

        const stageCorrects = entry.stageCorrects.map((value, i) =>
          i === index ? value + 1 : value
        );
        let unlockedStage = entry.unlockedStage;
        if (
          stage === entry.unlockedStage &&
          stage < MATH_STAGE_COUNT &&
          stageCorrects[index] >= MATH_UNLOCK_CORRECT_TARGET
        ) {
          unlockedStage = stage + 1;
        }
        set((state) => ({
          progress: {
            ...state.progress,
            [gameId]: { ...entry, stageCorrects, unlockedStage },
          },
        }));
        return unlockedStage !== entry.unlockedStage ? unlockedStage : null;
      },

      resetProgress: (gameId) => {
        if (!gameId) {
          set({ progress: {} });
          return;
        }
        set((state) => {
          const next = { ...state.progress };
          delete next[gameId];
          return { progress: next };
        });
      },
    }),
    {
      name: 'digital-paradise-math-progress',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ progress: state.progress }),
    }
  )
);

export function useMathStageProgress(gameId: MathStagedGameId) {
  const entry = useMathProgressStore((state) => state.progress[gameId]);
  const setActiveStage = useMathProgressStore((state) => state.setActiveStage);
  const recordCorrect = useMathProgressStore((state) => state.recordCorrect);
  const setStage = useCallback(
    (stage: number) => setActiveStage(gameId, stage),
    [gameId, setActiveStage]
  );
  const recordStageCorrect = useCallback(
    (stage: number) => recordCorrect(gameId, stage),
    [gameId, recordCorrect]
  );
  return {
    activeStage: entry?.activeStage ?? 1,
    unlockedStage: entry?.unlockedStage ?? 1,
    stageCorrects: entry?.stageCorrects ?? null,
    setActiveStage: setStage,
    recordCorrect: recordStageCorrect,
  };
}
