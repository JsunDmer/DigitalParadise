import { useEffect, useRef, useState } from 'react';
import { Alert, View, Text, StyleSheet, ScrollView, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, fontSizes, fontWeights, borderRadius, elementSpacing, spacing, lighten } from '@/theme';
import Header from '@/components/layout/Header';
import OptionCard from '@/components/game/OptionCard';
import StageSelector from '@/components/game/StageSelector';
import MascotBar from '@/components/game/MascotBar';
import JuiceBurst from '@/components/animations/JuiceBurst';
import { MATH_STAGE_COUNT, MATH_UNLOCK_CORRECT_TARGET, useMathStageProgress } from '@/stores';
import { useJuice, useSound, useSpeech } from '@/hooks';

const OPTION_GAP = elementSpacing.normal;
const DOT_COLORS = [colors.game.flash, lighten(colors.game.flash, 0.35)];

export const FLASH_STAGE_NAMES = ['5个', '7个', '10个', '快闪'];

const getConfigByStage = (stage: number): { maxCount: number; showMs: number } => {
  if (stage <= 1) return { maxCount: 5, showMs: 2400 };
  if (stage <= 2) return { maxCount: 7, showMs: 2000 };
  if (stage <= 3) return { maxCount: 10, showMs: 1600 };
  return { maxCount: 10, showMs: 1100 };
};

const shuffle = <T,>(list: T[]): T[] => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const generateOptions = (correct: number, maxCount: number): number[] => {
  const maxOption = Math.max(6, maxCount);
  const pool = Array.from({ length: maxOption }, (_, index) => index + 1).filter(
    (number) => number !== correct
  );
  return shuffle([correct, ...shuffle(pool).slice(0, 5)]);
};

interface FlashQuestion {
  stage: number;
  dotCount: number;
  options: number[];
}

const createQuestion = (stage: number): FlashQuestion => {
  const { maxCount } = getConfigByStage(stage);
  const dotCount = Math.floor(Math.random() * maxCount) + 1;
  return { stage, dotCount, options: generateOptions(dotCount, maxCount) };
};

type Phase = 'showing' | 'answering';

