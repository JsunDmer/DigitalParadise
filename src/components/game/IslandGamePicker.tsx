import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { GameSection, IslandGame } from '@/data/gameSections';
import { lighten } from '@/theme';

interface IslandGamePickerProps {
  section: GameSection;
  completedIds: string[];
  onChoose: (game: IslandGame) => void;
  onClose: () => void;
}

export default function IslandGamePicker({ section, completedIds, onChoose, onClose }: IslandGamePickerProps) {
  const { width, height } = useWindowDimensions();
  const compact = height < 490;
  const columns = width < 410 ? 2 : width < 610 ? 3 : 4;

  return (
    <Modal transparent animationType="none" visible onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} accessible={false} onPress={onClose} />
        <SafeAreaView pointerEvents="box-none" style={styles.center}>
          <View style={styles.sheet} accessibilityViewIsModal>
            <View style={styles.header}>
              <View style={styles.heading}>
                <Text style={styles.title}>{section.label}</Text>
                <Text style={styles.hint}>答对后，点返回带星星回岛</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="回到小岛"
                onPress={onClose}
                style={styles.close}
              >
                <Ionicons name="close" size={30} color="#246887" />
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={styles.games} bounces={false}>
              {section.games.map((game) => {
                const completed = completedIds.includes(game.id);
                return (
                  <View key={game.id} style={{ width: `${100 / columns}%`, padding: 5 }}>
                    <Pressable
                      onPress={() => onChoose(game)}
                      accessibilityRole="button"
                      accessibilityLabel={game.title + (completed ? '，已获得星星' : '')}
                      style={({ pressed }) => [
                        styles.game,
                        { backgroundColor: lighten(game.color, 0.85) },
                        pressed && styles.pressed,
                      ]}
                    >
                      <Image source={game.icon} style={compact ? styles.smallIcon : styles.icon} />
                      <Text style={styles.label} numberOfLines={1} adjustsFontSizeToFit>{game.title}</Text>
                      {completed && (
                        <View style={styles.badge}>
                          <Ionicons name="star" size={21} color="#F8A700" />
                        </View>
                      )}
                    </Pressable>
                  </View>
                );
              })}
            </ScrollView>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0, 47, 71, 0.47)' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', margin: 12 },
  sheet: {
    width: '100%', maxWidth: 690, maxHeight: '100%', backgroundColor: '#FFFCF0',
    borderRadius: 28, borderWidth: 3, borderColor: '#FFFFFF', padding: 10, flexShrink: 1,
  },
  header: { flexDirection: 'row', alignItems: 'center', padding: 6, gap: 8 },
  heading: { flex: 1 },
  title: { fontSize: 23, fontWeight: '900', color: '#146284' },
  hint: { color: '#6B512E', fontSize: 15, marginTop: 3 },
  close: {
    width: 48, height: 48, borderRadius: 24, alignItems: 'center',
    justifyContent: 'center', backgroundColor: '#D4F3FF',
  },
  games: { flexDirection: 'row', flexWrap: 'wrap' },
  game: { alignItems: 'center', borderRadius: 20, padding: 9, gap: 6 },
  pressed: { opacity: 0.77, transform: [{ scale: 0.96 }] },
  label: { fontWeight: '800', color: '#30485C', fontSize: 17 },
  icon: { width: 78, height: 78, borderRadius: 21 },
  smallIcon: { width: 49, height: 49, borderRadius: 14 },
  badge: { position: 'absolute', top: 3, right: 3, backgroundColor: '#FFF', padding: 3, borderRadius: 15 },
});
