import { StyleSheet, Text, View, type ImageSourcePropType, type ViewStyle } from 'react-native';
import { borderRadius, colors, fontSizes, fontWeights, spacing } from '@/theme';
import Mascot, { type MascotMood } from './Mascot';

export type MascotAnimal = 'cat' | 'bear' | 'fox' | 'rabbit';

export const MASCOT_IMAGES: Record<
  MascotAnimal,
  { idle: ImageSourcePropType; joy: ImageSourcePropType; sad: ImageSourcePropType }
> = {
  cat: {
    idle: require('../../../assets/game-art/radical/cat.png'),
    joy: require('../../../assets/game-art/radical/cat-joy.png'),
    sad: require('../../../assets/game-art/radical/cat-sad.png'),
  },
  bear: {
    idle: require('../../../assets/game-art/radical/bear.png'),
    joy: require('../../../assets/game-art/radical/bear-joy.png'),
    sad: require('../../../assets/game-art/radical/bear-sad.png'),
  },
  fox: {
    idle: require('../../../assets/game-art/radical/fox.png'),
    joy: require('../../../assets/game-art/radical/fox-joy.png'),
    sad: require('../../../assets/game-art/radical/fox-sad.png'),
  },
  rabbit: {
    idle: require('../../../assets/game-art/radical/rabbit.png'),
    joy: require('../../../assets/game-art/radical/rabbit-joy.png'),
    sad: require('../../../assets/game-art/radical/rabbit-sad.png'),
  },
};

interface MascotBarProps {
  animal: MascotAnimal;
  name: string;
  line: string;
  mood?: MascotMood;
  color?: string;
  combo?: number;
  size?: number;
  style?: ViewStyle;
}

export default function MascotBar({
  animal,
  name,
  line,
  mood = 'idle',
  color = colors.primary,
  combo = 0,
  size = 62,
  style,
}: MascotBarProps) {
  const images = MASCOT_IMAGES[animal];
  return (
    <View style={[styles.row, style]}>
      <Mascot
        image={images.idle}
        joyImage={images.joy}
        sadImage={images.sad}
        mood={mood}
        size={size}
        borderColor={color}
      />
      <View style={styles.bubble}>
        <View style={styles.nameRow}>
          <Text style={[styles.name, { color }]}>{name}</Text>
          {combo >= 2 && <Text style={[styles.combo, { color }]}>🔥 连对 {combo}</Text>}
        </View>
        <Text style={styles.line} numberOfLines={2}>
          {line}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  bubble: {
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
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: 2,
  },
  name: {
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.bold,
  },
  combo: {
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.bold,
  },
  line: {
    fontSize: fontSizes.body.medium,
    fontWeight: fontWeights.bold,
    color: colors.text.primary,
  },
});
