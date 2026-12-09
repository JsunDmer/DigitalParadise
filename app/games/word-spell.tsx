import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, fontSizes, fontWeights, borderRadius, elementSpacing, spacing } from '@/theme';
import Header from '@/components/layout/Header';
import TextChoiceCard from '@/components/game/TextChoiceCard';
import MascotBar from '@/components/game/MascotBar';
import JuiceBurst from '@/components/animations/JuiceBurst';
import { useJuice, useSound, useSpeech } from '@/hooks';
import { ALL_LETTERS, shuffle } from '@/data/letters';
import { SPELL_WORDS_3, SPELL_WORDS_4, SPELL_WORDS_5, type SpellWord } from '@/data/words';

const CARD_GAP = spacing.sm;

interface SpellTile {
  id: number;
  char: string;
}

interface SpellQuestion {
  item: SpellWord;
  tiles: SpellTile[];
}

const createQuestion = (level: number): SpellQuestion => {
  const list = level <= 2 ? SPELL_WORDS_3 : level <= 4 ? SPELL_WORDS_4 : SPELL_WORDS_5;
  const item = list[Math.floor(Math.random() * list.length)];
  const distractorCount = level >= 5 ? 2 : 1;
  const pool = ALL_LETTERS.map((letter) => letter.toLowerCase()).filter(
    (letter) => !item.word.includes(letter)
  );
  const extra = shuffle(pool).slice(0, distractorCount);
  const tiles = shuffle([...item.word.split(''), ...extra]).map((char, index) => ({
    id: index,
    char,
  }));
  return { item, tiles };
};

