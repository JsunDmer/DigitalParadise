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
import { shuffleHanzi, WORD_ITEMS, type HanziWordItem } from '@/data/hanzi';

const CARD_GAP = spacing.sm;

interface WordQuestion {
  item: HanziWordItem;
  blankIdx: number;
  givenChar: string;
  missingChar: string;
  options: string[];
}

const createQuestion = (level: number): WordQuestion => {
  const item = WORD_ITEMS[Math.floor(Math.random() * WORD_ITEMS.length)];
  const blankIdx = Math.random() < 0.5 ? 0 : 1;
  const missingChar = item.word[blankIdx];
  const givenChar = item.word[1 - blankIdx];
  const optionCount = level <= 2 ? 3 : 4;
  const others = Array.from(
    new Set(
      WORD_ITEMS.filter((entry) => entry.word !== item.word)
        .flatMap((entry) => entry.word.split(''))
        .filter((char) => char !== missingChar && char !== givenChar)
    )
  );
  return {
    item,
    blankIdx,
    givenChar,
    missingChar,
    options: shuffleHanzi([missingChar, ...shuffleHanzi(others).slice(0, optionCount - 1)]),
  };
};

export default function HanziWordGame() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { playClick } = useSound();
  const { speakText, soundEnabled } = useSpeech();
  const { combo, burstKey, mood, celebrate, oops } = useJuice();

  const [level, setLevel] = useState(1);
  const [progress, setProgress] = useState(0);
  const [question, setQuestion] = useState<WordQuestion>(() => createQuestion(1));
  const [answered, setAnswered] = useState<string | null>(null);
  const nextTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrongTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { item, givenChar, missingChar, options, blankIdx } = question;
  const isCompleted = answered === missingChar;

  useEffect(
    () => () => {
      if (nextTimer.current) clearTimeout(nextTimer.current);
      if (wrongTimer.current) clearTimeout(wrongTimer.current);
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      speakText(`「${item.word}」的「${missingChar}」字是哪个？`, 'zh-CN', { rate: 0.8 });
    }, 600);
    return () => clearTimeout(timer);
  }, [item, missingChar, speakText]);

  const replay = () => {
    playClick();
    speakText(`「${item.word}」的「${missingChar}」字是哪个？`, 'zh-CN', { rate: 0.8 });
  };

  const handleSelect = (char: string) => {
    if (answered !== null) return;
    playClick();
    setAnswered(char);

    if (char === missingChar) {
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
        setAnswered(null);
      };
      if (soundEnabled) {
        speakText(`对啦！${item.word}！`, 'zh-CN', { onDone: advance });
      }
      nextTimer.current = setTimeout(advance, soundEnabled ? 3500 : 1500);
    } else {
      oops();
      speakText('再想一想哦');
      wrongTimer.current = setTimeout(() => setAnswered(null), 800);
    }
  };

  const contentWidth = Math.min(width, 760) - elementSpacing.normal * 2;
  const wordCardSize = 78;
  const optionCount = options.length;
  const optionSize = Math.floor(
    Math.max(64, Math.min(92, (contentWidth - CARD_GAP * (optionCount - 1)) / optionCount))
  );

  const renderWordCard = (char: string, index: number) => {
    if (index !== blankIdx) {
      return (
        <View key={index} style={[styles.wordSlot, { width: wordCardSize, height: wordCardSize }]}>
          <Text style={styles.wordSlotChar}>{char}</Text>
        </View>
      );
    }
    return (
      <View
        key={index}
        style={[
          styles.wordSlot,
          styles.wordSlotBlank,
          { width: wordCardSize, height: wordCardSize },
          isCompleted && styles.wordSlotCorrect,
        ]}
      >
        <Text style={[styles.wordSlotChar, isCompleted && styles.wordSlotCharCorrect]}>
          {isCompleted ? missingChar : '?'}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Header title="" showBack onBackPress={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <MascotBar
          animal="cat"
          name="咪咪"
          line="选一个字，把词语拼完整！"
          mood={mood}
          combo={combo}
          color={colors.game.hanziWord}
        />

        <View style={styles.pictureWrap}>
          <Text style={styles.pictureEmoji}>{item.emoji}</Text>
        </View>

        <View style={styles.wordRow}>
          {[0, 1].map((index) => renderWordCard(givenChar, index))}
        </View>

        <View style={styles.controlsRow}>
          <Text
            style={styles.replayText}
            onPress={replay}
            accessibilityRole="button"
            accessibilityLabel="再听一遍题目"
          >
            🔊 再听一遍
          </Text>
        </View>

        <View style={[styles.optionsRow, { gap: CARD_GAP }]}>
          {options.map((char) => (
            <TextChoiceCard
              key={char}
              text={char}
              size={optionSize}
              isSelected={answered === char}
              isCorrect={answered === char && char === missingChar}
              onPress={() => handleSelect(char)}
              disabled={isCompleted}
              color={colors.game.hanziWord}
              testID={`word-option-${char}`}
              accessibilityLabel={`汉字 ${char}`}
            />
          ))}
        </View>

        <Text style={styles.scoreText}>答对: {progress} 题</Text>
      </ScrollView>
      <JuiceBurst burstKey={burstKey} color={colors.game.hanziWord} />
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
  pictureWrap: { alignSelf: 'center', alignItems: 'center', justifyContent: 'center' },
  pictureEmoji: { fontSize: 88 },
  wordRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  wordSlot: {
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  wordSlotBlank: {
    borderWidth: 3,
    borderStyle: 'dashed',
    borderColor: colors.game.hanziWord,
    shadowOpacity: 0,
    elevation: 0,
  },
  wordSlotCorrect: {
    borderStyle: 'solid',
    borderColor: colors.success,
    backgroundColor: colors.success,
  },
  wordSlotChar: {
    fontSize: 40,
    fontWeight: fontWeights.bold,
    color: colors.text.primary,
  },
  wordSlotCharCorrect: { color: colors.surface },
  controlsRow: { alignItems: 'center', marginBottom: spacing.md },
  replayText: {
    fontSize: fontSizes.body.small,
    fontWeight: fontWeights.bold,
    color: colors.game.hanziWord,
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  scoreText: {
    fontSize: fontSizes.body.large,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
