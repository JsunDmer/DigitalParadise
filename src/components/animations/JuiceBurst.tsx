import { StyleSheet, View } from 'react-native';
import StarBurst from './StarBurst';

interface JuiceBurstProps {
  burstKey: number;
  color?: string;
}

export default function JuiceBurst({ burstKey, color }: JuiceBurstProps) {
  if (burstKey <= 0) return null;
  return (
    <View pointerEvents="none" style={styles.layer}>
      <StarBurst key={burstKey} count={12} starSize={42} duration={900} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
});
