import React, { useRef } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  ViewStyle,
  Animated,
  Image,
  ImageSourcePropType,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, borderRadius, fontSizes, fontWeights, lighten, spacing } from '../../theme';
import { useSound } from '../../hooks';

interface GameCardProps {
  icon: ImageSourcePropType;
  title: string;
  onPress: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  color?: string;
  style?: ViewStyle;
  disabled?: boolean;
}

export default function GameCard({
  icon,
  title,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  color = colors.game.count,
  style,
  disabled = false,
}: GameCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const { playClick } = useSound();

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
      friction: 5,
      tension: 100,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      friction: 5,
      tension: 100,
    }).start();
  };

  const handlePress = () => {
    playClick();
    onPress();
  };

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }] }, style]}>
      <TouchableOpacity
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        activeOpacity={0.9}
        style={[
          styles.card,
          { borderColor: lighten(color, 0.72), shadowColor: color },
          disabled && styles.disabled,
        ]}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? title}
        accessibilityHint={accessibilityHint ?? `点击进入${title}`}
      >
        <View
          pointerEvents="none"
          style={[styles.halo, { backgroundColor: lighten(color, 0.82) }]}
        />
        <Image source={icon} style={styles.icon} />
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <LinearGradient
          colors={[color, lighten(color, 0.3)]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.startPill}
        >
          <Text style={styles.startText}>开始 ›</Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xxl,
    borderWidth: 1,
    overflow: 'hidden',
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.sm,
    minHeight: 196,
    alignItems: 'center',
    justifyContent: 'flex-start',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 6,
  },
  halo: {
    position: 'absolute',
    top: 6,
    left: '50%',
    marginLeft: -74,
    width: 148,
    height: 148,
    borderRadius: 74,
    opacity: 0.55,
  },
  icon: {
    width: 104,
    height: 104,
    borderRadius: 26,
  },
  title: {
    marginTop: spacing.sm,
    fontSize: fontSizes.body.medium,
    fontWeight: fontWeights.bold,
    color: colors.text.primary,
    textAlign: 'center',
  },
  startPill: {
    marginTop: spacing.xs,
    borderRadius: borderRadius.circle,
    paddingHorizontal: 22,
    paddingVertical: 7,
  },
  startText: {
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.bold,
    color: colors.surface,
    letterSpacing: 1,
  },
  disabled: {
    opacity: 0.5,
  },
});
