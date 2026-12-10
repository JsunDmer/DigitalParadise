import { useEffect, useRef, useState } from 'react';
import { Alert, View, Text, StyleSheet, ScrollView, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, fontSizes, fontWeights, borderRadius, elementSpacing, spacing } from '@/theme';
import Header from '@/components/layout/Header';
import OptionCard from '@/components/game/OptionCard';
import StageSelector from '@/components/game/StageSelector';
import Mascot, { MASCOT_IMAGES } from '@/components/game/Mascot';
import JuiceBurst from '@/components/animations/JuiceBurst';
import {
  MATH_STAGE_COUNT,
  MATH_UNLOCK_CORRECT_TARGET,
  useMathStageProgress,
} from '@/stores';
import { useJuice, useSound, useSpeech } from '@/hooks';

const OPTION_GAP = elementSpacing.normal;
const GAME_ITEMS = ['🍎', '🍊', '🍋', '🍇', '🍓', '🍪', '🎈', '🧸'];

export const SUBTRACTION_STAGE_NAMES = ['5以内', '8以内', '10以内', '20以内'];

const getRangeByStage = (stage: number): { maxNum: number; maxTake: number } => {
  if (stage <= 1) return { maxNum: 5, maxTake: 2 };
  if (stage <= 2) return { maxNum: 8, maxTake: 3 };
  if (stage <= 3) return { maxNum: 10, maxTake: 5 };
  return { maxNum: 20, maxTake: 10 };
};

const generateProblem = (stage: number): { num1: number; num2: number } => {
  const { maxNum, maxTake } = getRangeByStage(stage);
  const num1 = Math.floor(Math.random() * (maxNum - 1)) + 2;
  const num2 = Math.floor(Math.random() * Math.min(num1, maxTake)) + 1;
  return { num1, num2 };
};

const shuffle = <T,>(list: T[]): T[] => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const generateOptions = (correct: number, maxNum: number): number[] => {
  const maxOption = Math.max(12, maxNum);
  const pool = Array.from({ length: maxOption + 1 }, (_, index) => index).filter(
    (number) => number !== correct
  );
  return shuffle([correct, ...shuffle(pool).slice(0, 5)]);
};

const pickIcon = (): string => GAME_ITEMS[Math.floor(Math.random() * GAME_ITEMS.length)];

interface SubtractionQuestion {
  stage: number;
  num1: number;
  num2: number;
  options: number[];
  itemIcon: string;
}

const createQuestion = (stage: number): SubtractionQuestion => {
  const { num1, num2 } = generateProblem(stage);
  return {
    stage,
    num1,
    num2,
    options: generateOptions(num1 - num2, getRangeByStage(stage).maxNum),
    itemIcon: pickIcon(),
  };
};

