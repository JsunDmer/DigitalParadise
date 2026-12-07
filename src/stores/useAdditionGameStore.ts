import { create } from 'zustand';

export const ADDITION_STAGE_NAMES = ['5以内', '10以内', '15以内', '20以内'];

export interface AdditionGameState {
  stage: number;
  num1: number;
  num2: number;
  correctAnswer: number;
  options: number[];
  selectedAnswer: number | null;
  isCorrect: boolean | null;
  isCompleted: boolean;
  itemIcon1: string;
}

interface AdditionGameActions {
  initGame: (stage: number) => void;
  selectAnswer: (answer: number) => void;
  clearSelection: () => void;
}

interface AdditionGameStore extends AdditionGameState, AdditionGameActions {}

const GAME_ITEMS = ['🍎', '🍊', '🍋', '🍇', '🍓', '🌟', '🎈', '🎁', '🧸', '🌈', '🌸', '🍪'];

const getMaxSumByStage = (stage: number): number => {
  if (stage <= 1) return 5;
  if (stage <= 2) return 10;
  if (stage <= 3) return 15;
  return 20;
};

const generateProblem = (stage: number): { num1: number; num2: number } => {
  const maxSum = getMaxSumByStage(stage);
  const num1 = Math.floor(Math.random() * (maxSum - 1)) + 1;
  const num2 = Math.floor(Math.random() * (maxSum - num1)) + 1;
  return { num1, num2 };
};

const generateOptions = (correctAnswer: number, maxSum: number): number[] => {
  const options = new Set<number>();
  options.add(correctAnswer);

  const maxOption = maxSum + 5;
  while (options.size < 6) {
    const offset = Math.floor(Math.random() * 5) + 1;
    const direction = Math.random() > 0.5 ? 1 : -1;
    const option = correctAnswer + offset * direction;
    if (option > 0 && option <= maxOption && option !== correctAnswer) {
      options.add(option);
    }
  }

  return Array.from(options).sort(() => Math.random() - 0.5);
};

const getRandomIcon = (): string => {
  return GAME_ITEMS[Math.floor(Math.random() * GAME_ITEMS.length)];
};

const initialState: AdditionGameState = {
  stage: 1,
  num1: 3,
  num2: 2,
  correctAnswer: 5,
  options: [3, 5, 7, 2, 6, 4],
  selectedAnswer: null,
  isCorrect: null,
  isCompleted: false,
  itemIcon1: '🍎',
};

export const useAdditionGameStore = create<AdditionGameStore>((set, get) => ({
  ...initialState,

  initGame: (stage) => {
    const { num1, num2 } = generateProblem(stage);
    const correctAnswer = num1 + num2;
    set({
      stage,
      num1,
      num2,
      correctAnswer,
      options: generateOptions(correctAnswer, getMaxSumByStage(stage)),
      selectedAnswer: null,
      isCorrect: null,
      isCompleted: false,
      itemIcon1: getRandomIcon(),
    });
  },

  selectAnswer: (answer) => {
    const state = get();

    if (state.isCompleted && state.isCorrect) return;

    const isCorrect = answer === state.correctAnswer;

    set({
      selectedAnswer: answer,
      isCorrect,
      isCompleted: isCorrect,
    });
  },

  clearSelection: () => set({ selectedAnswer: null, isCorrect: null }),
}));
