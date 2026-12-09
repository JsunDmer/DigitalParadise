import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, fontSizes, fontWeights, borderRadius, elementSpacing, spacing } from '@/theme';
import Header from '@/components/layout/Header';
import TextChoiceCard from '@/components/game/TextChoiceCard';
import MascotBar from '@/components/game/MascotBar';
import JuiceBurst from '@/components/animations/JuiceBurst';
import { useJuice, useSound, useSpeech } from '@/hooks';
import { CONFUSABLE_GROUPS, SAFE_LETTERS, shuffle } from '@/data/letters';

const CARD_GAP = spacing.sm;

interface BoardCard {
  key: string;
  text: string;
  letter: string;
}

const getPairCountByLevel = (level: number): number => {
  if (level <= 1) return 3;
  if (level <= 2) return 4;
  if (level <= 3) return 5;
  return 6;
};

const createRound = (level: number): BoardCard[] => {
  const count = getPairCountByLevel(level);
  const picked = new Set<string>();
  const letters: string[] = [];

  if (level >= 4) {
    const groups = shuffle(CONFUSABLE_GROUPS).slice(0, level >= 5 ? 2 : 1);
    for (const group of groups) {
      const letter = group[Math.floor(Math.random() * group.length)];
      if (!picked.has(letter)) {
        picked.add(letter);
        letters.push(letter);
      }
    }
  }

  const pool = (level >= 4 ? [...SAFE_LETTERS, ...CONFUSABLE_GROUPS.flat()] : SAFE_LETTERS)
    .map((letter) => letter.toLowerCase())
    .filter((letter) => !picked.has(letter));

  for (const letter of shuffle(pool)) {
    if (letters.length >= count) break;
    if (picked.has(letter)) continue;
    picked.add(letter);
    letters.push(letter);
  }

  const cards = letters.flatMap((lower) => [
    { key: `u-${lower}`, text: lower.toUpperCase(), letter: lower },
    { key: `l-${lower}`, text: lower, letter: lower },
  ]);
  return shuffle(cards);
};

export default function LetterMatchGame() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { playClick } = useSound();
  const { speakText } = useSpeech();
  const { combo, burstKey, mood, celebrate, oops } = useJuice();

  const [level, setLevel] = useState(1);
  const [progress, setProgress] = useState(0);
  const [cards, setCards] = useState<BoardCard[]>(() => createRound(1));
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [matchedLetters, setMatchedLetters] = useState<Set<string>>(() => new Set());
  const [wrongKeys, setWrongKeys] = useState<[string, string] | null>(null);
  const [locked, setLocked] = useState(false);
  const nextTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrongTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pairCount = cards.length / 2;

  useEffect(
    () => () => {
      if (nextTimer.current) clearTimeout(nextTimer.current);
      if (wrongTimer.current) clearTimeout(wrongTimer.current);
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      speakText('把大写字母和小写字母配成对吧！');
    }, 700);
    return () => clearTimeout(timer);
  }, [cards, speakText]);

  const handleCardPress = (card: BoardCard) => {
    if (locked || wrongKeys || matchedLetters.has(card.letter)) return;
    playClick();

    if (!selectedKey) {
      setSelectedKey(card.key);
      return;
    }
    if (selectedKey === card.key) {
      setSelectedKey(null);
      return;
    }

    const firstCard = cards.find((item) => item.key === selectedKey);
    if (!firstCard) {
      setSelectedKey(card.key);
      return;
    }

    if (firstCard.letter === card.letter) {
      const nextMatched = new Set(matchedLetters).add(card.letter);
      setMatchedLetters(nextMatched);
      setSelectedKey(null);
      celebrate();
      speakText('配对成功！');

      if (nextMatched.size === pairCount) {
        setLocked(true);
        speakText('太棒了！全部配对成功！');
        nextTimer.current = setTimeout(() => {
          const newProgress = progress + 1;
          const newLevel = Math.floor(newProgress / 5) + 1;
          setProgress(newProgress);
          setLevel(newLevel);
          setCards(createRound(newLevel));
          setMatchedLetters(new Set());
          setLocked(false);
        }, 1800);
      }
    } else {
      setWrongKeys([selectedKey, card.key]);
      oops();
      speakText('再试一次哦');
      wrongTimer.current = setTimeout(() => {
        setWrongKeys(null);
        setSelectedKey(null);
      }, 850);
    }
  };

  const columns = cards.length <= 6 ? 3 : 4;
  const contentWidth = Math.min(width, 760) - elementSpacing.normal * 2;
  const cardSize = Math.floor(
    Math.max(64, Math.min(116, (contentWidth - CARD_GAP * (columns - 1)) / columns))
  );

  const renderRows = () => {
    const rows: BoardCard[][] = [];
    for (let i = 0; i < cards.length; i += columns) {
      rows.push(cards.slice(i, i + columns));
    }
    return rows.map((row, rowIndex) => (
      <View key={rowIndex} style={[styles.cardRow, { gap: CARD_GAP, marginBottom: CARD_GAP }]}>
        {row.map((card) => {
          const isWrong = wrongKeys?.includes(card.key) ?? false;
          return (
            <TextChoiceCard
              key={card.key}
              text={card.text}
              size={cardSize}
              isHighlighted={selectedKey === card.key && !isWrong}
              isSelected={isWrong}
              isCorrect={false}
              isMatched={matchedLetters.has(card.letter)}
              onPress={() => handleCardPress(card)}
              disabled={locked || matchedLetters.has(card.letter)}
              testID={`letter-card-${card.key}`}
              accessibilityLabel={`字母 ${card.text}`}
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
          line="把大写字母和小写字母配成对吧！"
          mood={mood}
          combo={combo}
          color={colors.game.letterMatch}
        />
        <Text style={styles.levelText}>剩余: {pairCount - matchedLetters.size} 对</Text>

        <View style={styles.board}>{renderRows()}</View>

        <Text style={styles.scoreText}>完成: {progress} 局</Text>
      </ScrollView>
      <JuiceBurst burstKey={burstKey} color={colors.game.letterMatch} />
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
    marginBottom: spacing.xs,
  },
  levelText: {
    fontSize: fontSizes.body.medium,
    fontWeight: fontWeights.medium,
    color: colors.game.letterMatch,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  board: { alignItems: 'center' },
  cardRow: { flexDirection: 'row', justifyContent: 'center' },
  scoreText: {
    fontSize: fontSizes.body.large,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
