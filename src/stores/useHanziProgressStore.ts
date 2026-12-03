import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HANZI_TIERS } from '@/data/hanzi';

export const UNLOCK_CORRECT_TARGET = 15;

interface HanziProgressState {
  activeStage: number;
  unlockedStage: number;
  stageCorrects: number[];
  setActiveStage: (stage: number) => void;
  recordCorrect: (stage: number) => number | null;
  resetProgress: () => void;
}

const initialState = {
  activeStage: 1,
  unlockedStage: 1,
  stageCorrects: HANZI_TIERS.map(() => 0),
};

export const useHanziProgressStore = create<HanziProgressState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setActiveStage: (stage) => {
        if (stage < 1 || stage > get().unlockedStage) return;
        set({ activeStage: stage });
      },

      recordCorrect: (stage) => {
        const { unlockedStage, stageCorrects } = get();
        const index = stage - 1;
        if (index < 0 || index >= stageCorrects.length) return null;

        const nextCorrects = stageCorrects.map((value, i) => (i === index ? value + 1 : value));
        let nextUnlocked = unlockedStage;
        if (
          stage === unlockedStage &&
          stage < HANZI_TIERS.length &&
          nextCorrects[index] >= UNLOCK_CORRECT_TARGET
        ) {
          nextUnlocked = stage + 1;
        }
        set({ stageCorrects: nextCorrects, unlockedStage: nextUnlocked });
        return nextUnlocked !== unlockedStage ? nextUnlocked : null;
      },

      resetProgress: () => set({ ...initialState }),
    }),
    {
      name: 'digital-paradise-hanzi-progress',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        activeStage: state.activeStage,
        unlockedStage: state.unlockedStage,
        stageCorrects: state.stageCorrects,
      }),
    }
  )
);
