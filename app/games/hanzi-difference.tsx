import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, fontSizes, fontWeights, borderRadius, elementSpacing, spacing } from '@/theme';
import Header from '@/components/layout/Header';
import TextChoiceCard from '@/components/game/TextChoiceCard';
import MascotBar from '@/components/game/MascotBar';
import JuiceBurst from '@/components/animations/JuiceBurst';
import { useJuice, useSound, useSpeech } from '@/hooks';
import { HARD_PAIRS, SIMILAR_PAIRS } from '@/data/hanzi';

const CARD_GAP = spacing.sm;

const EASY_PAIRS = SIMILAR_PAIRS.filter(
  ([a, b]) => !HARD_PAIRS.some(([x, y]) => x === a && y === b)
);

interface DiffQuestion {
  chars: string[];
  oddIndex: number;
}

const createQuestion = (level: number): DiffQuestion => {
  const gridSize = level <= 2 ? 3 : 4;
  const pool = level <= 2 ? EASY_PAIRS : level <= 4 ? SIMILAR_PAIRS : HARD_PAIRS;
  const [first, second] = pool[Math.floor(Math.random() * pool.length)];
  const [major, minor] = Math.random() < 0.5 ? [first, second] : [second, first];
  const total = gridSize * gridSize;
  const oddIndex = Math.floor(Math.random() * total);
  const chars = Array.from({ length: total }, () => major);
  chars[oddIndex] = minor;
  return { chars, oddIndex };
};

const getGridSize = (level: number): number => (level <= 2 ? 3 : 4);

export default function HanziDifferenceGame() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { playClick } = useSound();
  const { speakText, soundEnabled } = useSpeech();
  const { combo, burstKey, mood, celebrate, oops } = useJuice();

  const [level, setLevel] = useState(1);
  const [progress, setProgress] = useState(0);
  const [question, setQuestion] = useState<DiffQuestion>(() => createQuestion(1));
  const [found, setFound] = useState(false);
  const [wrongIndex, setWrongIndex] = useState<number | null>(null);
  const nextTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrongTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const gridSize = getGridSize(level);

  useEffect(
    () => () => {
      if (nextTimer.current) clearTimeout(nextTimer.current);
      if (wrongTimer.current) clearTimeout(wrongTimer.current);
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      speakText('找出不一样的那个字！');
    }, 600);
    return () => clearTimeout(timer);
  }, [question, speakText]);

  const handlePress = (index: number) => {
    if (found || wrongIndex !== null) return;
    playClick();

    if (index === question.oddIndex) {
      setFound(true);
      celebrate();
      let advanced = false;
      const advance = () => {
        if (advanced) return;
        advanced = true;
        if (nextTimer.current) {
          clearTimeout(nextTimer.current);
          nextTimer.current = null;
        }
        const newProgress = progress + 1;
        const newLevel = Math.floor(newProgress / 5) + 1;
        setProgress(newProgress);
        setLevel(newLevel);
        setQuestion(createQuestion(newLevel));
        setFound(false);
      };
      if (soundEnabled) {
        speakText('太棒了，找到啦！', 'zh-CN', { onDone: advance });
      }
      nextTimer.current = setTimeout(advance, soundEnabled ? 3000 : 1400);
    } else {
      setWrongIndex(index);
      oops();
      speakText('再看看哦');
      wrongTimer.current = setTimeout(() => setWrongIndex(null), 600);
    }
  };

  const contentWidth = Math.min(width, 760) - elementSpacing.normal * 2;
  const cardSize = Math.floor(
    Math.max(56, Math.min(104, (contentWidth - CARD_GAP * (gridSize - 1)) / gridSize))
  );

  const renderRows = () => {
    const rows: number[][] = [];
    for (let i = 0; i < question.chars.length; i += gridSize) {
      rows.push(question.chars.map((_, index) => index).slice(i, i + gridSize));
    }
    return rows.map((row, rowIndex) => (
      <View key={rowIndex} style={[styles.gridRow, { gap: CARD_GAP, marginBottom: CARD_GAP }]}>
        {row.map((index) => (
          <TextChoiceCard
            key={index}
            text={question.chars[index]}
            size={cardSize}
            fontSize={Math.round(cardSize * 0.48)}
            onPress={() => handlePress(index)}
            disabled={found}
            isSelected={wrongIndex === index}
            isCorrect={false}
            isMatched={found && index === question.oddIndex}
            color={colors.game.hanziDifference}
            testID={`diff-card-${index}`}
            accessibilityLabel={`汉字 ${question.chars[index]}`}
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
          animal="cat"
          name="咪咪"
          line="找出不一样的那个字！"
          mood={mood}
          combo={combo}
          color={colors.game.hanziDifference}
        />

        <View style={styles.grid}>{renderRows()}</View>

        <Text style={styles.scoreText}>答对: {progress} 题</Text>
      </ScrollView>
      <JuiceBurst burstKey={burstKey} color={colors.game.hanziDifference} />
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
  grid: { alignItems: 'center' },
  gridRow: { flexDirection: 'row', justifyContent: 'center' },
  scoreText: {
    fontSize: fontSizes.body.large,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
