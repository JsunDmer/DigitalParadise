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
import { useJuice, useSound, useSpeech } from '@/hooks';
import { HANZI_STAGE_NAMES, HANZI_TIERS, shuffleHanzi, type HanziItem } from '@/data/hanzi';
import { UNLOCK_CORRECT_TARGET, useHanziProgressStore } from '@/stores/useHanziProgressStore';

const BUBBLE_GAP = spacing.sm;

const getBubbleCountByLevel = (level: number): number =>
  level <= 2 ? 6 : level <= 4 ? 8 : 10;

interface HanziQuestion {
  stage: number;
  target: HanziItem;
  bubbles: HanziItem[];
}

const createQuestion = (level: number, stage: number): HanziQuestion => {
  const pool = HANZI_TIERS[stage - 1];
  const bubbleCount = getBubbleCountByLevel(level);
  const target = pool[Math.floor(Math.random() * pool.length)];
  const others = shuffleHanzi(pool.filter((item) => item.char !== target.char));
  return { stage, target, bubbles: shuffleHanzi([target, ...others.slice(0, bubbleCount - 1)]) };
};

export default function HanziListenGame() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { playClick } = useSound();
  const { speakText, soundEnabled } = useSpeech();
  const { combo, burstKey, mood, celebrate, oops } = useJuice();
  const { activeStage, unlockedStage, stageCorrects, setActiveStage, recordCorrect } =
    useHanziProgressStore();

  const [level, setLevel] = useState(1);
  const [progress, setProgress] = useState(0);
  const [question, setQuestion] = useState<HanziQuestion>(() => createQuestion(1, activeStage));
  const [wrongPick, setWrongPick] = useState<string | null>(null);
  const [correctPick, setCorrectPick] = useState<string | null>(null);
  const nextTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrongTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { target, bubbles } = question;
  const isCompleted = correctPick !== null;

  useEffect(() => {
    if (question.stage !== activeStage) {
      setWrongPick(null);
      setCorrectPick(null);
      setQuestion(createQuestion(level, activeStage));
    }
    // 依赖只需 activeStage：持久化恢复或切换阶段时重建题目
  }, [activeStage]);

  const handleStageSelect = (stage: number) => {
    if (stage === activeStage) return;
    playClick();
    setActiveStage(stage);
  };

  useEffect(
    () => () => {
      if (nextTimer.current) clearTimeout(nextTimer.current);
      if (wrongTimer.current) clearTimeout(wrongTimer.current);
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      speakText(`找出「${target.char}」字！`, 'zh-CN', {
        rate: 0.75,
        onDone: () => speakText(target.char, 'zh-CN', { rate: 0.55, pitch: 1.2 }),
      });
    }, 700);
    return () => clearTimeout(timer);
  }, [target, speakText]);

  const replay = () => {
    playClick();
    speakText(`找出「${target.char}」字！`, 'zh-CN', {
      rate: 0.75,
      onDone: () => speakText(target.char, 'zh-CN', { rate: 0.55, pitch: 1.2 }),
    });
  };

  const handleSelect = (item: HanziItem) => {
    if (isCompleted || wrongPick !== null) return;
    playClick();

    if (item.char === target.char) {
      setCorrectPick(item.char);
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
        setQuestion(createQuestion(newLevel, activeStage));
        setCorrectPick(null);
        const unlocked = recordCorrect(activeStage);
        if (unlocked) {
          Alert.alert(
            '🎉 太棒了！',
            `第 ${activeStage} 阶通关！已解锁第 ${unlocked} 阶「${HANZI_STAGE_NAMES[unlocked - 1]}字」`,
            [
              { text: '继续这一阶', style: 'cancel' },
              { text: '去下一阶', onPress: () => handleStageSelect(unlocked) },
            ]
          );
        }
      };
      if (soundEnabled) {
        speakText(`答对了！这就是「${target.char}」字！`, 'zh-CN', { onDone: advance });
      }
      nextTimer.current = setTimeout(advance, soundEnabled ? 4000 : 1500);
    } else {
      setWrongPick(item.char);
      oops();
      speakText(`再听一听，找出「${target.char}」字！`, 'zh-CN', { rate: 0.8 });
      wrongTimer.current = setTimeout(() => setWrongPick(null), 1800);
    }
  };

  const columns = width >= 700 ? 4 : 3;
  const contentWidth = Math.min(width, 760) - elementSpacing.normal * 2;
  const bubbleSize = Math.floor(
    Math.max(68, Math.min(96, (contentWidth - BUBBLE_GAP * (columns - 1)) / columns))
  );

  const getBubbleStyle = (char: string) => {
    if (correctPick === char) return [styles.bubble, styles.bubbleCorrect];
    if (wrongPick === char) return [styles.bubble, styles.bubbleWrong];
    return [styles.bubble];
  };

  const renderBubbles = () => {
    const rows: HanziItem[][] = [];
    for (let i = 0; i < bubbles.length; i += columns) {
      rows.push(bubbles.slice(i, i + columns));
    }
    return rows.map((row, rowIndex) => (
      <View key={rowIndex} style={[styles.bubbleRow, { gap: BUBBLE_GAP, marginBottom: BUBBLE_GAP }]}>
        {row.map((item) => (
          <TouchableOpacity
            key={item.char}
            style={[...getBubbleStyle(item.char), { width: bubbleSize, height: bubbleSize }]}
            onPress={() => handleSelect(item)}
            disabled={isCompleted || wrongPick !== null}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel={`汉字 ${item.char}`}
          >
            <Text
              style={[
                styles.bubbleChar,
                { fontSize: Math.round(bubbleSize * 0.42) },
                (correctPick === item.char || wrongPick === item.char) && styles.bubbleCharActive,
              ]}
            >
              {item.char}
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
          animal="cat"
          name="咪咪"
          line="听一听，点出我说的字"
          mood={mood}
          combo={combo}
          color={colors.game.hanziListen}
        />

        <StageSelector
          unlockedStage={unlockedStage}
          activeStage={activeStage}
          color={colors.game.hanziListen}
          onSelect={handleStageSelect}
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
          <Text style={styles.silentTip}>声音已关闭，请找出「{target.char}」字</Text>
        )}

        <View style={styles.bubblesGrid}>{renderBubbles()}</View>

        <Text style={styles.scoreText}>答对: {progress} 题</Text>
        {activeStage === unlockedStage && unlockedStage < HANZI_STAGE_NAMES.length && (
          <Text style={styles.stageTip}>
            {`本阶还差 ${Math.max(0, UNLOCK_CORRECT_TARGET - (stageCorrects[activeStage - 1] ?? 0))} 题解锁下一阶`}
          </Text>
        )}
      </ScrollView>
      <JuiceBurst burstKey={burstKey} color={colors.game.hanziListen} />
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
    backgroundColor: colors.game.hanziListen,
    borderRadius: borderRadius.circle,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    shadowColor: colors.game.hanziListen,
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
    color: colors.game.hanziListen,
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
  bubbleChar: { fontWeight: fontWeights.bold, color: colors.game.hanziListen },
  bubbleCharActive: { color: colors.surface },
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
