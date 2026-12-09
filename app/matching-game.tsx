import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, withSequence, withTiming, useSharedValue } from 'react-native-reanimated';
import Header from '@/components/layout/Header';
import NumberCard from '@/components/game/NumberCard';
import Mascot from '@/components/game/Mascot';
import { MASCOT_IMAGES } from '@/components/game/MascotBar';
import CompletionModal from '@/components/game/CompletionModal';
import JuiceBurst from '@/components/animations/JuiceBurst';
import { useMatchingGameStore } from '@/stores';
import { useJuice, useSound, useSpeech } from '@/hooks';
import { colors, layout, spacing, borderRadius, fontSizes, fontWeights } from '@/theme';

const CARD_GAP = 12;
const GRID_PADDING = 16;
// header + hint 区 + 安全区的近似占位
const HEADER_ALLOWANCE = 280;
const TABLET_BREAKPOINT = 600;

const calculateCardDimensions = (width: number, height: number, cardCount: number) => {
  const isLandscape = width > height;
  const isTablet = Math.min(width, height) >= TABLET_BREAKPOINT;
  const columns = isLandscape ? (isTablet ? 10 : 8) : (isTablet ? 6 : 4);
  const rows = Math.max(1, Math.ceil(cardCount / columns));
  const availableWidth = width - GRID_PADDING * 2 - CARD_GAP * (columns - 1);
  const availableHeight = height - HEADER_ALLOWANCE - CARD_GAP * (rows - 1);
  const widthBased = availableWidth / columns;
  const heightBased = availableHeight / rows / 1.2;
  const cardSize = Math.max(56, Math.min(widthBased, heightBased));
  return { cardSize, columns };
};

function ShakingCard({ children, isShaking }: { children: React.ReactNode; isShaking: boolean }) {
  const translateX = useSharedValue(0);
  useEffect(() => {
    if (isShaking) {
      translateX.value = withSequence(withTiming(-10, { duration: 100 }), withTiming(10, { duration: 100 }), withTiming(-10, { duration: 100 }), withTiming(10, { duration: 100 }), withTiming(0, { duration: 100 }));
    }
  }, [isShaking, translateX]);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ translateX: translateX.value }] }));
  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
}

export default function MatchingGameScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const [lastMatchedCount, setLastMatchedCount] = useState(0);
  const { playClick } = useSound();
  const { speakNumber, speakText } = useSpeech();
  const { burstKey, mood, celebrate } = useJuice();

  const { cards, matchedPairs, totalPairs, isCompleted, lastMatchedNumber, initializeGame, flipCard, resetGame } = useMatchingGameStore();
  const { cardSize } = useMemo(
    () => calculateCardDimensions(width, height, totalPairs * 2),
    [width, height, totalPairs]
  );

  useEffect(() => initializeGame(), [initializeGame]);

  useEffect(() => {
    if (matchedPairs > lastMatchedCount) {
      celebrate();
      if (lastMatchedNumber !== null) speakNumber(lastMatchedNumber);
      setLastMatchedCount(matchedPairs);
    }
    if (isCompleted) speakText('太棒了！你完成了所有配对！');
  }, [matchedPairs, isCompleted, lastMatchedCount, celebrate, speakNumber, speakText, lastMatchedNumber]);

  const handleBackPress = () => router.back();
  const handleCardPress = (cardId: number) => { playClick(); flipCard(cardId); };
  const handleRestart = () => {
    setLastMatchedCount(0);
    resetGame();
  };
  const remainingPairs = totalPairs - matchedPairs;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Header title="" showBack onBackPress={handleBackPress} />
      <View style={[styles.hintArea, isLandscape && styles.hintAreaLandscape]}>
        <Mascot
          image={MASCOT_IMAGES.bear.idle}
          joyImage={MASCOT_IMAGES.bear.joy}
          sadImage={MASCOT_IMAGES.bear.sad}
          mood={mood}
          size={isLandscape ? 40 : 52}
          borderColor={colors.game.match}
        />
        <View style={styles.hintTextWrap}>
          <Text style={styles.hintTitle}>找到相同的数字！</Text>
          <Text style={styles.hintSubtitle}>剩余: {remainingPairs} 对</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.gridContainer} showsVerticalScrollIndicator={false}>
        <View style={[styles.grid, { columnGap: CARD_GAP, rowGap: CARD_GAP }]}>
          {cards.map((card) => (
            <ShakingCard key={card.id} isShaking={card.isShaking}>
              <NumberCard
                number={card.number}
                isClicked={card.isFlipped}
                isMatched={card.isMatched}
                onPress={() => handleCardPress(card.id)}
                disabled={card.isMatched}
                fontSize={Math.round(cardSize * 0.52)}
                style={{ width: cardSize, height: cardSize * 1.2 }}
              />
            </ShakingCard>
          ))}
        </View>
      </ScrollView>

      <CompletionModal
        visible={isCompleted}
        title="太棒了！"
        description="你完成了所有配对！"
        buttonText="再来一次"
        onClose={handleRestart}
        onContinue={handleRestart}
      />
      <JuiceBurst burstKey={burstKey} color={colors.game.match} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  hintArea: {
    height: layout.hintArea,
    backgroundColor: colors.surface,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    borderRadius: borderRadius.xxl,
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  hintTextWrap: {
    alignItems: 'flex-start',
  },
  hintAreaLandscape: { height: 84, marginTop: spacing.sm },
  hintTitle: {
    fontSize: fontSizes.body.large,
    fontWeight: fontWeights.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  hintSubtitle: {
    fontSize: fontSizes.body.medium,
    color: colors.game.match,
    fontWeight: fontWeights.medium,
  },
  gridContainer: { flexGrow: 1, paddingHorizontal: GRID_PADDING, paddingVertical: spacing.md, justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' },
});
