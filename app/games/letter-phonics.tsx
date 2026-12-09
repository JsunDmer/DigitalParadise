import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, fontSizes, fontWeights, borderRadius, elementSpacing, spacing } from '@/theme';
import Header from '@/components/layout/Header';
import TextChoiceCard from '@/components/game/TextChoiceCard';
import MascotBar from '@/components/game/MascotBar';
import JuiceBurst from '@/components/animations/JuiceBurst';
import { useJuice, useSound, useSpeech } from '@/hooks';
import { ALL_LETTERS, shuffle } from '@/data/letters';
import { PHONICS_EASY_LETTERS, PHONICS_WORDS, type PhonicsWord } from '@/data/words';

const CARD_GAP = spacing.sm;

interface PhonicsQuestion {
  item: PhonicsWord;
  options: string[];
}

const createQuestion = (level: number): PhonicsQuestion => {
  const pool =
    level <= 2
      ? PHONICS_WORDS.filter((item) => PHONICS_EASY_LETTERS.includes(item.letter))
      : PHONICS_WORDS;
  const item = pool[Math.floor(Math.random() * pool.length)];
  const optionCount = level <= 2 ? 3 : 4;
  const distractors = shuffle(ALL_LETTERS.filter((letter) => letter !== item.letter));
  return {
    item,
    options: shuffle([item.letter, ...distractors.slice(0, optionCount - 1)]),
  };
};

export default function LetterPhonicsGame() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { playClick } = useSound();
  const { speakText, soundEnabled } = useSpeech();
  const { combo, burstKey, mood, celebrate, oops } = useJuice();

  const [level, setLevel] = useState(1);
  const [progress, setProgress] = useState(0);
  const [question, setQuestion] = useState<PhonicsQuestion>(() => createQuestion(1));
  const [answered, setAnswered] = useState<string | null>(null);
  const nextTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrongTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { item, options } = question;
  const isCompleted = answered === item.letter;

  useEffect(
    () => () => {
      if (nextTimer.current) clearTimeout(nextTimer.current);
      if (wrongTimer.current) clearTimeout(wrongTimer.current);
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      speakText(`${item.word}! What letter does ${item.word} start with?`, 'en-US', {
        rate: 0.8,
      });
    }, 600);
    return () => clearTimeout(timer);
  }, [item, speakText]);

  const replay = () => {
    playClick();
    speakText(`${item.word}! What letter does ${item.word} start with?`, 'en-US', { rate: 0.8 });
  };

  const handleSelect = (letter: string) => {
    if (answered !== null) return;
    playClick();
    setAnswered(letter);

    if (letter === item.letter) {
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
        speakText(`${item.letter}! ${item.letter} is for ${item.word}! Great!`, 'en-US', {
          rate: 0.75,
          onDone: advance,
        });
      }
      nextTimer.current = setTimeout(advance, soundEnabled ? 5000 : 1800);
    } else {
      oops();
      speakText('再想一想哦');
      wrongTimer.current = setTimeout(() => setAnswered(null), 800);
    }
  };

  const optionCount = options.length;
  const contentWidth = Math.min(width, 760) - elementSpacing.normal * 2;
  const optionSize = Math.floor(
    Math.max(64, Math.min(92, (contentWidth - CARD_GAP * 3) / Math.max(optionCount, 3)))
  );

  const wordText = isCompleted ? item.word : `_${item.word.slice(1)}`;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Header title="" showBack onBackPress={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <MascotBar
          animal="fox"
          name="狐小满"
          line="这个词的第一个字母是？"
          mood={mood}
          combo={combo}
          color={colors.game.letterPhonics}
        />

        <View style={styles.wordCard}>
          <Text style={styles.wordEmoji}>{item.emoji}</Text>
          <Text style={styles.wordText} accessibilityLabel={`单词 ${item.word}`}>
            {wordText}
          </Text>
        </View>

        <View style={styles.controlsRow}>
          <TouchableOpacity
            style={styles.replayButton}
            onPress={replay}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="再听一遍题目"
          >
            <Text style={styles.replayText}>🔊 再听一遍</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.optionsRow, { gap: CARD_GAP }]}>
          {options.map((letter) => (
            <TextChoiceCard
              key={letter}
              text={letter}
              size={optionSize}
              isSelected={answered === letter}
              isCorrect={answered === letter && letter === item.letter}
              onPress={() => handleSelect(letter)}
              disabled={isCompleted}
              color={colors.game.letterPhonics}
              testID={`phonics-option-${letter}`}
              accessibilityLabel={`字母 ${letter}`}
            />
          ))}
        </View>

        <Text style={styles.scoreText}>答对: {progress} 题</Text>
      </ScrollView>
      <JuiceBurst burstKey={burstKey} color={colors.game.letterPhonics} />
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
  wordCard: {
    alignSelf: 'center',
    borderRadius: borderRadius.xxl,
    backgroundColor: colors.surface,
    paddingHorizontal: elementSpacing.relaxed,
    paddingVertical: elementSpacing.normal,
    alignItems: 'center',
    shadowColor: colors.game.letterPhonics,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  wordEmoji: { fontSize: 96 },
  wordText: {
    marginTop: spacing.sm,
    fontSize: 44,
    fontWeight: fontWeights.bold,
    color: colors.game.letterPhonics,
    letterSpacing: 3,
  },
  controlsRow: { alignItems: 'center', marginVertical: spacing.md },
  replayButton: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.circle,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  replayText: {
    fontSize: fontSizes.body.small,
    fontWeight: fontWeights.bold,
    color: colors.game.letterPhonics,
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
