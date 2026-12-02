import React, { useRef } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  ViewStyle,
  Animated,
} from 'react-native';
import { colors, borderRadius, fontSizes, fontWeights, elementSpacing, spacing } from '../../theme';
import { useSound } from '../../hooks';

interface GameCardProps {
  icon: string;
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
        style={[styles.card, disabled && styles.disabled]}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? title}
        accessibilityHint={accessibilityHint ?? `点击进入${title}`}
      >
        <View style={[styles.colorBar, { backgroundColor: color }]} />
        <Text style={styles.icon}>{icon}</Text>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <Text style={[styles.arrow, { color }]}>开始 ›</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    paddingVertical: elementSpacing.normal,
    paddingHorizontal: spacing.sm,
    minHeight: 150,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  colorBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 5,
  },
  icon: {
    fontSize: 56,
    marginBottom: spacing.xs,
  },
  title: {
    fontSize: fontSizes.body.medium,
    fontWeight: fontWeights.bold,
    color: colors.text.primary,
    marginBottom: 4,
    textAlign: 'center',
  },
  arrow: {
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.medium,
  },
  disabled: {
    opacity: 0.5,
  },
});
