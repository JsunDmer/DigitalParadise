import { useEffect } from 'react';
import { Alert, View, Text, StyleSheet, ScrollView, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, fontSizes, fontWeights, borderRadius, elementSpacing, spacing } from '@/theme';
import Header from '@/components/layout/Header';
import OptionCard from '@/components/game/OptionCard';
import StageSelector from '@/components/game/StageSelector';
import Mascot, { MASCOT_IMAGES } from '@/components/game/Mascot';
import JuiceBurst from '@/components/animations/JuiceBurst';
import {
  ADDITION_STAGE_NAMES,
  MATH_STAGE_COUNT,
  MATH_UNLOCK_CORRECT_TARGET,
  useAdditionGameStore,
  useMathStageProgress,
} from '@/stores';
import { useJuice, useSound, useSpeech } from '@/hooks';

const OPTION_GAP = elementSpacing.normal;

export default function AdditionGame() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { playClick } = useSound();
  const { speakText } = useSpeech();
  const { combo, burstKey, mood, celebrate, oops } = useJuice();
  const { activeStage, unlockedStage, stageCorrects, setActiveStage, recordCorrect } =
    useMathStageProgress('addition');

  const {
    stage,
    num1,
    num2,
    options,
    selectedAnswer,
    isCorrect,
    isCompleted,
    itemIcon1,
    initGame,
    selectAnswer,
    clearSelection,
  } = useAdditionGameStore();

  useEffect(() => initGame(activeStage), [initGame]);

  useEffect(() => {
    if (stage !== activeStage) {
      initGame(activeStage);
    }
    // 依赖只需 activeStage：持久化恢复或切换阶段时重建题目
  }, [activeStage]);

  const handleStageSelect = (nextStage: number) => {
    if (nextStage === activeStage) return;
    playClick();
    setActiveStage(nextStage);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      speakText(`${num1} 加 ${num2} 等于几？`);
    }, 800);
    return () => clearTimeout(timer);
  }, [num1, num2, speakText]);

  useEffect(() => {
    if (!isCompleted || !isCorrect) return;
    speakText(`太棒了！${num1}加${num2}等于${num1 + num2}！`);
    const timer = setTimeout(() => {
      initGame(activeStage);
      const unlocked = recordCorrect(activeStage);
      if (unlocked) {
        Alert.alert(
          '🎉 太棒了！',
          `第 ${activeStage} 阶通关！已解锁第 ${unlocked} 阶「${ADDITION_STAGE_NAMES[unlocked - 1]}」`,
          [
            { text: '继续这一阶', style: 'cancel' },
            { text: '去下一阶', onPress: () => handleStageSelect(unlocked) },
          ]
        );
      }
    }, 1800);
    return () => clearTimeout(timer);
  }, [isCompleted, isCorrect, num1, num2, activeStage, initGame, recordCorrect, speakText]);

  useEffect(() => {
    if (isCorrect !== false) return;
    const timer = setTimeout(() => clearSelection(), 700);
    return () => clearTimeout(timer);
  }, [isCorrect, clearSelection]);

  const handleBack = () => router.back();

  const handleSelect = (number: number) => {
    playClick();
    selectAnswer(number);
    if (number === num1 + num2) {
      celebrate();
    } else {
      oops();
    }
  };

  const renderItems = (count: number, icon: string) => {
    const items = [];
    for (let i = 0; i < count; i++) {
      items.push(<Text key={i} style={styles.itemIcon}>{icon}</Text>);
    }
    return items;
  };

  const optionsPerRow = 3;
  const answersWidth = Math.min(width, 760) - elementSpacing.normal * 2;
  const optionSize = Math.floor(
    Math.max(70, Math.min(110, (answersWidth - OPTION_GAP * (optionsPerRow - 1)) / optionsPerRow))
  );

  const renderOptions = () => {
    const rows: number[][] = [];
    for (let i = 0; i < options.length; i += optionsPerRow) {
      rows.push(options.slice(i, i + optionsPerRow));
    }
    return rows.map((row, rowIndex) => (
      <View key={rowIndex} style={[styles.optionRow, { gap: OPTION_GAP, marginBottom: OPTION_GAP }]}>
        {row.map((number) => (
          <OptionCard
            key={number}
            number={number}
            size={optionSize}
            isSelected={selectedAnswer === number}
            isCorrect={selectedAnswer === number && isCorrect === true}
            onPress={() => handleSelect(number)}
            disabled={isCompleted}
            testID={`option-card-${number}`}
          />
        ))}
      </View>
    ));
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Header title="" showBack onBackPress={handleBack} />
      <ScrollView style={styles.contentScroll} contentContainerStyle={styles.contentScrollContainer} showsVerticalScrollIndicator={false}>
        <StageSelector
          unlockedStage={unlockedStage}
          activeStage={activeStage}
          color={colors.game.addition}
          onSelect={handleStageSelect}
          stages={ADDITION_STAGE_NAMES}
        />

        <View style={styles.storyCard}>
          <Mascot
            image={MASCOT_IMAGES.bear.idle}
            joyImage={MASCOT_IMAGES.bear.joy}
            sadImage={MASCOT_IMAGES.bear.sad}
            mood={mood}
            size={46}
            borderColor={colors.surface}
          />
          <View style={styles.storyTextWrap}>
            <Text style={styles.storyText}>小明有 {num1} 个{itemIcon1}，又得到了 {num2} 个{itemIcon1}</Text>
            <View style={styles.storyQRow}>
              <Text style={styles.storyQuestion}>一共有多少个呢？</Text>
              {combo >= 2 && <Text style={styles.comboText}>🔥 连对 {combo}</Text>}
            </View>
          </View>
        </View>

        <View style={styles.groupsContainer}>
          <View style={styles.groupBox}>
            <Text style={styles.groupLabel}>第一组</Text>
            <View style={styles.groupItems}>{renderItems(num1, itemIcon1)}</View>
            <Text style={styles.groupCount}>{num1}</Text>
          </View>
          <Text style={styles.plusSign}>+</Text>
          <View style={styles.groupBox}>
            <Text style={styles.groupLabel}>第二组</Text>
            <View style={styles.groupItems}>{renderItems(num2, itemIcon1)}</View>
            <Text style={styles.groupCount}>{num2}</Text>
          </View>
        </View>

        <View style={styles.answersContainer}>{renderOptions()}</View>

        {activeStage === unlockedStage && unlockedStage < MATH_STAGE_COUNT && (
          <Text style={styles.stageTip}>
            {`本阶还差 ${Math.max(0, MATH_UNLOCK_CORRECT_TARGET - (stageCorrects?.[activeStage - 1] ?? 0))} 题解锁下一阶`}
          </Text>
        )}
      </ScrollView>
      <JuiceBurst burstKey={burstKey} color={colors.game.addition} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  contentScroll: { flex: 1 },
  contentScrollContainer: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    paddingBottom: elementSpacing.relaxed,
  },
  storyCard: {
    backgroundColor: colors.game.addition,
    marginHorizontal: elementSpacing.normal,
    marginTop: elementSpacing.tight,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    shadowColor: colors.game.addition,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  storyTextWrap: { flex: 1 },
  storyText: { fontSize: fontSizes.caption, color: colors.surface, lineHeight: 20, marginBottom: 2 },
  storyQRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  storyQuestion: { fontSize: fontSizes.body.small, fontWeight: fontWeights.bold, color: colors.surface },
  comboText: { fontSize: fontSizes.caption, fontWeight: fontWeights.bold, color: colors.surface },
  groupsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    marginHorizontal: elementSpacing.normal,
    marginTop: elementSpacing.tight,
  },
  groupBox: {
    flex: 1,
    maxWidth: 260,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.sm,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  groupLabel: { fontSize: fontSizes.caption, color: colors.text.secondary, marginBottom: elementSpacing.tight / 2 },
  groupItems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: elementSpacing.tight / 4,
    marginBottom: elementSpacing.tight / 2,
  },
  itemIcon: { fontSize: fontSizes.body.large },
  groupCount: { fontSize: fontSizes.body.large, fontWeight: fontWeights.bold, color: colors.game.addition },
  plusSign: { fontSize: fontSizes.title.small, fontWeight: fontWeights.bold, color: colors.game.addition },
  answersContainer: { paddingHorizontal: elementSpacing.normal, marginTop: elementSpacing.normal, alignItems: 'center' },
  optionRow: { flexDirection: 'row', justifyContent: 'center' },
  stageTip: {
    fontSize: fontSizes.caption,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});
