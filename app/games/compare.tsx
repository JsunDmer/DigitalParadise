import { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, fontSizes, fontWeights, borderRadius, elementSpacing, spacing } from '@/theme';
import Header from '@/components/layout/Header';
import MascotBar from '@/components/game/MascotBar';
import JuiceBurst from '@/components/animations/JuiceBurst';
import { useJuice, useSpeech } from '@/hooks';

const ITEM_ICONS = ['🍎', '🍊', '🍋', '🍇', '🍓', '⭐'];
const TABLET_BREAKPOINT = 700;

const generatePair = (): { left: number; right: number } => {
  const min = 1;
  const max = 10;
  const left = Math.floor(Math.random() * (max - min + 1)) + min;
  let right = Math.floor(Math.random() * (max - min + 1)) + min;
  while (right === left) {
    right = Math.floor(Math.random() * (max - min + 1)) + min;
  }
  return { left, right };
};

const renderItems = (count: number, icon: string) =>
  Array.from({ length: count }, (_, index) => (
    <Text key={index} style={styles.itemIcon}>{icon}</Text>
  ));

export default function CompareGame() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isTablet = width >= TABLET_BREAKPOINT;
  const [pair, setPair] = useState(generatePair);
  const [selectedSide, setSelectedSide] = useState<'left' | 'right' | null>(null);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [itemIcon, setItemIcon] = useState(() => ITEM_ICONS[Math.floor(Math.random() * ITEM_ICONS.length)]);
  const { combo, burstKey, mood, celebrate, oops } = useJuice();
  const { speakText } = useSpeech();
  const nextQuestionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const correctAnswer: 'left' | 'right' = pair.left > pair.right ? 'left' : 'right';

  useEffect(
    () => () => {
      if (nextQuestionTimer.current) clearTimeout(nextQuestionTimer.current);
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      speakText('哪边更多呢？数一数吧');
    }, 800);
    return () => clearTimeout(timer);
  }, [pair, speakText]);

  const handleSelect = useCallback(
    (side: 'left' | 'right') => {
      if (selectedSide !== null) return;
      setSelectedSide(side);

      const isAnswerCorrect = side === correctAnswer;
      if (isAnswerCorrect) {
        celebrate();
        setTotalCorrect((count) => count + 1);
        speakText('太棒了，答对了！');
      } else {
        oops();
        speakText(`再数一数，${correctAnswer === 'left' ? '左边' : '右边'}更多哦`);
      }

      nextQuestionTimer.current = setTimeout(
        () => {
          setPair(generatePair());
          setItemIcon(ITEM_ICONS[Math.floor(Math.random() * ITEM_ICONS.length)]);
          setSelectedSide(null);
        },
        isAnswerCorrect ? 1600 : 2600
      );
    },
    [selectedSide, correctAnswer, celebrate, oops, speakText]
  );

  const revealed = selectedSide !== null;

  const getSideStyle = (side: 'left' | 'right') => {
    if (!revealed) return [styles.sideCard, isTablet && styles.sideCardTablet];
    if (side === correctAnswer) return [styles.sideCard, isTablet && styles.sideCardTablet, styles.sideCorrect];
    if (side === selectedSide) return [styles.sideCard, isTablet && styles.sideCardTablet, styles.sideWrong];
    return [styles.sideCard, isTablet && styles.sideCardTablet];
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Header title="" showBack onBackPress={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <MascotBar
          animal="bear"
          name="熊大力"
          line="哪边物品更多？数一数吧！"
          mood={mood}
          combo={combo}
          color={colors.game.compare}
        />

        <View style={styles.sidesContainer}>
          <TouchableOpacity
            style={getSideStyle('left')}
            onPress={() => handleSelect('left')}
            disabled={revealed}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="选择左边"
          >
            <View style={styles.itemsRow}>{renderItems(pair.left, itemIcon)}</View>
            {revealed && <Text style={styles.numberText}>{pair.left}</Text>}
          </TouchableOpacity>

          <Text style={styles.vsText}>VS</Text>

          <TouchableOpacity
            style={getSideStyle('right')}
            onPress={() => handleSelect('right')}
            disabled={revealed}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="选择右边"
          >
            <View style={styles.itemsRow}>{renderItems(pair.right, itemIcon)}</View>
            {revealed && <Text style={styles.numberText}>{pair.right}</Text>}
          </TouchableOpacity>
        </View>

        <Text style={styles.scoreText}>答对: {totalCorrect} 题</Text>
      </ScrollView>
      <JuiceBurst burstKey={burstKey} color={colors.game.compare} />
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
  sidesContainer: {
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'center',
    gap: spacing.md,
  },
  sideCard: {
    flex: 1,
    minHeight: 180,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sideCardTablet: { minHeight: 240, padding: spacing.lg },
  sideCorrect: { backgroundColor: colors.success },
  sideWrong: { backgroundColor: colors.error },
  itemsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    marginBottom: elementSpacing.tight,
  },
  itemIcon: { fontSize: 22 },
  numberText: {
    fontSize: 32,
    fontWeight: fontWeights.bold,
    color: colors.text.primary,
  },
  vsText: {
    alignSelf: 'center',
    fontSize: fontSizes.body.large,
    fontWeight: fontWeights.bold,
    color: colors.text.secondary,
  },
  scoreText: {
    fontSize: fontSizes.body.large,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