export default function FlashCountGame() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { playClick } = useSound();
  const { speakText } = useSpeech();
  const { combo, burstKey, mood, celebrate, oops } = useJuice();
  const { activeStage, unlockedStage, stageCorrects, setActiveStage, recordCorrect } =
    useMathStageProgress('flash');

  const [question, setQuestion] = useState<FlashQuestion>(() => createQuestion(activeStage));
  const [phase, setPhase] = useState<Phase>('showing');
  const [peek, setPeek] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const [progress, setProgress] = useState(0);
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
      setLocked(false);
      setPeek(0);
      setPhase('showing');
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
    const { showMs } = getConfigByStage(question.stage);
    setPhase('showing');
    const showTimer = setTimeout(() => setPhase('answering'), showMs);
    return () => clearTimeout(showTimer);
  }, [question, peek]);

  useEffect(() => {
    const timer = setTimeout(() => {
      speakText('仔细看，有几个圆点？');
    }, 600);
    return () => clearTimeout(timer);
  }, [question, peek, speakText]);

  const handleSelect = (number: number) => {
    if (phase !== 'answering' || locked || selected !== null) return;
    playClick();
    setSelected(number);

    if (number === question.dotCount) {
      setLocked(true);
      celebrate();
      speakText(`太棒了，是${question.dotCount}个！`);
      nextTimer.current = setTimeout(() => {
        setProgress((count) => count + 1);
        setSelected(null);
        setLocked(false);
        setPeek(0);
        setQuestion(createQuestion(activeStage));
        const unlocked = recordCorrect(activeStage);
        if (unlocked) {
          Alert.alert(
            '🎉 太棒了！',
            `第 ${activeStage} 阶通关！已解锁第 ${unlocked} 阶「${FLASH_STAGE_NAMES[unlocked - 1]}」`,
            [
              { text: '继续这一阶', style: 'cancel' },
              { text: '去下一阶', onPress: () => handleStageSelect(unlocked) },
            ]
          );
        }
      }, 1700);
    } else {
      oops();
      speakText('再看一看，重新数一数');
      wrongTimer.current = setTimeout(() => {
        setSelected(null);
        setPeek((value) => value + 1);
      }, 600);
    }
  };

  const dotSize = question.dotCount > 6 ? 24 : 30;
  const optionsPerRow = 3;
  const answersWidth = Math.min(width, 760) - elementSpacing.normal * 2;
  const optionSize = Math.floor(
    Math.max(70, Math.min(110, (answersWidth - OPTION_GAP * (optionsPerRow - 1)) / optionsPerRow))
  );

  const renderDots = () => {
    const dots = [];
    for (let i = 0; i < question.dotCount; i++) {
      dots.push(
        <View
          key={i}
          style={[
            styles.dot,
            {
              width: dotSize,
              height: dotSize,
              borderRadius: dotSize / 2,
              backgroundColor: DOT_COLORS[i % 2],
            },
          ]}
        />
      );
    }
    return dots;
  };

  const renderOptions = () => {
    const rows: number[][] = [];
    for (let i = 0; i < question.options.length; i += optionsPerRow) {
      rows.push(question.options.slice(i, i + optionsPerRow));
    }
    return rows.map((row, rowIndex) => (
      <View key={rowIndex} style={[styles.optionRow, { gap: OPTION_GAP, marginBottom: OPTION_GAP }]}>
        {row.map((number) => (
          <OptionCard
            key={number}
            number={number}
            size={optionSize}
            isSelected={selected === number}
            isCorrect={selected === number && number === question.dotCount}
            onPress={() => handleSelect(number)}
            disabled={locked}
            testID={`flash-option-${number}`}
          />
        ))}
      </View>
    ));
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Header title="" showBack onBackPress={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <MascotBar
          animal="bear"
          name="熊大力"
          line={phase === 'showing' ? '👀 仔细看圆点…' : '有几个圆点？'}
          mood={mood}
          combo={combo}
          color={colors.game.flash}
        />

        <StageSelector
          unlockedStage={unlockedStage}
          activeStage={activeStage}
          color={colors.game.flash}
          onSelect={handleStageSelect}
          stages={FLASH_STAGE_NAMES}
        />

        <View style={styles.flashCard}>
          {phase === 'showing' ? (
            <View style={styles.dotsGrid}>{renderDots()}</View>
          ) : (
            <Text style={styles.hiddenMark}>?</Text>
          )}
        </View>

        {phase === 'answering' && <View style={styles.answersContainer}>{renderOptions()}</View>}

        <Text style={styles.scoreText}>答对: {progress} 题</Text>
        {activeStage === unlockedStage && unlockedStage < MATH_STAGE_COUNT && (
          <Text style={styles.stageTip}>
            {`本阶还差 ${Math.max(0, MATH_UNLOCK_CORRECT_TARGET - (stageCorrects?.[activeStage - 1] ?? 0))} 题解锁下一阶`}
          </Text>
        )}
      </ScrollView>
      <JuiceBurst burstKey={burstKey} color={colors.game.flash} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    padding: elementSpacing.normal,
    justifyContent: 'center',
  },
  questionText: {
    fontSize: fontSizes.title.small,
    fontWeight: fontWeights.bold,
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  flashCard: {
    minHeight: 200,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: elementSpacing.normal,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.game.flash,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  dotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dot: {},
  hiddenMark: {
    fontSize: 72,
    fontWeight: fontWeights.bold,
    color: colors.game.flash,
  },
  answersContainer: { marginTop: elementSpacing.normal, alignItems: 'center' },
  optionRow: { flexDirection: 'row', justifyContent: 'center' },
  scoreText: {
    fontSize: fontSizes.body.large,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
  stageTip: {
    fontSize: fontSizes.caption,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});
