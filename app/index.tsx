import React, { useEffect } from 'react';
import {
  Alert,
  Image,
  Platform,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, type Href } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fontSizes, fontWeights, elementSpacing, spacing, pageMargin, layout } from '@/theme';
import { GameCard } from '@/components/ui';
import { checkForUpdate, downloadAndInstallApk } from '@/services/updateService';

const GAME_SECTIONS = [
  {
    id: 'math',
    title: '🔢 数学乐园',
    games: [
      {
        id: 'counting',
        icon: require('../assets/game-icons/counting.png'),
        title: '数数乐园',
        color: colors.game.count,
        route: '/games/counting',
      },
      {
        id: 'matching',
        icon: require('../assets/game-icons/matching.png'),
        title: '数字配对',
        color: colors.game.match,
        route: '/matching-game',
      },
      {
        id: 'compare',
        icon: require('../assets/game-icons/compare.png'),
        title: '比大小',
        color: colors.game.compare,
        route: '/games/compare',
      },
      {
        id: 'addition',
        icon: require('../assets/game-icons/addition.png'),
        title: '趣味加法',
        color: colors.game.addition,
        route: '/games/addition',
      },
      {
        id: 'pattern',
        icon: require('../assets/game-icons/pattern.png'),
        title: '找规律',
        color: colors.game.pattern,
        route: '/games/pattern',
      },
      {
        id: 'flash',
        icon: require('../assets/game-icons/flash-count.png'),
        title: '快速认数',
        color: colors.game.flash,
        route: '/games/flash-count',
      },
      {
        id: 'subtraction',
        icon: require('../assets/game-icons/subtraction.png'),
        title: '趣味减法',
        color: colors.game.subtraction,
        route: '/games/subtraction',
      },
      {
        id: 'listen',
        icon: require('../assets/game-icons/listen-find.png'),
        title: '听音找数',
        color: colors.game.listen,
        route: '/games/listen-find',
      },
    ],
  },
  {
    id: 'letters',
    title: '🔤 字母冒险',
    games: [
      {
        id: 'letter-match',
        icon: require('../assets/game-icons/letter-match.png'),
        title: '大小写配对',
        color: colors.game.letterMatch,
        route: '/games/letter-match',
      },
      {
        id: 'letter-find',
        icon: require('../assets/game-icons/letter-find.png'),
        title: '听音找字母',
        color: colors.game.letterFind,
        route: '/games/letter-find',
      },
    ],
  },
  {
    id: 'hanzi',
    title: '📖 识字乐园',
    games: [
      {
        id: 'hanzi-picture',
        icon: require('../assets/game-icons/hanzi-picture.png'),
        title: '看图选字',
        color: colors.game.hanziPicture,
        route: '/games/hanzi-picture',
      },
      {
        id: 'hanzi-listen',
        icon: require('../assets/game-icons/hanzi-listen.png'),
        title: '听音选字',
        color: colors.game.hanziListen,
        route: '/games/hanzi-listen',
      },
    ],
  },
];

const TABLET_BREAKPOINT = 700;
const CONTENT_MAX_WIDTH = 840;

let startupUpdateCheckStarted = false;

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= TABLET_BREAKPOINT;
  const cardWidth = isWide ? '23%' : '48%';

  useEffect(() => {
    if (Platform.OS !== 'android' || startupUpdateCheckStarted) return;
    startupUpdateCheckStarted = true;

    const timer = setTimeout(() => {
      checkForUpdate()
        .then((update) => {
          if (!update) return;
          Alert.alert(`发现新版本 ${update.versionName}`, '是否立即下载并安装？', [
            { text: '以后再说', style: 'cancel' },
            {
              text: '立即更新',
              onPress: () => {
                Alert.alert('正在下载更新', '下载完成后将自动打开安装界面');
                downloadAndInstallApk(update).catch(() => {
                  Alert.alert('更新失败', '请前往「家长设置」手动重试');
                });
              },
            },
          ]);
        })
        .catch(() => {});
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <LinearGradient
      colors={['#FFF4E2', '#F1F7FF', '#FFEEF4']}
      locations={[0, 0.55, 1]}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.contentWrapper}>
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Image source={require('../assets/splash-icon.png')} style={styles.logoImage} />
              <Text style={styles.logoText} numberOfLines={1}>快乐启蒙乐园</Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/settings')}
              style={styles.settingsButton}
              accessibilityRole="button"
              accessibilityLabel="家长设置"
            >
              <Text style={styles.settingsIcon}>⚙️</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {GAME_SECTIONS.map((section) => (
              <View key={section.id} style={styles.section}>
                <Text style={styles.sectionTitle}>{section.title}</Text>
                <View style={styles.gamesGrid}>
                  {section.games.map((game) => (
                    <GameCard
                      key={game.id}
                      icon={game.icon}
                      title={game.title}
                      color={game.color}
                      onPress={() => router.push(game.route as Href)}
                      style={{ width: cardWidth }}
                      accessibilityLabel={`进入${game.title}`}
                    />
                  ))}
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { flex: 1, backgroundColor: 'transparent' },
  contentWrapper: { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  header: {
    height: layout.header,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: pageMargin.mobile,
  },
  logoContainer: { flexDirection: 'row', alignItems: 'center', flexShrink: 1 },
  logoImage: { width: 42, height: 42, borderRadius: 12, marginRight: 10 },
  logoText: { fontSize: fontSizes.title.small, fontWeight: fontWeights.bold, color: colors.text.primary },
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  settingsIcon: { fontSize: 22 },
  scrollView: { flex: 1 },
  scrollContent: {
    paddingHorizontal: pageMargin.mobile,
    paddingTop: elementSpacing.normal,
    paddingBottom: elementSpacing.relaxed,
  },
  section: { marginBottom: elementSpacing.relaxed },
  sectionTitle: {
    fontSize: fontSizes.button.medium,
    fontWeight: fontWeights.bold,
    color: colors.text.primary,
    marginBottom: elementSpacing.normal,
  },
  gamesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: elementSpacing.normal,
    columnGap: spacing.sm,
  },
});
