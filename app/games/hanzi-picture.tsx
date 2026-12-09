import { useEffect, useRef, useState } from 'react';
import { Alert, View, Text, StyleSheet, ScrollView, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, fontSizes, fontWeights, borderRadius, elementSpacing, spacing } from '@/theme';
import Header from '@/components/layout/Header';
import StageSelector from '@/components/game/StageSelector';
import TextChoiceCard from '@/components/game/TextChoiceCard';
import Mascot from '@/components/game/Mascot';
import StarBurst from '@/components/animations/StarBurst';
import { useJuice, useSound, useSpeech } from '@/hooks';
import { HANZI_PICTURABLE_TIERS, HANZI_STAGE_NAMES, shuffleHanzi, type HanziItem } from '@/data/hanzi';
import { UNLOCK_CORRECT_TARGET, useHanziProgressStore } from '@/stores/useHanziProgressStore';

const OPTION_GAP = elementSpacing.normal;

const MIMI_IDLE = require('../../assets/game-art/radical/cat.png');
const MIMI_JOY = require('../../assets/game-art/radical/cat-joy.png');
const MIMI_SAD = require('../../assets/game-art/radical/cat-sad.png');

interface PictureQuestion {
  stage: number;
  target: HanziItem;
  options: HanziItem[];
}

const createQuestion = (level: number, stage: number): PictureQuestion => {
  const pool = HANZI_PICTURABLE_TIERS[stage - 1];
  const optionCount = level <= 2 ? 3 : 4;
  const target = pool[Math.floor(Math.random() * pool.length)];
  const others = shuffleHanzi(pool.filter((item) => item.char !== target.char));
  return { stage, target, options: shuffleHanzi([target, ...others.slice(0, optionCount - 1)]) };
};

export default function HanziPictureGame() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { playClick } = useSound();
  const { speakText } = useSpeech();
  const { combo, burstKey, mood, celebrate, oops } = useJuice();
  const { activeStage, unlockedStage, stageCorrects, setActiveStage, recordCorrect } =
    useHanziProgressStore();

  const [level, setLevel] = useState(1);
  const [progress, setProgress] = useState(0);
  const [question, setQuestion] = useState<PictureQuestion>(() => createQuestion(1, activeStage));
  const [selected, setSelected] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const nextTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrongTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (question.stage !== activeStage) {
      setSelected(null);
      setLocked(false);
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
      celebrate();
      speakText(`答对啦！这是「${question.target.char}」字！`);
      nextTimer.current = setTimeout(() => {
        const newProgress = progress + 1;
        const newLevel = Math.floor(newProgress / 5) + 1;
        setProgress(newProgress);
        setLevel(newLevel);
        setQuestion(createQuestion(newLevel, activeStage));
        setSelected(null);
        setLocked(false);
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
      }, 1600);
    } else {
      oops();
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
        <View style={styles.mascotRow}>
          <Mascot
            image={MIMI_IDLE}
            joyImage={MIMI_JOY}
            sadImage={MIMI_SAD}
            mood={mood}
            size={76}
            borderColor={colors.game.hanziPicture}
          />
          <View style={styles.mascotBubble}>
            <Text style={styles.mascotName}>咪咪</Text>
            <Text style={styles.mascotLine}>看看图，这是什么字？</Text>
          </View>
        </View>

        <StageSelector
          unlockedStage={unlockedStage}
          activeStage={activeStage}
          color={colors.game.hanziPicture}
          onSelect={handleStageSelect}
        />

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

        {combo >= 2 && <Text style={styles.comboText}>🔥 连对 {combo} 题！</Text>}

        <Text style={styles.scoreText}>答对: {progress} 题</Text>
        {activeStage === unlockedStage && unlockedStage < HANZI_STAGE_NAMES.length && (
          <Text style={styles.stageTip}>
            {`本阶还差 ${Math.max(0, UNLOCK_CORRECT_TARGET - (stageCorrects[activeStage - 1] ?? 0))} 题解锁下一阶`}
          </Text>
        )}
      </ScrollView>
      {burstKey > 0 && (
        <View pointerEvents="none" style={styles.burstLayer}>
          <StarBurst key={burstKey} count={12} starSize={42} duration={900} color={colors.game.hanziPicture} />
        </View>
      )}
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
  mascotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  mascotBubble: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  mascotName: {
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.bold,
    color: colors.game.hanziPicture,
    marginBottom: 2,
  },
  mascotLine: {
    fontSize: fontSizes.body.medium,
    fontWeight: fontWeights.bold,
    color: colors.text.primary,
  },
  burstLayer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  comboText: {
    fontSize: fontSizes.body.medium,
    fontWeight: fontWeights.bold,
    color: colors.game.hanziPicture,
    textAlign: 'center',
    marginTop: spacing.md,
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
  stageTip: {
    fontSize: fontSizes.caption,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});
