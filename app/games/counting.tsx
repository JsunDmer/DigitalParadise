import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, borderRadius, elementSpacing, spacing } from '@/theme';
import Header from '@/components/layout/Header';
import GameItem from '@/components/game/GameItem';
import MascotBar from '@/components/game/MascotBar';
import JuiceBurst from '@/components/animations/JuiceBurst';
import { useCountingGameStore, CountingItem } from '@/stores';
import { useJuice, useSound, useSpeech } from '@/hooks';

const GAME_ITEMS = ['🍎', '🍊', '🍋', '🍇', '🍓', '🌟', '🎈', '🎁', '🧸'];
const TABLET_BREAKPOINT = 600;

const pickRandomIcon = () => GAME_ITEMS[Math.floor(Math.random() * GAME_ITEMS.length)];
const getRandomTarget = () => Math.floor(Math.random() * 8) + 3;

export default function CountingGame() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const isTablet = Math.min(width, height) >= TABLET_BREAKPOINT;
  const targetNumberSize = Math.min(76, Math.max(48, Math.floor(Math.min(width, height) * 0.16)));
  const [itemIcon, setItemIcon] = useState('🍎');
  const { playClick } = useSound();
  const { speakNumber, speakText } = useSpeech();
  const { combo, burstKey, mood, celebrate } = useJuice();

  const {
    targetNumber,
    items,
    currentCount,
    isCompleted,
    initGame,
    clickItem,
    nextLevel,
  } = useCountingGameStore();

  useEffect(() => {
    const randomIcon = pickRandomIcon();
    setItemIcon(randomIcon);
    initGame(getRandomTarget(), randomIcon);
  }, [initGame]);

  useEffect(() => {
    if (!isCompleted) return;
    celebrate();
    speakText(`太棒了！你数到了${targetNumber}！`);
    const timer = setTimeout(() => {
      nextLevel();
      setItemIcon(pickRandomIcon());
    }, 1800);
    return () => clearTimeout(timer);
  }, [isCompleted, targetNumber, nextLevel, celebrate, speakText]);

  useEffect(() => {
    const timer = setTimeout(() => {
      speakText(`数到${targetNumber}，开始数吧！`);
    }, 800);
    return () => clearTimeout(timer);
  }, [targetNumber, speakText]);

  const handleBack = () => router.back();

  const itemsPerRow = Math.max(1, Math.min(isLandscape ? 6 : isTablet ? 5 : 4, targetNumber));
  const itemGap = spacing.sm;
  const maxContentWidth = Math.min(width, isTablet ? 900 : 760) - elementSpacing.normal * 2;
  const itemSize = Math.max(
    52,
    Math.floor(Math.min(96, (maxContentWidth - itemGap * (itemsPerRow - 1)) / itemsPerRow))
  );

  const renderItems = () => {
    const rows: CountingItem[][] = [];
    for (let i = 0; i < items.length; i += itemsPerRow) {
      rows.push(items.slice(i, i + itemsPerRow));
    }
    return rows.map((row, rowIndex) => (
      <View key={rowIndex} style={[styles.itemRow, { marginBottom: itemGap, gap: itemGap }]}>
        {row.map((item) => (
          <GameItem
            key={item.id}
            icon={itemIcon}
            size={itemSize}
            isClicked={item.isClicked}
            onPress={() => {
              playClick();
              clickItem(item.id);
              const currentNumber = items.filter((i) => i.isClicked || i.id === item.id).length;
              speakNumber(currentNumber);
            }}
            testID={`game-item-${item.id}`}
          />
        ))}
      </View>
    ));
  };

  const renderCounterBlocks = () => {
    const blocks = [];
    for (let i = 1; i <= targetNumber; i++) {
      const isClicked = i <= currentCount;
      blocks.push(
        <View key={i} style={[styles.counterBlock, isClicked && styles.counterBlockActive]}>
          <Text style={styles.counterNumber}>{i}</Text>
          {isClicked && <Text style={styles.counterCheck}>✓</Text>}
        </View>
      );
    }
    return blocks;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Header title="" showBack onBackPress={handleBack} />

      <MascotBar
        animal="bear"
        name="熊大力"
        line={`数到 ${targetNumber}，点一点开始数吧！`}
        mood={mood}
        combo={combo}
        color={colors.game.count}
        size={50}
        style={{ marginHorizontal: elementSpacing.normal, marginTop: spacing.xs }}
      />

      <View style={[styles.targetCard, isLandscape && styles.targetCardLandscape]}>
        <Text style={styles.targetLabel}>请 数 到</Text>
        <Text style={[styles.targetNumber, { fontSize: targetNumberSize, lineHeight: targetNumberSize + 8 }]}>
          {targetNumber}
        </Text>
        <Text style={styles.targetHint}>👆 点击{itemIcon}数一数！</Text>
      </View>

      <ScrollView style={styles.gameArea} contentContainerStyle={styles.gameAreaContent} showsVerticalScrollIndicator={false}>
        <View style={styles.itemsGrid}>{renderItems()}</View>
      </ScrollView>

      <View style={styles.counterArea}>
        <Text style={styles.counterLabel}>当前计数: {currentCount}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.counterBlocksContainer}>
          {renderCounterBlocks()}
        </ScrollView>
      </View>
      <JuiceBurst burstKey={burstKey} color={colors.game.count} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  targetCard: {
    width: '90%',
    maxWidth: 560,
    alignSelf: 'center',
    minHeight: 140,
    backgroundColor: colors.surface,
    marginVertical: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  targetCardLandscape: { minHeight: 110, paddingVertical: spacing.xs },
  targetLabel: { fontSize: 18, color: colors.text.secondary, marginBottom: 4 },
  targetNumber: { fontWeight: 'bold', color: colors.game.count },
  targetHint: { fontSize: 14, color: colors.text.secondary, marginTop: 4 },
  gameArea: { flex: 1, paddingHorizontal: elementSpacing.normal },
  gameAreaContent: { paddingVertical: spacing.sm, flexGrow: 1, justifyContent: 'center' },
  itemsGrid: { alignItems: 'center' },
  itemRow: { flexDirection: 'row', justifyContent: 'center' },
  counterArea: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    paddingHorizontal: elementSpacing.normal,
    paddingVertical: spacing.xs,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  counterLabel: { fontSize: 20, fontWeight: 'bold', color: colors.text.primary, marginBottom: 6, textAlign: 'center' },
  counterBlocksContainer: { flexDirection: 'row', gap: 6, paddingHorizontal: 8, paddingBottom: 4 },
  counterBlock: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBlockActive: { backgroundColor: colors.success },
  counterNumber: { fontSize: 20, fontWeight: 'bold', color: colors.text.primary },
  counterCheck: { position: 'absolute', bottom: 2, right: 2, fontSize: 12, color: colors.surface, fontWeight: 'bold' },
});
