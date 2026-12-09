import { useEffect, useRef, useState } from 'react';
import { Alert, View, Text, StyleSheet, TouchableOpacity, ScrollView, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, fontSizes, fontWeights, borderRadius, elementSpacing, spacing } from '@/theme';
import Header from '@/components/layout/Header';
import StageSelector from '@/components/game/StageSelector';
import MascotBar from '@/components/game/MascotBar';
import JuiceBurst from '@/components/animations/JuiceBurst';
import { MATH_STAGE_COUNT, MATH_UNLOCK_CORRECT_TARGET, useMathStageProgress } from '@/stores';
import { useJuice, useSound, useSpeech } from '@/hooks';

const SYMBOL_POOL = ['🍎', '🍌', '⭐', '🌸', '🚗', '🐱', '🐟', '⚽', '🎈', '🌈', '🍓', '🍇'];
const OPTION_GAP = spacing.sm;

export const PATTERN_STAGE_NAMES = ['交替', '双联', '变化', '三元素'];

const getUnitShapesByStage = (stage: number): number[][] => {
  if (stage <= 1) return [[1, 1]];
  if (stage <= 2) return [[1, 1], [2, 2]];
  if (stage <= 3) return [[1, 1], [2, 2], [2, 1]];
  return [[2, 2], [2, 1], [1, 2], [1, 1, 1]];
};

const pickDistinctSymbols = (count: number): string[] => {
  const pool = [...SYMBOL_POOL];
  const chosen: string[] = [];
  while (chosen.length < count) {
    const index = Math.floor(Math.random() * pool.length);
    chosen.push(pool.splice(index, 1)[0]);
  }
  return chosen;
};

const buildUnit = (shape: number[]): string[] => {
  const symbols = pickDistinctSymbols(shape.length);
  const unit: string[] = [];
  shape.forEach((run, index) => {
    for (let i = 0; i < run; i++) unit.push(symbols[index]);
  });
  return unit;
};

interface PatternQuestion {
  stage: number;
  items: string[];
  answer: string;
  options: string[];
}

const generateQuestion = (stage: number): PatternQuestion => {
  const shapes = getUnitShapesByStage(stage);
  const unit = buildUnit(shapes[Math.floor(Math.random() * shapes.length)]);
  const visibleCount = Math.min(7, unit.length + 2 + (Math.random() < 0.4 ? 1 : 0));
  const items = Array.from({ length: visibleCount }, (_, index) => unit[index % unit.length]);
  const answer = unit[visibleCount % unit.length];

  const distractors = Array.from(new Set(unit)).filter((symbol) => symbol !== answer);
  while (distractors.length < 2) {
    const candidate = SYMBOL_POOL[Math.floor(Math.random() * SYMBOL_POOL.length)];
    if (candidate !== answer && !distractors.includes(candidate)) distractors.push(candidate);
  }
  const options = [answer, ...distractors.slice(0, 2)].sort(() => Math.random() - 0.5);

  return { stage, items, answer, options };
};