export default function WordSpellGame() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { playClick } = useSound();
  const { speakText, soundEnabled } = useSpeech();
  const { combo, burstKey, mood, celebrate, oops } = useJuice();

  const [level, setLevel] = useState(1);
  const [progress, setProgress] = useState(0);
  const [question, setQuestion] = useState<SpellQuestion>(() => createQuestion(1));
  const [picked, setPicked] = useState<number[]>([]);
  const [wrong, setWrong] = useState(false);
  const [locked, setLocked] = useState(false);
  const nextTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrongTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { item, tiles } = question;
  const isCompleted = locked;

  useEffect(
    () => () => {
      if (nextTimer.current) clearTimeout(nextTimer.current);
      if (wrongTimer.current) clearTimeout(wrongTimer.current);
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      speakText(`Can you spell ${item.word}?`, 'en-US', { rate: 0.8 });
    }, 600);
    return () => clearTimeout(timer);
  }, [item, speakText]);

  const replay = () => {
    playClick();
    speakText(`Can you spell ${item.word}?`, 'en-US', { rate: 0.8 });
  };

  const advance = () => {
    if (nextTimer.current) {
      clearTimeout(nextTimer.current);
      nextTimer.current = null;
    }
    const newProgress = progress + 1;
    const newLevel = Math.floor(newProgress / 5) + 1;
    setProgress(newProgress);
    setLevel(newLevel);
    setQuestion(createQuestion(newLevel));
    setPicked([]);
    setWrong(false);
    setLocked(false);
  };

  const handleTilePress = (tile: SpellTile) => {
    if (locked || wrong || picked.includes(tile.id)) return;
    playClick();
    const nextPicked = [...picked, tile.id];

    if (nextPicked.length < item.word.length) {
      setPicked(nextPicked);
      return;
    }

    const attempt = nextPicked.map((id) => tiles.find((t) => t.id === id)?.char ?? '').join('');
    setPicked(nextPicked);

    if (attempt === item.word) {
      setLocked(true);
      celebrate();
      let advanced = false;
      const guardedAdvance = () => {
        if (advanced) return;
        advanced = true;
        advance();
      };
      if (soundEnabled) {
        speakText(`${item.word.split('').join(', ')}, ${item.word}! Great!`, 'en-US', {
          rate: 0.75,
          onDone: guardedAdvance,
        });
      }
      nextTimer.current = setTimeout(guardedAdvance, soundEnabled ? 5000 : 1800);
    } else {
      setWrong(true);
      oops();
      speakText('再试一次哦');
      wrongTimer.current = setTimeout(() => {
        setPicked([]);
        setWrong(false);
      }, 900);
    }
  };

  const contentWidth = Math.min(width, 760) - elementSpacing.normal * 2;
  const slotCount = item.word.length;
  const slotSize = Math.floor(
    Math.max(48, Math.min(72, (contentWidth - CARD_GAP * (slotCount - 1)) / slotCount))
  );
  const tilesPerRow = Math.min(4, tiles.length);
  const tileSize = Math.floor(
    Math.max(60, Math.min(84, (contentWidth - CARD_GAP * (tilesPerRow - 1)) / tilesPerRow))
  );

  const renderSlots = () => {
    const chars = picked.map((id) => tiles.find((tile) => tile.id === id)?.char ?? '');
    return (
      <View style={[styles.slotsRow, { gap: CARD_GAP }]}>
        {Array.from({ length: slotCount }, (_, index) => {
          const char = chars[index];
          const filled = char !== undefined;
          return (
            <View
              key={index}
              style={[
                styles.slot,
                { width: slotSize, height: slotSize },
                filled && styles.slotFilled,
                isCompleted && styles.slotCorrect,
                wrong && styles.slotWrong,
              ]}
            >
              <Text style={[styles.slotChar, isCompleted && styles.slotCharCorrect]}>
                {char ?? ''}
              </Text>
            </View>
          );
        })}
      </View>
    );
  };

  const renderTiles = () => {
    const rows: SpellTile[][] = [];
    for (let i = 0; i < tiles.length; i += tilesPerRow) {
      rows.push(tiles.slice(i, i + tilesPerRow));
    }
    return rows.map((row, rowIndex) => (
      <View key={rowIndex} style={[styles.tilesRow, { gap: CARD_GAP, marginBottom: CARD_GAP }]}>
        {row.map((tile) => {
          const used = picked.includes(tile.id);
          return (
            <TextChoiceCard
              key={tile.id}
              text={tile.char}
              size={tileSize}
              onPress={() => handleTilePress(tile)}
              disabled={locked || wrong || used}
              isMatched={isCompleted && used}
              style={{ opacity: used && !isCompleted ? 0.35 : 1 }}
              color={colors.game.wordSpell}
              testID={`spell-tile-${tile.id}`}
              accessibilityLabel={`字母 ${tile.char}`}
            />
          );
        })}
      </View>
    ));
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Header title="" showBack onBackPress={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <MascotBar
          animal="fox"
          name="狐小满"
          line="按顺序点字母，拼出单词吧！"
          mood={mood}
          combo={combo}
          color={colors.game.wordSpell}
        />

        <View style={styles.pictureWrap}>
          <Text style={styles.pictureEmoji}>{item.emoji}</Text>
        </View>

        {renderSlots()}

        <View style={styles.controlsRow}>
          <TouchableOpacity
            style={styles.replayButton}
            onPress={replay}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="再听一遍题目"
          >
            <Text style={styles.replayText}>🔊 再听一遍</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.tilesWrap}>{renderTiles()}</View>

        <Text style={styles.scoreText}>答对: {progress} 题</Text>
      </ScrollView>
      <JuiceBurst burstKey={burstKey} color={colors.game.wordSpell} />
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
  pictureWrap: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pictureEmoji: { fontSize: 88 },
  slotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  slot: {
    borderRadius: borderRadius.md,
    borderWidth: 3,
    borderStyle: 'dashed',
    borderColor: colors.locked,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotFilled: {
    borderStyle: 'solid',
    borderColor: colors.game.wordSpell,
  },
  slotCorrect: {
    borderColor: colors.success,
    backgroundColor: colors.success,
  },
  slotWrong: {
    borderColor: colors.error,
    backgroundColor: colors.error,
  },
  slotChar: {
    fontSize: 32,
    fontWeight: fontWeights.bold,
    color: colors.game.wordSpell,
  },
  slotCharCorrect: { color: colors.surface },
  controlsRow: { alignItems: 'center', marginBottom: spacing.md },
  replayButton: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.circle,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  replayText: {
    fontSize: fontSizes.body.small,
    fontWeight: fontWeights.bold,
    color: colors.game.wordSpell,
  },
  tilesWrap: { alignItems: 'center' },
  tilesRow: { flexDirection: 'row', justifyContent: 'center' },
  scoreText: {
    fontSize: fontSizes.body.large,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
