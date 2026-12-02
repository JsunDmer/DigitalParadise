import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, fontSizes, fontWeights, borderRadius, elementSpacing, spacing, lighten } from '@/theme';
import Header from '@/components/layout/Header';
import OptionCard from '@/components/game/OptionCard';
import { useSound, useSpeech } from '@/hooks';

const OPTION_GAP = elementSpacing.normal;
const DOT_COLORS = [colors.game.flash, lighten(colors.game.flash, 0.35)];

const getConfigByLevel = (level: number): { maxCount: number; showMs: number } => {
  if (level <= 1) return { maxCount: 5, showMs: 2400 };
  if (level <= 2) return { maxCount: 7, showMs: 2000 };
  return { maxCount: 10, showMs: 1600 };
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
  dotCount: number;
  options: number[];
}

const createQuestion = (level: number): FlashQuestion => {
  const { maxCount } = getConfigByLevel(level);
  const dotCount = Math.floor(Math.random() * maxCount) + 1;
  return { dotCount, options: generateOptions(dotCount, maxCount) };
};

type Phase = 'showing' | 'answering';

export default function FlashCountGame() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { playClick, playSuccess, playError } = useSound();
  const { speakText } = useSpeech();

  const [level, setLevel] = useState(1);
  const [progress, setProgress] = useState(0);
  const [question, setQuestion] = useState<FlashQuestion>(() => createQuestion(1));
  const [phase, setPhase] = useState<Phase>('showing');
  const [peek, setPeek] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const nextTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrongTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (nextTimer.current) clearTimeout(nextTimer.current);
      if (wrongTimer.current) clearTimeout(wrongTimer.current);
    },
    []
  );

  useEffect(() => {
    const { showMs } = getConfigByLevel(level);
    setPhase('showing');
    const showTimer = setTimeout(() => setPhase('answering'), showMs);
    return () => clearTimeout(showTimer);
  }, [question, peek, level]);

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
      playSuccess();
      speakText(`太棒了，是${question.dotCount}个！`);
      nextTimer.current = setTimeout(() => {
        const newProgress = progress + 1;
        const newLevel = Math.floor(newProgress / 5) + 1;
        setProgress(newProgress);
        setLevel(newLevel);
        setQuestion(createQuestion(newLevel));
        setSelected(null);
        setLocked(false);
        setPeek(0);
      }, 1700);
    } else {
      playError();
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
        <Text style={styles.questionText}>
          {phase === 'showing' ? '👀 仔细看圆点…' : '有几个圆点？'}
        </Text>

        <View style={styles.flashCard}>
          {phase === 'showing' ? (
            <View style={styles.dotsGrid}>{renderDots()}</View>
          ) : (
            <Text style={styles.hiddenMark}>?</Text>
          )}
        </View>

        {phase === 'answering' && <View style={styles.answersContainer}>{renderOptions()}</View>}

        <Text style={styles.scoreText}>答对: {progress} 题</Text>
      </ScrollView>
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
});
