import { useEffect, useRef, useState } from 'react';
import {
  Alert,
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
import StageSelector from '@/components/game/StageSelector';
import MascotBar from '@/components/game/MascotBar';
import JuiceBurst from '@/components/animations/JuiceBurst';
import { MATH_STAGE_COUNT, MATH_UNLOCK_CORRECT_TARGET, useMathStageProgress } from '@/stores';
import { useJuice, useSound, useSpeech } from '@/hooks';

const BUBBLE_GAP = spacing.sm;

export const LISTEN_STAGE_NAMES = ['6以内', '8以内', '10以内', '12以内'];

const getConfigByStage = (stage: number): { poolMax: number; bubbleCount: number } => {
  if (stage <= 1) return { poolMax: 6, bubbleCount: 6 };
  if (stage <= 2) return { poolMax: 8, bubbleCount: 8 };
  if (stage <= 3) return { poolMax: 10, bubbleCount: 10 };
  return { poolMax: 12, bubbleCount: 12 };
};

const shuffle = <T,>(list: T[]): T[] => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

interface ListenQuestion {
  stage: number;
  target: number;
  bubbles: number[];
}

const createQuestion = (stage: number): ListenQuestion => {
  const { poolMax, bubbleCount } = getConfigByStage(stage);
  const pool = Array.from({ length: poolMax }, (_, index) => index + 1);
  const target = pool[Math.floor(Math.random() * pool.length)];
  const others = shuffle(pool.filter((number) => number !== target));
  const bubbles = shuffle([target, ...others.slice(0, bubbleCount - 1)]);
  return { stage, target, bubbles };
};

export default function ListenFindGame() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { playClick } = useSound();
  const { speakText, soundEnabled } = useSpeech();
  const { combo, burstKey, mood, celebrate, oops } = useJuice();
  const { activeStage, unlockedStage, stageCorrects, setActiveStage, recordCorrect } =
    useMathStageProgress('listen');

  const [progress, setProgress] = useState(0);
  const [question, setQuestion] = useState<ListenQuestion>(() => createQuestion(activeStage));
  const [wrongPick, setWrongPick] = useState<number | null>(null);
  const [correctPick, setCorrectPick] = useState<number | null>(null);
  const nextTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrongTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { target, bubbles } = question;
  const isCompleted = correctPick !== null;

  const handleStageSelect = (stage: number) => {
    if (stage === activeStage) return;
    playClick();
    setActiveStage(stage);
  };

  useEffect(() => {
    if (question.stage !== activeStage) {
      if (nextTimer.current) {
        clearTimeout(nextTimer.current);
        nextTimer.current = null;
      }
      if (wrongTimer.current) {
        clearTimeout(wrongTimer.current);
        wrongTimer.current = null;
      }
      setWrongPick(null);
      setCorrectPick(null);
      setQuestion(createQuestion(activeStage));
    }
    // 依赖只需 activeStage：持久化恢复或切换阶段时重建题目
  }, [activeStage]);

  useEffect(
    () => () => {
      if (nextTimer.current) clearTimeout(nextTimer.current);
      if (wrongTimer.current) clearTimeout(wrongTimer.current);
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      speakText(`找出 ${target}！`);
    }, 700);
    return () => clearTimeout(timer);
  }, [target, speakText]);

  const replay = () => {
    playClick();
    speakText(`找出 ${target}！`);
  };

  const handleSelect = (number: number) => {
    if (isCompleted || wrongPick !== null) return;
    playClick();

    if (number === target) {
      setCorrectPick(number);
      celebrate();
      let advanced = false;
      const advance = () => {
        if (advanced) return;
        advanced = true;
        if (nextTimer.current) {
          clearTimeout(nextTimer.current);
          nextTimer.current = null;
        }
        setProgress((count) => count + 1);
        setCorrectPick(null);
        setQuestion(createQuestion(activeStage));
        const unlocked = recordCorrect(activeStage);
        if (unlocked) {
          Alert.alert(
            '🎉 太棒了！',
            `第 ${activeStage} 阶通关！已解锁第 ${unlocked} 阶「${LISTEN_STAGE_NAMES[unlocked - 1]}」`,
            [
              { text: '继续这一阶', style: 'cancel' },
              { text: '去下一阶', onPress: () => handleStageSelect(unlocked) },
            ]
          );
        }
      };
      if (soundEnabled) {
        speakText(`答对了！这就是 ${target}！`, 'zh-CN', { onDone: advance });
      }
      nextTimer.current = setTimeout(advance, soundEnabled ? 4000 : 1500);
    } else {
      setWrongPick(number);
      oops();
      speakText(`再听一听，找出 ${target}！`);
      wrongTimer.current = setTimeout(() => setWrongPick(null), 1600);
    }
  };

  const columns = width >= 700 ? 4 : 3;
  const contentWidth = Math.min(width, 760) - elementSpacing.normal * 2;
  const bubbleSize = Math.floor(
    Math.max(68, Math.min(96, (contentWidth - BUBBLE_GAP * (columns - 1)) / columns))
  );

  const getBubbleStyle = (number: number) => {
    if (correctPick === number) return [styles.bubble, styles.bubbleCorrect];
    if (wrongPick === number) return [styles.bubble, styles.bubbleWrong];
    return [styles.bubble];
  };

  const renderBubbles = () => {
    const rows: number[][] = [];
    for (let i = 0; i < bubbles.length; i += columns) {
      rows.push(bubbles.slice(i, i + columns));
    }
    return rows.map((row, rowIndex) => (
      <View key={rowIndex} style={[styles.bubbleRow, { gap: BUBBLE_GAP, marginBottom: BUBBLE_GAP }]}>
        {row.map((number) => (
          <TouchableOpacity
            key={number}
            style={[...getBubbleStyle(number), { width: bubbleSize, height: bubbleSize }]}
            onPress={() => handleSelect(number)}
            disabled={isCompleted || wrongPick !== null}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel={`数字 ${number}`}
          >
            <Text
              style={[
                styles.bubbleNumber,
                { fontSize: Math.round(bubbleSize * 0.42) },
                (correctPick === number || wrongPick === number) && styles.bubbleNumberActive,
              ]}
            >
              {number}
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
          animal="bear"
          name="熊大力"
          line="听一听，点出我说的数字"
          mood={mood}
          combo={combo}
          color={colors.game.listen}
        />

        <StageSelector
          unlockedStage={unlockedStage}
          activeStage={activeStage}
          color={colors.game.listen}
          onSelect={handleStageSelect}
          stages={LISTEN_STAGE_NAMES}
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
          <Text style={styles.silentTip}>声音已关闭，请找出 {target}</Text>
        )}

        <View style={styles.bubblesGrid}>{renderBubbles()}</View>

        <Text style={styles.scoreText}>答对: {progress} 题</Text>
        {activeStage === unlockedStage && unlockedStage < MATH_STAGE_COUNT && (
          <Text style={styles.stageTip}>
            {`本阶还差 ${Math.max(0, MATH_UNLOCK_CORRECT_TARGET - (stageCorrects?.[activeStage - 1] ?? 0))} 题解锁下一阶`}
          </Text>
        )}
      </ScrollView>
      <JuiceBurst burstKey={burstKey} color={colors.game.listen} />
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
    backgroundColor: colors.game.listen,
    borderRadius: borderRadius.circle,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    shadowColor: colors.game.listen,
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
    color: colors.game.listen,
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
  bubbleNumber: { fontWeight: fontWeights.bold, color: colors.game.listen },
  bubbleNumberActive: { color: colors.surface },
  scoreText: {
    fontSize: fontSizes.body.large,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
  stageTip: {
    fontSize: fontSizes.caption,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});