export default function PatternGame() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isTablet = width >= 700;
  const { playClick } = useSound();
  const { speakText } = useSpeech();
  const { combo, burstKey, mood, celebrate, oops } = useJuice();
  const { activeStage, unlockedStage, stageCorrects, setActiveStage, recordCorrect } =
    useMathStageProgress('pattern');

  const [question, setQuestion] = useState<PatternQuestion>(() => generateQuestion(activeStage));
  const [selected, setSelected] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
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
      setIsCompleted(false);
      setQuestion(generateQuestion(activeStage));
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
      speakText('找一找规律，下一个是什么呢？');
    }, 800);
    return () => clearTimeout(timer);
  }, [question, speakText]);

  const handleSelect = (option: string) => {
    if (isCompleted || selected !== null) return;
    playClick();
    setSelected(option);

    if (option === question.answer) {
      setIsCompleted(true);
      celebrate();
      speakText('太棒了，答对啦！');
      nextTimer.current = setTimeout(() => {
        setProgress((count) => count + 1);
        setSelected(null);
        setIsCompleted(false);
        setQuestion(generateQuestion(activeStage));
        const unlocked = recordCorrect(activeStage);
        if (unlocked) {
          Alert.alert(
            '🎉 太棒了！',
            `第 ${activeStage} 阶通关！已解锁第 ${unlocked} 阶「${PATTERN_STAGE_NAMES[unlocked - 1]}」`,
            [
              { text: '继续这一阶', style: 'cancel' },
              { text: '去下一阶', onPress: () => handleStageSelect(unlocked) },
            ]
          );
        }
      }, 1600);
    } else {
      oops();
      speakText('再想一想哦');
      wrongTimer.current = setTimeout(() => setSelected(null), 900);
    }
  };

  const sequenceEmojiSize = isTablet ? 52 : Math.min(48, Math.floor((width - 80) / 7));
  const optionSize = Math.floor(
    Math.max(76, Math.min(104, (Math.min(width, 760) - elementSpacing.normal * 2 - OPTION_GAP * 2) / 3))
  );

  const getOptionStyle = (option: string) => {
    if (selected === option && option === question.answer) return [styles.optionCard, styles.optionCorrect];
    if (selected === option) return [styles.optionCard, styles.optionWrong];
    return [styles.optionCard];
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Header title="" showBack onBackPress={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <MascotBar
          animal="bear"
          name="熊大力"
          line="找规律，下一个是什么？"
          mood={mood}
          combo={combo}
          color={colors.game.pattern}
        />

        <StageSelector
          unlockedStage={unlockedStage}
          activeStage={activeStage}
          color={colors.game.pattern}
          onSelect={handleStageSelect}
          stages={PATTERN_STAGE_NAMES}
        />

        <View style={styles.sequenceCard}>
          <View style={styles.sequenceRow}>
            {question.items.map((symbol, index) => (
              <Text key={index} style={[styles.sequenceEmoji, { fontSize: sequenceEmojiSize }]}>
                {symbol}
              </Text>
            ))}
            <View style={[styles.blankSlot, { width: sequenceEmojiSize + 16, height: sequenceEmojiSize + 16 }]}>
              <Text style={[styles.blankMark, { fontSize: sequenceEmojiSize * 0.8 }]}>?</Text>
            </View>
          </View>
        </View>

        <View style={[styles.optionsRow, { gap: OPTION_GAP }]}>
          {question.options.map((option) => (
            <TouchableOpacity
              key={option}
              style={[...getOptionStyle(option), { width: optionSize, height: optionSize }]}
              onPress={() => handleSelect(option)}
              disabled={isCompleted}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel={`选择${option}`}
            >
              <Text style={{ fontSize: optionSize * 0.52 }}>{option}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.scoreText}>答对: {progress} 题</Text>
        {activeStage === unlockedStage && unlockedStage < MATH_STAGE_COUNT && (
          <Text style={styles.stageTip}>
            {`本阶还差 ${Math.max(0, MATH_UNLOCK_CORRECT_TARGET - (stageCorrects?.[activeStage - 1] ?? 0))} 题解锁下一阶`}
          </Text>
        )}
      </ScrollView>
      <JuiceBurst burstKey={burstKey} color={colors.game.pattern} />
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
    marginBottom: spacing.xl,
  },
  sequenceCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: elementSpacing.normal,
    shadowColor: colors.game.pattern,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  sequenceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sequenceEmoji: {},
  blankSlot: {
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.game.pattern,
    backgroundColor: '#F4FCE8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  blankMark: {
    fontWeight: fontWeights.bold,
    color: colors.game.pattern,
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: elementSpacing.relaxed,
  },
  optionCard: {
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  optionCorrect: { backgroundColor: colors.success },
  optionWrong: { backgroundColor: colors.error },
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
