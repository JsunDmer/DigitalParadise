import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, fontSizes, fontWeights, borderRadius, elementSpacing, spacing } from '@/theme';
import Header from '@/components/layout/Header';
import TextChoiceCard from '@/components/game/TextChoiceCard';
import { useSound, useSpeech } from '@/hooks';
import { HANZI_PICTURABLE, shuffleHanzi, type HanziItem } from '@/data/hanzi';

const OPTION_GAP = elementSpacing.normal;

const POOL_SIZES = [12, 24, 40, 60, HANZI_PICTURABLE.length];

const getConfigByLevel = (level: number): { pool: HanziItem[]; optionCount: number } => {
  const poolSize = POOL_SIZES[Math.min(level - 1, POOL_SIZES.length - 1)];
  const optionCount = level <= 2 ? 3 : 4;
  return { pool: HANZI_PICTURABLE.slice(0, poolSize), optionCount };
};

interface PictureQuestion {
  target: HanziItem;
  options: HanziItem[];
}

const createQuestion = (level: number): PictureQuestion => {
  const { pool, optionCount } = getConfigByLevel(level);
  const target = pool[Math.floor(Math.random() * pool.length)];
  const others = shuffleHanzi(pool.filter((item) => item.char !== target.char));
  return { target, options: shuffleHanzi([target, ...others.slice(0, optionCount - 1)]) };
};

export default function HanziPictureGame() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { playClick, playSuccess, playError } = useSound();
  const { speakText } = useSpeech();

  const [level, setLevel] = useState(1);
  const [progress, setProgress] = useState(0);
  const [question, setQuestion] = useState<PictureQuestion>(() => createQuestion(1));
  const [selected, setSelected] = useState<string | null>(null);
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
    const timer = setTimeout(() => {
      speakText('看看图，这是什么字？');
    }, 600);
    return () => clearTimeout(timer);
  }, [question, speakText]);

  const handleSelect = (item: HanziItem) => {
    if (locked || selected !== null) return;
    playClick();
    setSelected(item.char);

    if (item.char === question.target.char) {
      setLocked(true);
      playSuccess();
      speakText(`答对啦！这是「${question.target.char}」字！`);
      nextTimer.current = setTimeout(() => {
        const newProgress = progress + 1;
        const newLevel = Math.floor(newProgress / 5) + 1;
        setProgress(newProgress);
        setLevel(newLevel);
        setQuestion(createQuestion(newLevel));
        setSelected(null);
        setLocked(false);
      }, 1600);
    } else {
      playError();
      speakText('再想一想哦');
      wrongTimer.current = setTimeout(() => setSelected(null), 700);
    }
  };

  const optionSize = Math.floor(
    Math.max(72, Math.min(104, (Math.min(width, 760) - elementSpacing.normal * 2 - OPTION_GAP * 3) / 4))
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Header title="" showBack onBackPress={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.questionText}>看看图，这是什么字？</Text>

        <View style={styles.pictureCard}>
          <Text style={styles.pictureEmoji}>{question.target.emoji}</Text>
        </View>

        <View style={styles.optionsRow}>
          {question.options.map((item) => (
            <TextChoiceCard
              key={item.char}
              text={item.char}
              size={optionSize}
              isSelected={selected === item.char}
              isCorrect={selected === item.char && item.char === question.target.char}
              onPress={() => handleSelect(item)}
              disabled={locked}
              color={colors.game.hanziPicture}
              testID={`hanzi-option-${item.char}`}
              accessibilityLabel={`汉字 ${item.char}`}
            />
          ))}
        </View>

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
  pictureCard: {
    alignSelf: 'center',
    width: 220,
    height: 220,
    borderRadius: borderRadius.xxl,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.game.hanziPicture,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  pictureEmoji: { fontSize: 110 },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: OPTION_GAP,
    marginTop: elementSpacing.relaxed,
  },
  scoreText: {
    fontSize: fontSizes.body.large,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
