import React, { useRef, useEffect } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  ViewStyle,
} from 'react-native';
import { colors } from '../../theme/colors';
import { borderRadius } from '../../theme/spacing';
import { fontWeights } from '../../theme/typography';

interface TextChoiceCardProps {
  text: string;
  isSelected?: boolean;
  isCorrect?: boolean;
  isHighlighted?: boolean;
  isMatched?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  size?: number;
  fontSize?: number;
  color?: string;
  style?: ViewStyle;
  testID?: string;
  accessibilityLabel?: string;
}

export default function TextChoiceCard({
  text,
  isSelected = false,
  isCorrect = false,
  isHighlighted = false,
  isMatched = false,
  onPress,
  disabled = false,
  size = 90,
  fontSize,
  color = colors.text.primary,
  style,
  testID,
  accessibilityLabel,
}: TextChoiceCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isSelected && !isCorrect) {
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -1, duration: 100, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 100, useNativeDriver: true }),
      ]).start();
    }
  }, [isSelected, isCorrect, shakeAnim]);

  useEffect(() => {
    if ((isSelected && isCorrect) || isMatched) {
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.1, duration: 150, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
      ]).start();
    }
  }, [isSelected, isCorrect, isMatched, scaleAnim]);

  const handlePress = () => {
    if (!disabled && onPress) {
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 0.92, duration: 100, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
      ]).start();
      onPress();
    }
  };

  const correctState = (isSelected && isCorrect) || isMatched;

  const shakeTranslate = shakeAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: [-10, 0, 10],
  });

  return (
    <TouchableOpacity
      testID={testID}
      onPress={handlePress}
      disabled={disabled}
      activeOpacity={0.8}
      style={style}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? `选项${text}`}
    >
      <Animated.View
        style={[
          styles.card,
          isHighlighted && styles.cardHighlighted,
          correctState && styles.cardCorrect,
          isSelected && !isCorrect && styles.cardWrong,
          { width: size, height: Math.round(size * 1.12) },
          { transform: [{ scale: scaleAnim }, { translateX: shakeTranslate }] },
        ]}
      >
        <Text
          style={[
            styles.text,
            { fontSize: fontSize ?? Math.round(size * 0.4), color: correctState ? colors.surface : color },
          ]}
        >
          {text}
        </Text>
        {correctState && (
          <Animated.View style={styles.checkmarkContainer}>
            <Text style={styles.checkmark}>✓</Text>
          </Animated.View>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHighlighted: {
    borderWidth: 4,
    borderColor: colors.primary,
  },
  cardCorrect: {
    backgroundColor: colors.success,
  },
  cardWrong: {
    backgroundColor: colors.error,
  },
  text: {
    fontWeight: fontWeights.bold,
  },
  checkmarkContainer: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    color: colors.success,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
