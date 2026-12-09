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
import { ALL_LETTERS, shuffle } from '@/data/letters';

const CARD_GAP = spacing.sm;

interface SequenceQuestion {
  sequence: string[];
  blankIdx: number;
  missing: string;
  options: string[];
}

const createQuestion = (level: number): SequenceQuestion => {
  const seqLen = level <= 2 ? 4 : level <= 4 ? 5 : 6;
  const startIdx = Math.floor(Math.random() * (ALL_LETTERS.length - seqLen + 1));
  const sequence = ALL_LETTERS.slice(startIdx, startIdx + seqLen);
  const blankIdx = 1 + Math.floor(Math.random() * (seqLen - 1));
  const missing = sequence[blankIdx];
  const optionCount = level <= 2 ? 3 : 4;
  const pool = ALL_LETTERS.filter((letter) => !sequence.includes(letter));
  return {
    sequence,
    blankIdx,
    missing,
    options: shuffle([missing, ...shuffle(pool).slice(0, optionCount - 1)]),
  };
};

export default function LetterSequenceGame() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { playClick } = useSound();
  const { speakText, soundEnabled } = useSpeech();
  const { combo, burstKey, mood, celebrate, oops } = useJuice();

  const [level, setLevel] = useState(1);
  const [progress, setProgress] = useState(0);
  const [question, setQuestion] = useState<SequenceQuestion>(() => createQuestion(1));
  const [answered, setAnswered] = useState<string | null>(null);
  const nextTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrongTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isCompleted = answered === question.missing;

  useEffect(
    () => () => {
      if (nextTimer.current) clearTimeout(nextTimer.current);
      if (wrongTimer.current) clearTimeout(wrongTimer.current);
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      speakText('哪个字母不见了呢？');
    }, 600);
    return () => clearTimeout(timer);
  }, [question, speakText]);

  const handleSelect = (letter: string) => {
    if (answered !== null) return;
    playClick();
    setAnswered(letter);

    if (letter === question.missing) {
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
        speakText(`${question.sequence.join(', ')}!`, 'en-US', { rate: 0.7, onDone: advance });
      }
      nextTimer.current = setTimeout(advance, soundEnabled ? 5000 : 1800);
    } else {
      oops();
      speakText('再想一想哦');
      wrongTimer.current = setTimeout(() => setAnswered(null), 800);
    }
  };

  const contentWidth = Math.min(width, 760) - elementSpacing.normal * 2;
  const seqCount = question.sequence.length;
  const seqCardSize = Math.floor(
    Math.max(44, Math.min(64, (contentWidth - CARD_GAP * (seqCount - 1)) / seqCount))
  );
  const optionCount = question.options.length;
  const optionSize = Math.floor(
    Math.max(64, Math.min(88, (contentWidth - CARD_GAP * (optionCount - 1)) / optionCount))
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Header title="" showBack onBackPress={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <MascotBar
          animal="fox"
          name="狐小满"
          line="哪个字母不见了呢？"
          mood={mood}
          combo={combo}
          color={colors.game.letterSequence}
        />

        <View style={[styles.sequenceRow, { gap: CARD_GAP }]}>
          {question.sequence.map((letter, index) => {
            const isBlank = index === question.blankIdx;
            const revealed = isBlank && isCompleted;
            return (
              <TextChoiceCard
                key={`${letter}-${index}`}
                text={isBlank ? (revealed ? question.missing : '?') : letter}
                size={seqCardSize}
                fontSize={Math.round(seqCardSize * 0.42)}
                isMatched={revealed}
                disabled
                color={revealed ? colors.surface : colors.game.letterSequence}
                accessibilityLabel={isBlank ? '缺失的字母' : `字母 ${letter}`}
              />
            );
          })}
        </View>

        <View style={[styles.optionsRow, { gap: CARD_GAP }]}>
          {question.options.map((letter) => (
            <TextChoiceCard
              key={letter}
              text={letter}
              size={optionSize}
              isSelected={answered === letter}
              isCorrect={answered === letter && letter === question.missing}
              onPress={() => handleSelect(letter)}
              disabled={isCompleted}
              color={colors.text.primary}
              testID={`seq-option-${letter}`}
              accessibilityLabel={`字母 ${letter}`}
            />
          ))}
        </View>

        <Text style={styles.scoreText}>答对: {progress} 题</Text>
      </ScrollView>
      <JuiceBurst burstKey={burstKey} color={colors.game.letterSequence} />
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
  sequenceRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: elementSpacing.relaxed,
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
