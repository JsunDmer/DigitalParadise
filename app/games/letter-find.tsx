import { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, fontSizes, fontWeights, borderRadius, elementSpacing, spacing } from '@/theme';
import Header from '@/components/layout/Header';
import MascotBar from '@/components/game/MascotBar';
import JuiceBurst from '@/components/animations/JuiceBurst';
import { useJuice, useSound, useSpeech } from '@/hooks';
import { ALL_LETTERS, SAFE_LETTERS, shuffle } from '@/data/letters';

const BUBBLE_GAP = spacing.sm;

const getConfigByLevel = (level: number): { bubbleCount: number; pool: string[] } => {
  if (level <= 1) return { bubbleCount: 6, pool: SAFE_LETTERS };
  if (level <= 2) return { bubbleCount: 8, pool: SAFE_LETTERS };
  return { bubbleCount: 10, pool: ALL_LETTERS };
};

interface LetterQuestion {
  target: string;
  bubbles: string[];
}

const createQuestion = (level: number): LetterQuestion => {
  const { bubbleCount, pool } = getConfigByLevel(level);
  const target = pool[Math.floor(Math.random() * pool.length)];
  const others = shuffle(pool.filter((letter) => letter !== target));
  const bubbles = shuffle([target, ...others.slice(0, bubbleCount - 1)]);
  return { target, bubbles };
};

export default function LetterFindGame() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { playClick } = useSound();
  const { speakText, soundEnabled } = useSpeech();
  const { combo, burstKey, mood, celebrate, oops } = useJuice();

  const [level, setLevel] = useState(1);
  const [progress, setProgress] = useState(0);
  const [question, setQuestion] = useState<LetterQuestion>(() => createQuestion(1));
  const [wrongPick, setWrongPick] = useState<string | null>(null);
  const [correctPick, setCorrectPick] = useState<string | null>(null);
  const nextTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrongTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { target, bubbles } = question;
  const isCompleted = correctPick !== null;

  useEffect(
    () => () => {
      if (nextTimer.current) clearTimeout(nextTimer.current);
      if (wrongTimer.current) clearTimeout(wrongTimer.current);
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      speakText(`Find the letter ${target}!`, 'en-US');
    }, 700);
    return () => clearTimeout(timer);
  }, [target, speakText]);

  const replay = () => {
    playClick();
    speakText(`Find the letter ${target}!`, 'en-US');
  };

  const handleSelect = (letter: string) => {
    if (isCompleted || wrongPick !== null) return;
    playClick();

    if (letter === target) {
      setCorrectPick(letter);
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
        setCorrectPick(null);
      };
      if (soundEnabled) {
        speakText(`Great job! This is ${target}!`, 'en-US', { onDone: advance });
      }
      nextTimer.current = setTimeout(advance, soundEnabled ? 4000 : 1500);
    } else {
      setWrongPick(letter);
      oops();
      speakText(`Listen again! Find the letter ${target}!`, 'en-US');
      wrongTimer.current = setTimeout(() => setWrongPick(null), 1600);
    }
  };

  const columns = width >= 700 ? 4 : 3;
  const contentWidth = Math.min(width, 760) - elementSpacing.normal * 2;
  const bubbleSize = Math.floor(
    Math.max(68, Math.min(96, (contentWidth - BUBBLE_GAP * (columns - 1)) / columns))
  );

  const getBubbleStyle = (letter: string) => {
    if (correctPick === letter) return [styles.bubble, styles.bubbleCorrect];
    if (wrongPick === letter) return [styles.bubble, styles.bubbleWrong];
    return [styles.bubble];
  };

  const renderBubbles = () => {
    const rows: string[][] = [];
    for (let i = 0; i < bubbles.length; i += columns) {
      rows.push(bubbles.slice(i, i + columns));
    }
    return rows.map((row, rowIndex) => (
      <View key={rowIndex} style={[styles.bubbleRow, { gap: BUBBLE_GAP, marginBottom: BUBBLE_GAP }]}>
        {row.map((letter) => (
          <TouchableOpacity
            key={letter}
            style={[...getBubbleStyle(letter), { width: bubbleSize, height: bubbleSize }]}
            onPress={() => handleSelect(letter)}
            disabled={isCompleted || wrongPick !== null}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel={`字母 ${letter}`}
          >
            <Text
              style={[
                styles.bubbleLetter,
                { fontSize: Math.round(bubbleSize * 0.42) },
                (correctPick === letter || wrongPick === letter) && styles.bubbleLetterActive,
              ]}
            >
              {letter}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    ));
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Header title="" showBack onBackPress={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <MascotBar
          animal="fox"
          name="狐小满"
          line="听一听，点出我读的字母"
          mood={mood}
          combo={combo}
          color={colors.game.letterFind}
        />

        <View style={styles.controlsRow}>
          <TouchableOpacity
            style={styles.replayButton}
            onPress={replay}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="再听一遍题目"
          >
            <Text style={styles.replayIcon}>🔊</Text>
            <Text style={styles.replayText}>再听一遍</Text>
          </TouchableOpacity>
        </View>

        {!soundEnabled && (
          <Text style={styles.silentTip}>声音已关闭，请找出字母 {target}</Text>
        )}

        <View style={styles.bubblesGrid}>{renderBubbles()}</View>

        <Text style={styles.scoreText}>答对: {progress} 题</Text>
      </ScrollView>
      <JuiceBurst burstKey={burstKey} color={colors.game.letterFind} />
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
    marginBottom: spacing.md,
  },
  controlsRow: { alignItems: 'center', marginBottom: spacing.lg },
  replayButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.game.letterFind,
    borderRadius: borderRadius.circle,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    shadowColor: colors.game.letterFind,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  replayIcon: { fontSize: 24 },
  replayText: { fontSize: fontSizes.body.small, fontWeight: fontWeights.bold, color: colors.surface },
  silentTip: {
    fontSize: fontSizes.body.small,
    fontWeight: fontWeights.bold,
    color: colors.game.letterFind,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  bubblesGrid: { alignItems: 'center' },
  bubbleRow: { flexDirection: 'row', justifyContent: 'center' },
  bubble: {
    borderRadius: borderRadius.circle,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  bubbleCorrect: { backgroundColor: colors.success },
  bubbleWrong: { backgroundColor: colors.error },
  bubbleLetter: { fontWeight: fontWeights.bold, color: colors.game.letterFind },
  bubbleLetterActive: { color: colors.surface },
  scoreText: {
    fontSize: fontSizes.body.large,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
