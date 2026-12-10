import { useEffect } from 'react';
import { Image, StyleSheet, type ImageSourcePropType } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

export type MascotMood = 'idle' | 'joy' | 'sad';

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

interface MascotProps {
  image: ImageSourcePropType;
  joyImage?: ImageSourcePropType;
  sadImage?: ImageSourcePropType;
  mood?: MascotMood;
  size?: number;
  borderColor?: string;
}

export default function Mascot({
  image,
  joyImage,
  sadImage,
  mood = 'idle',
  size = 88,
  borderColor,
}: MascotProps) {
  const bob = useSharedValue(0);
  const jump = useSharedValue(0);
  const shake = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    bob.value = withRepeat(
      withSequence(
        withTiming(-4, { duration: 1300, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 1300, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );
    return () => cancelAnimation(bob);
  }, [bob]);

  useEffect(() => {
    if (mood === 'joy') {
      jump.value = withSequence(
        withTiming(-16, { duration: 130, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 160, easing: Easing.bounce }),
        withTiming(-10, { duration: 120, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 150, easing: Easing.bounce })
      );
      scale.value = withSequence(withTiming(1.08, { duration: 120 }), withTiming(1, { duration: 240 }));
    } else if (mood === 'sad') {
      shake.value = withSequence(
        withTiming(-0.07, { duration: 90 }),
        withTiming(0.07, { duration: 90 }),
        withTiming(-0.05, { duration: 90 }),
        withTiming(0.05, { duration: 90 }),
        withTiming(0, { duration: 90 })
      );
    }
  }, [mood, jump, scale, shake]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: bob.value + jump.value },
      { rotate: `${shake.value}rad` },
      { scale: scale.value },
    ],
  }));

  const source = mood === 'joy' && joyImage ? joyImage : mood === 'sad' && sadImage ? sadImage : image;

  return (
    <Animated.View
      style={[
        styles.wrap,
        animatedStyle,
        { width: size, height: size, borderRadius: size / 2 },
        borderColor ? { borderColor, borderWidth: 3 } : null,
      ]}
      accessibilityRole="image"
      accessibilityLabel="游戏小伙伴"
    >
      <Image source={source} style={styles.image} resizeMode="cover" />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    backgroundColor: '#FFF6E9',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