export default function SubtractionGame() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { playClick } = useSound();
  const { speakText } = useSpeech();
  const { combo, burstKey, mood, celebrate, oops } = useJuice();
  const { activeStage, unlockedStage, stageCorrects, setActiveStage, recordCorrect } =
    useMathStageProgress('subtraction');

  const [progress, setProgress] = useState(0);
  const [question, setQuestion] = useState<SubtractionQuestion>(() => createQuestion(activeStage));
  const [selected, setSelected] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const { num1, num2, options, itemIcon } = question;
  const correctAnswer = num1 - num2;
  const isCompleted = isCorrect === true;
  const nextTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrongTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleStageSelect = (stage: number) => {
    if (stage === activeStage) return;
    playClick();
    setActiveStage(stage);
  };

  useEffect(() => {
    if (question.stage !== activeStage) {
      if (nextTimer.current) {
        clearTimeout(nextTimer.current);
        nextTimer.current = null;
      }
      if (wrongTimer.current) {
        clearTimeout(wrongTimer.current);
        wrongTimer.current = null;
      }
      setSelected(null);
      setIsCorrect(null);
      setQuestion(createQuestion(activeStage));
    }
    // 依赖只需 activeStage：持久化恢复或切换阶段时重建题目
  }, [activeStage]);

  useEffect(
    () => () => {
      if (nextTimer.current) clearTimeout(nextTimer.current);
      if (wrongTimer.current) clearTimeout(wrongTimer.current);
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      speakText(`${num1} 减 ${num2} 等于几？`);
    }, 800);
    return () => clearTimeout(timer);
  }, [num1, num2, speakText]);

  useEffect(() => {
    if (!isCompleted) return;
    speakText(`太棒了！${num1}减${num2}等于${correctAnswer}！`);
    nextTimer.current = setTimeout(() => {
      setProgress((count) => count + 1);
      setSelected(null);
      setIsCorrect(null);
      setQuestion(createQuestion(activeStage));
      const unlocked = recordCorrect(activeStage);
      if (unlocked) {
        Alert.alert(
          '🎉 太棒了！',
          `第 ${activeStage} 阶通关！已解锁第 ${unlocked} 阶「${SUBTRACTION_STAGE_NAMES[unlocked - 1]}」`,
          [
            { text: '继续这一阶', style: 'cancel' },
            { text: '去下一阶', onPress: () => handleStageSelect(unlocked) },
          ]
        );
      }
    }, 1800);
    return () => {
      if (nextTimer.current) clearTimeout(nextTimer.current);
    };
  }, [isCompleted, num1, num2, correctAnswer, activeStage, recordCorrect, speakText]);

  useEffect(() => {
    if (isCorrect !== false) return;
    wrongTimer.current = setTimeout(() => {
      setSelected(null);
      setIsCorrect(null);
    }, 700);
    return () => {
      if (wrongTimer.current) clearTimeout(wrongTimer.current);
    };
  }, [isCorrect]);

  const handleSelect = (number: number) => {
    if (isCompleted || selected !== null) return;
    playClick();
    setSelected(number);
    const correct = number === correctAnswer;
    setIsCorrect(correct);
    if (correct) {
      celebrate();
    } else {
      oops();
    }
  };

  const renderItems = () => {
    const items = [];
    for (let i = 0; i < num1; i++) {
      const isTaken = i >= num1 - num2;
      items.push(
        <Text key={i} style={[styles.itemIcon, isTaken && styles.itemTaken]}>
          {itemIcon}
        </Text>
      );
    }
    return items;
  };

  const optionsPerRow = 3;
  const answersWidth = Math.min(width, 760) - elementSpacing.normal * 2;
  const optionSize = Math.floor(
    Math.max(70, Math.min(110, (answersWidth - OPTION_GAP * (optionsPerRow - 1)) / optionsPerRow))
  );

  const renderOptions = () => {
    const rows: number[][] = [];
    for (let i = 0; i < options.length; i += optionsPerRow) {
      rows.push(options.slice(i, i + optionsPerRow));
    }
    return rows.map((row, rowIndex) => (
      <View key={rowIndex} style={[styles.optionRow, { gap: OPTION_GAP, marginBottom: OPTION_GAP }]}>
        {row.map((number) => (
          <OptionCard
            key={number}
            number={number}
            size={optionSize}
            isSelected={selected === number}
            isCorrect={selected === number && isCorrect === true}
            onPress={() => handleSelect(number)}
            disabled={isCompleted}
            testID={`subtraction-option-${number}`}
          />
        ))}
      </View>
    ));
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Header title="" showBack onBackPress={() => router.back()} />

      <ScrollView style={styles.contentScroll} contentContainerStyle={styles.contentScrollContainer} showsVerticalScrollIndicator={false}>
        <StageSelector
          unlockedStage={unlockedStage}
          activeStage={activeStage}
          color={colors.game.subtraction}
          onSelect={handleStageSelect}
          stages={SUBTRACTION_STAGE_NAMES}
        />

        <View style={styles.storyCard}>
          <Mascot
            image={MASCOT_IMAGES.bear.idle}
            joyImage={MASCOT_IMAGES.bear.joy}
            sadImage={MASCOT_IMAGES.bear.sad}
            mood={mood}
            size={46}
            borderColor={colors.surface}
          />
          <View style={styles.storyTextWrap}>
            <Text style={styles.storyText}>小明有 {num1} 个{itemIcon}，吃掉了 {num2} 个</Text>
            <View style={styles.storyQRow}>
              <Text style={styles.storyQuestion}>还剩几个呢？</Text>
              {combo >= 2 && <Text style={styles.comboText}>🔥 连对 {combo}</Text>}
            </View>
          </View>
        </View>

        <View style={styles.groupBox}>
          <Text style={styles.groupLabel}>原来有 {num1} 个{itemIcon}</Text>
          <View style={styles.groupItems}>{renderItems()}</View>
          <Text style={styles.equation}>
            {num1} - {num2} = ?
          </Text>
        </View>

        <View style={styles.answersContainer}>{renderOptions()}</View>

        <Text style={styles.scoreText}>答对: {progress} 题</Text>
        {activeStage === unlockedStage && unlockedStage < MATH_STAGE_COUNT && (
          <Text style={styles.stageTip}>
            {`本阶还差 ${Math.max(0, MATH_UNLOCK_CORRECT_TARGET - (stageCorrects?.[activeStage - 1] ?? 0))} 题解锁下一阶`}
          </Text>
        )}
      </ScrollView>
      <JuiceBurst burstKey={burstKey} color={colors.game.subtraction} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  contentScroll: { flex: 1 },
  contentScrollContainer: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    paddingBottom: elementSpacing.relaxed,
  },
  storyCard: {
    backgroundColor: colors.game.subtraction,
    marginHorizontal: elementSpacing.normal,
    marginTop: elementSpacing.tight,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    shadowColor: colors.game.subtraction,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  storyTextWrap: { flex: 1 },
  storyText: {
    fontSize: fontSizes.caption,
    color: colors.surface,
    lineHeight: 20,
    marginBottom: 2,
  },
  storyQRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  storyQuestion: {
    fontSize: fontSizes.body.small,
    fontWeight: fontWeights.bold,
    color: colors.surface,
  },
  comboText: {
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.bold,
    color: colors.surface,
  },
  groupBox: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    marginHorizontal: elementSpacing.normal,
    marginTop: elementSpacing.tight,
    padding: spacing.md,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  groupLabel: { fontSize: fontSizes.caption, color: colors.text.secondary, marginBottom: spacing.xs },
  groupItems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: elementSpacing.tight / 4,
    marginBottom: spacing.xs,
  },
  itemIcon: { fontSize: fontSizes.body.large },
  itemTaken: { opacity: 0.25 },
  equation: {
    fontSize: fontSizes.body.large,
    fontWeight: fontWeights.bold,
    color: colors.game.subtraction,
  },
  answersContainer: { paddingHorizontal: elementSpacing.normal, marginTop: elementSpacing.normal, alignItems: 'center' },
  optionRow: { flexDirection: 'row', justifyContent: 'center' },
  scoreText: {
    fontSize: fontSizes.body.large,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: elementSpacing.normal,
  },
  stageTip: {
    fontSize: fontSizes.caption,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});
