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
import {
  colors,
  fontSizes,
  fontWeights,
  borderRadius,
  elementSpacing,
  lighten,
  spacing,
} from '@/theme';
import Header from '@/components/layout/Header';
import StageSelector from '@/components/game/StageSelector';
import Mascot from '@/components/game/Mascot';
import { MASCOT_IMAGES, type MascotAnimal } from '@/components/game/MascotBar';
import JuiceBurst from '@/components/animations/JuiceBurst';
import { useJuice, useSound, useSpeech } from '@/hooks';
import {
  RADICAL_MEANINGS,
  RADICAL_SOUNDS,
  RADICAL_STAGES,
  RADICAL_STAGE_NAMES,
  blankWord,
  findRadicalChar,
  type RadicalChar,
} from '@/data/radical';
import { UNLOCK_CORRECT_TARGET, useHanziProgressStore } from '@/stores/useHanziProgressStore';

const TILE_GAP = spacing.sm;
const ACCENT_MEANING = '#4A90E2';
const ACCENT_SOUND = '#F5A623';

const pickTarget = (stageIndex: number, excludeChar?: string): RadicalChar => {
  const pool = RADICAL_STAGES[stageIndex - 1].targets;
  const candidates = pool.filter((item) => item.char !== excludeChar);
  return candidates[Math.floor(Math.random() * candidates.length)];
};

const orderLine = (order: RadicalChar, animalName: string): string => {
  const sound = RADICAL_SOUNDS[order.soundId];
  return `${animalName}要一个${order.word}的「${order.char}」字。读音像「${sound.glyph}」——${sound.spoken}。`;
};

type ResolvedState =
  | null
  | { type: 'right' }
  | { type: 'wrong'; madeChar: string }
  | { type: 'none' };

