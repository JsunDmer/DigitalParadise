import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { borderRadius, colors, fontSizes, fontWeights, spacing } from '@/theme';
import Mascot, { MASCOT_IMAGES, type MascotAnimal, type MascotMood } from './Mascot';

export { MASCOT_IMAGES };
export type { MascotAnimal };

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
