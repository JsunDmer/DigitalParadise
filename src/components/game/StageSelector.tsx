import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { borderRadius, colors, fontSizes, fontWeights, lighten, spacing } from '@/theme';
import { HANZI_STAGE_NAMES } from '@/data/hanzi';

interface StageSelectorProps {
  unlockedStage: number;
  activeStage: number;
  color: string;
  onSelect: (stage: number) => void;
  stages?: string[];
}

export default function StageSelector({
  unlockedStage,
  activeStage,
  color,
  onSelect,
  stages = HANZI_STAGE_NAMES,
}: StageSelectorProps) {
  return (
    <View style={styles.row}>
      {stages.map((name, index) => {
        const stage = index + 1;
        const unlocked = stage <= unlockedStage;
        const active = stage === activeStage;
        return (
          <TouchableOpacity
            key={stage}
            style={[
              styles.chip,
              active && { backgroundColor: color },
              !active && unlocked && { backgroundColor: lighten(color, 0.85) },
              !unlocked && styles.chipLocked,
            ]}
            onPress={() => onSelect(stage)}
            disabled={!unlocked}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityState={{ disabled: !unlocked, selected: active }}
            accessibilityLabel={unlocked ? `第${stage}阶 ${name}` : `第${stage}阶未解锁`}
          >
            <Text
              style={[
                styles.chipText,
                active && styles.chipTextActive,
                !active && unlocked && { color },
                !unlocked && styles.chipTextLocked,
              ]}
            >
              {unlocked ? `${stage} ${name}` : `🔒 ${name}`}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  chip: {
    flex: 1,
    maxWidth: 110,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.xl,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipLocked: { opacity: 0.55 },
  chipText: {
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.medium,
    color: colors.text.secondary,
  },
  chipTextActive: { color: colors.surface, fontWeight: fontWeights.bold },
  chipTextLocked: { color: colors.text.secondary },
});