export default function HanziRadicalGame() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { playClick } = useSound();
  const { speakText, stopSpeaking, soundEnabled } = useSpeech();
  const { combo, burstKey, mood, celebrate, oops } = useJuice();
  const { activeStage, unlockedStage, stageCorrects, setActiveStage, recordCorrect } =
    useHanziProgressStore();

  const [order, setOrder] = useState<RadicalChar>(() => pickTarget(activeStage));
  const [slotMeaning, setSlotMeaning] = useState<string | null>(null);
  const [slotSound, setSlotSound] = useState<string | null>(null);
  const [resolved, setResolved] = useState<ResolvedState>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const nextTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skipRef = useRef<(() => void) | null>(null);
  const spokenStageRef = useRef<number | null>(null);

  const stageIndex = Math.min(activeStage, RADICAL_STAGES.length);
  const stage = RADICAL_STAGES[stageIndex - 1];
  const sound = RADICAL_SOUNDS[order.soundId];
  const isResolved = resolved !== null;

  useEffect(
    () => () => {
      if (nextTimer.current) clearTimeout(nextTimer.current);
      if (resetTimer.current) clearTimeout(resetTimer.current);
      stopSpeaking();
    },
    [stopSpeaking]
  );

  useEffect(() => {
    const isNewStage = spokenStageRef.current !== stageIndex;
    spokenStageRef.current = stageIndex;
    const timer = setTimeout(() => {
      if (!soundEnabled) return;
      const line = orderLine(order, stage.animal.name);
      if (isNewStage) {
        speakText(`${stage.name}！${stage.tip}`, 'zh-CN', {
          rate: 0.85,
          onDone: () => speakText(line, 'zh-CN', { rate: 0.75 }),
        });
      } else {
        speakText(line, 'zh-CN', { rate: 0.75 });
      }
    }, 600);
    return () => clearTimeout(timer);
    // 订单变化时播报；阶段变化时先讲一句本阶规则
  }, [order, stageIndex]);

  const clearTimers = () => {
    if (nextTimer.current) {
      clearTimeout(nextTimer.current);
      nextTimer.current = null;
    }
    if (resetTimer.current) {
      clearTimeout(resetTimer.current);
      resetTimer.current = null;
    }
  };

  const replay = () => {
    playClick();
    speakText(orderLine(order, stage.animal.name), 'zh-CN', { rate: 0.75 });
  };

  const resetPick = () => {
    playClick();
    setSlotMeaning(null);
    setSlotSound(null);
    setResolved(null);
    setFeedback(null);
    skipRef.current = null;
  };

  const handleStageSelect = (stageNumber: number) => {
    if (stageNumber === activeStage) return;
    clearTimers();
    playClick();
    setActiveStage(stageNumber);
    setSlotMeaning(null);
    setSlotSound(null);
    setResolved(null);
    setFeedback(null);
    skipRef.current = null;
    setOrder(pickTarget(stageNumber));
  };

  const advanceOrder = (finished: RadicalChar, stageNumber: number) => {
    const unlocked = recordCorrect(stageNumber);
    setOrder(pickTarget(stageNumber, finished.char));
    setSlotMeaning(null);
    setSlotSound(null);
    setResolved(null);
    setFeedback(null);
    skipRef.current = null;
    setProgress((value) => value + 1);
    if (unlocked) {
      Alert.alert('🎉 太棒了！', `第 ${stageNumber} 阶通关！已解锁第 ${unlocked} 阶，去试试吧！`, [
        { text: '继续这一阶', style: 'cancel' },
        { text: '去下一阶', onPress: () => handleStageSelect(unlocked) },
      ]);
    }
  };

  const tryCompose = (meaningId: string | null, soundId: string | null) => {
    if (!meaningId || !soundId) return;

    const made = findRadicalChar(meaningId, soundId);
    const currentOrder = order;
    const currentStage = stageIndex;

    if (made && made.char === currentOrder.char) {
      setResolved({ type: 'right' });
      celebrate();
      const meaning = RADICAL_MEANINGS[meaningId];
      const soundPart = RADICAL_SOUNDS[soundId];
      const line = `对啦！${meaning.glyph}加${soundPart.glyph}，就是「${currentOrder.char}」——${currentOrder.word}的${currentOrder.char}！`;
      setFeedback(line);
      let advanced = false;
      const advance = () => {
        if (advanced) return;
        advanced = true;
        clearTimers();
        advanceOrder(currentOrder, currentStage);
      };
      skipRef.current = advance;
      if (soundEnabled) {
        speakText(line, 'zh-CN', { rate: 0.8, onDone: advance });
      }
      nextTimer.current = setTimeout(advance, soundEnabled ? 5600 : 1600);
      return;
    }

    oops();
    let dismiss = () => {};
    if (made) {
      setResolved({ type: 'wrong', madeChar: made.char });
      const line = `这是「${made.char}」——${made.word}的${made.char}，我们要的是「${currentOrder.char}」哦。`;
      setFeedback(line);
      dismiss = () => {
        clearTimers();
        skipRef.current = null;
        setSlotMeaning(null);
        setSlotSound(null);
        setResolved(null);
        setFeedback(null);
      };
      if (soundEnabled) {
        speakText(line, 'zh-CN', { rate: 0.8, onDone: dismiss });
      }
      resetTimer.current = setTimeout(dismiss, soundEnabled ? 4200 : 2400);
    } else {
      setResolved({ type: 'none' });
      const line = '这两个部件拼不出小店的字，再试试吧。';
      setFeedback(line);
      dismiss = () => {
        clearTimers();
        skipRef.current = null;
        setSlotMeaning(null);
        setSlotSound(null);
        setResolved(null);
        setFeedback(null);
      };
      if (soundEnabled) {
        speakText(line, 'zh-CN', { rate: 0.85, onDone: dismiss });
      }
      resetTimer.current = setTimeout(dismiss, soundEnabled ? 3600 : 2000);
    }
    skipRef.current = dismiss;
  };

  const pickMeaning = (meaningId: string) => {
    if (isResolved) return;
    playClick();
    setSlotMeaning(meaningId);
    const part = RADICAL_MEANINGS[meaningId];
    speakText(`${part.name}，${part.hint}。`, 'zh-CN', { rate: 0.8 });
    tryCompose(meaningId, slotSound);
  };

  const pickSound = (soundId: string) => {
    if (isResolved) return;
    playClick();
    setSlotSound(soundId);
    const part = RADICAL_SOUNDS[soundId];
    speakText(`${part.glyph}，${part.spoken}。`, 'zh-CN', { rate: 0.8 });
    tryCompose(slotMeaning, soundId);
  };

  const handleComposePress = () => {
    if (!isResolved) return;
    skipRef.current?.();
  };

  const contentWidth = Math.min(width, 760) - elementSpacing.normal * 2;
  const maxRackCount = Math.max(stage.meaningIds.length, stage.soundIds.length);
  const tileSize = Math.floor(
    Math.max(58, Math.min(88, (contentWidth - spacing.md * 2 - TILE_GAP * (maxRackCount - 1)) / maxRackCount))
  );

  const resultGlyph =
    resolved?.type === 'right'
      ? order.char
      : resolved?.type === 'wrong'
        ? resolved.madeChar
        : isResolved
          ? '？'
          : '';

  const renderSlot = (glyph: string | undefined, accent: string, label: string, onClear?: () => void) => (
    <TouchableOpacity
      style={[styles.slot, glyph ? { borderColor: accent, backgroundColor: lighten(accent, 0.9) } : null]}
      onPress={onClear}
      disabled={!glyph || isResolved}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={glyph ? `清空${label}部件` : `${label}部件空位`}
    >
      <Text style={[styles.slotGlyph, glyph ? { color: accent } : styles.slotPlaceholder]}>
        {glyph ?? ' '}
      </Text>
      {!glyph && <Text style={styles.slotHint}>{label}</Text>}
    </TouchableOpacity>
  );

  const renderMeaningTile = (meaningId: string) => {
    const part = RADICAL_MEANINGS[meaningId];
    const selected = slotMeaning === meaningId;
    return (
      <TouchableOpacity
        key={meaningId}
        style={[
          styles.tile,
          { width: tileSize, height: tileSize },
          selected && { borderColor: ACCENT_MEANING, backgroundColor: lighten(ACCENT_MEANING, 0.88) },
        ]}
        onPress={() => pickMeaning(meaningId)}
        disabled={isResolved}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel={`意思部件 ${part.name}，${part.hint}`}
      >
        <Text style={[styles.tileGlyph, { fontSize: Math.round(tileSize * 0.42) }]}>{part.glyph}</Text>
        <Text style={styles.tileEmoji}>{part.emoji}</Text>
      </TouchableOpacity>
    );
  };

  const renderSoundTile = (soundId: string) => {
    const part = RADICAL_SOUNDS[soundId];
    const selected = slotSound === soundId;
    return (
      <TouchableOpacity
        key={soundId}
        style={[
          styles.tile,
          { width: tileSize, height: tileSize },
          selected && { borderColor: ACCENT_SOUND, backgroundColor: lighten(ACCENT_SOUND, 0.85) },
        ]}
        onPress={() => pickSound(soundId)}
        disabled={isResolved}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel={`声音部件 ${part.glyph}，读 ${part.pinyin}`}
      >
        <Text style={[styles.tileGlyph, { fontSize: Math.round(tileSize * 0.42) }]}>{part.glyph}</Text>
        <Text style={styles.tilePinyin}>{part.pinyin}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Header title="" showBack onBackPress={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.questionText}>听意思，找读音，拼出招牌字！</Text>

        <StageSelector
          unlockedStage={unlockedStage}
          activeStage={activeStage}
          color={colors.game.hanziRadical}
          onSelect={handleStageSelect}
          stages={RADICAL_STAGE_NAMES}
        />

        <View style={styles.orderCard}>
          <Mascot
            image={MASCOT_IMAGES[stage.animal.id as MascotAnimal].idle}
            joyImage={MASCOT_IMAGES[stage.animal.id as MascotAnimal].joy}
            sadImage={MASCOT_IMAGES[stage.animal.id as MascotAnimal].sad}
            mood={mood}
            size={96}
            borderColor={colors.game.hanziRadical}
          />
          <View style={styles.orderBubble}>
            <View style={styles.orderNameRow}>
              <Text style={styles.orderName}>{stage.animal.name}要一块招牌</Text>
              {combo >= 2 && <Text style={styles.comboText}>🔥 连对 {combo}</Text>}
            </View>
            <View style={styles.orderWordRow}>
              <Text style={styles.orderWord}>{blankWord(order.word, order.char)}</Text>
              <View style={styles.pinyinChip}>
                <Text style={styles.pinyinText}>{order.pinyin}</Text>
              </View>
            </View>
            <Text style={styles.orderHint}>读音像「{sound.glyph}」——{sound.spoken}</Text>
            <TouchableOpacity
              style={styles.replayButton}
              onPress={replay}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="再听一遍订单"
            >
              <Text style={styles.replayText}>🔊 再听一遍</Text>
            </TouchableOpacity>
          </View>
        </View>

        {!soundEnabled && (
          <Text style={styles.silentTip}>
            {`小提示：${order.word}的「${order.char}」，读音像「${sound.glyph}」`}
          </Text>
        )}

        <TouchableOpacity
          style={styles.composeCard}
          onPress={handleComposePress}
          disabled={!isResolved}
          activeOpacity={0.9}
          accessibilityRole="button"
          accessibilityLabel={resolved?.type === 'right' ? '挂上招牌，继续下一单' : '继续'}
        >
          <View style={styles.slotsRow}>
            {renderSlot(
              slotMeaning ? RADICAL_MEANINGS[slotMeaning].glyph : undefined,
              ACCENT_MEANING,
              '意思',
              () => {
                playClick();
                setSlotMeaning(null);
                setFeedback(null);
              }
            )}
            <Text style={styles.operator}>＋</Text>
            {renderSlot(
              slotSound ? RADICAL_SOUNDS[slotSound].glyph : undefined,
              ACCENT_SOUND,
              '声音',
              () => {
                playClick();
                setSlotSound(null);
                setFeedback(null);
              }
            )}
            <Text style={styles.operator}>=</Text>
            <View
              style={[
                styles.resultSlot,
                resolved?.type === 'right' && styles.resultSlotRight,
                (resolved?.type === 'wrong' || resolved?.type === 'none') && styles.resultSlotWrong,
              ]}
            >
              <Text
                style={[
                  styles.resultGlyph,
                  resolved?.type === 'right' && styles.resultGlyphRight,
                  (resolved?.type === 'wrong' || resolved?.type === 'none') && styles.resultGlyphWrong,
                ]}
              >
                {resultGlyph || '？'}
              </Text>
              {resolved?.type === 'right' && <Text style={styles.resultEmoji}>⭐</Text>}
            </View>
          </View>
          {(slotMeaning || slotSound) && !isResolved ? (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={resetPick}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="重选部件"
            >
              <Text style={styles.clearText}>🧽 重选</Text>
            </TouchableOpacity>
          ) : null}
        </TouchableOpacity>

        <Text style={[styles.feedbackText, resolved?.type === 'right' && styles.feedbackRight]}>
          {feedback ?? ' '}
        </Text>

        <View style={styles.rackBlock}>
          <View style={styles.rackHeader}>
            <View style={[styles.rackDot, { backgroundColor: ACCENT_MEANING }]} />
            <Text style={styles.rackLabel}>意思架</Text>
            <Text style={styles.rackHint}>和什么有关？</Text>
          </View>
          <View style={styles.rackTiles}>{stage.meaningIds.map(renderMeaningTile)}</View>
        </View>

        <View style={styles.rackBlock}>
          <View style={styles.rackHeader}>
            <View style={[styles.rackDot, { backgroundColor: ACCENT_SOUND }]} />
            <Text style={styles.rackLabel}>声音架</Text>
            <Text style={styles.rackHint}>读音像哪个？</Text>
          </View>
          <View style={styles.rackTiles}>{stage.soundIds.map(renderSoundTile)}</View>
        </View>

        <Text style={styles.scoreText}>答对: {progress} 题</Text>
        {activeStage === unlockedStage && unlockedStage < RADICAL_STAGE_NAMES.length && (
          <Text style={styles.stageTip}>
            {`本阶还差 ${Math.max(0, UNLOCK_CORRECT_TARGET - (stageCorrects[activeStage - 1] ?? 0))} 题解锁下一阶`}
          </Text>
        )}
      </ScrollView>
      <JuiceBurst burstKey={burstKey} color={colors.game.hanziRadical} />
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
  },
  questionText: {
    fontSize: fontSizes.title.small,
    fontWeight: fontWeights.bold,
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  orderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  animalImage: {
    width: 96,
    height: 96,
    borderRadius: borderRadius.circle,
    borderWidth: 3,
    borderColor: lighten(colors.game.hanziRadical, 0.6),
    backgroundColor: '#FFF6E9',
  },  orderBubble: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  orderNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  orderName: {
    fontSize: fontSizes.body.small,
    fontWeight: fontWeights.bold,
    color: colors.game.hanziRadical,
  },
  comboText: {
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.bold,
    color: colors.game.hanziRadical,
  },
  orderWordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  orderWord: {
    fontSize: fontSizes.title.large,
    fontWeight: fontWeights.bold,
    color: colors.text.primary,
    letterSpacing: 4,
  },
  pinyinChip: {
    backgroundColor: lighten(ACCENT_SOUND, 0.82),
    borderRadius: borderRadius.circle,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  pinyinText: {
    fontSize: fontSizes.body.small,
    fontWeight: fontWeights.bold,
    color: '#B7791F',
  },
  orderHint: {
    fontSize: fontSizes.caption,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  replayButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
  },
  replayText: {
    fontSize: fontSizes.body.small,
    fontWeight: fontWeights.bold,
    color: colors.game.hanziRadical,
  },
  silentTip: {
    fontSize: fontSizes.body.small,
    fontWeight: fontWeights.bold,
    color: colors.game.hanziRadical,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  composeCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xxl,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  slotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  slot: {
    width: 62,
    height: 62,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.border,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotGlyph: {
    fontSize: 30,
    fontWeight: fontWeights.bold,
  },
  slotPlaceholder: {
    color: colors.locked,
  },
  slotHint: {
    fontSize: fontSizes.caption,
    color: colors.text.secondary,
    marginTop: 2,
  },
  operator: {
    fontSize: fontSizes.title.small,
    fontWeight: fontWeights.bold,
    color: colors.text.secondary,
  },
  resultSlot: {
    width: 74,
    height: 74,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultSlotRight: {
    borderColor: colors.success,
    backgroundColor: lighten(colors.success, 0.85),
  },
  resultSlotWrong: {
    borderColor: colors.error,
    backgroundColor: lighten(colors.error, 0.88),
  },
  resultGlyph: {
    fontSize: 38,
    fontWeight: fontWeights.bold,
    color: colors.locked,
  },
  resultGlyphRight: { color: '#3E7A00' },
  resultGlyphWrong: { color: colors.error },
  resultEmoji: {
    position: 'absolute',
    top: -10,
    right: -8,
    fontSize: 20,
  },
  clearButton: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.circle,
    backgroundColor: lighten(colors.game.hanziRadical, 0.88),
  },
  clearText: {
    fontSize: fontSizes.body.small,
    fontWeight: fontWeights.bold,
    color: colors.game.hanziRadical,
  },
  feedbackText: {
    minHeight: 24,
    fontSize: fontSizes.body.small,
    fontWeight: fontWeights.bold,
    color: colors.error,
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  feedbackRight: { color: '#3E7A00' },
  rackBlock: {
    marginTop: spacing.md,
  },
  rackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  rackDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  rackLabel: {
    fontSize: fontSizes.body.medium,
    fontWeight: fontWeights.bold,
    color: colors.text.primary,
  },
  rackHint: {
    fontSize: fontSizes.caption,
    color: colors.text.secondary,
  },
  rackTiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: TILE_GAP,
  },
  tile: {
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 2,
  },
  tileGlyph: {
    fontWeight: fontWeights.bold,
    color: colors.text.primary,
  },
  tileEmoji: {
    fontSize: 16,
    marginTop: 2,
  },
  tilePinyin: {
    fontSize: fontSizes.caption,
    color: colors.text.secondary,
    marginTop: 2,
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
    marginBottom: spacing.md,
  },
});
