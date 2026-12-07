import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Header from '@/components/layout/Header';
import { SettingSwitch } from '@/components/ui';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useHanziProgressStore } from '@/stores/useHanziProgressStore';
import { MATH_STAGED_GAME_IDS, MATH_STAGE_COUNT, useMathProgressStore } from '@/stores/useMathProgressStore';
import { HANZI_STAGE_NAMES } from '@/data/hanzi';
import {
  CURRENT_VERSION_NAME,
  checkForUpdate,
  downloadAndInstallApk,
  type UpdateInfo,
} from '@/services/updateService';
import {
  borderRadius,
  colors,
  fontSizes,
  fontWeights,
  iconSizes,
  layout,
  spacing,
} from '@/theme';

const CONTENT_MAX_WIDTH = 640;

export default function SettingsScreen() {
  const router = useRouter();
  const { soundEnabled, musicEnabled, toggleSound, toggleMusic } = useSettingsStore();
  const { unlockedStage, resetProgress } = useHanziProgressStore();
  const mathProgress = useMathProgressStore((state) => state.progress);
  const resetMathProgress = useMathProgressStore((state) => state.resetProgress);
  const totalUnlockedMathStages = MATH_STAGED_GAME_IDS.reduce(
    (sum, gameId) => sum + (mathProgress[gameId]?.unlockedStage ?? 1),
    0
  );
  const maxMathStages = MATH_STAGED_GAME_IDS.length * MATH_STAGE_COUNT;
  const [checking, setChecking] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleResetHanzi = useCallback(() => {
    Alert.alert(
      '重置识字学习进度',
      '将回到第 1 阶（基础字），已解锁的阶段需要重新通关解锁。确定重置吗？',
      [
        { text: '取消', style: 'cancel' },
        { text: '重置', style: 'destructive', onPress: resetProgress },
      ]
    );
  }, [resetProgress]);

  const handleResetMath = useCallback(() => {
    Alert.alert(
      '重置数学学习进度',
      '加法、减法、找规律、快速认数、听音找数将回到第 1 阶，已解锁的阶段需要重新通关解锁。确定重置吗？',
      [
        { text: '取消', style: 'cancel' },
        { text: '重置', style: 'destructive', onPress: () => resetMathProgress() },
      ]
    );
  }, [resetMathProgress]);

  const handleDownload = useCallback(async (update: UpdateInfo) => {
    setDownloading(true);
    setProgress(0);
    try {
      await downloadAndInstallApk(update, setProgress);
    } catch (error) {
      Alert.alert('更新失败', error instanceof Error ? error.message : '请稍后重试');
    } finally {
      setDownloading(false);
    }
  }, []);

  const handleCheckUpdate = useCallback(async () => {
    if (checking || downloading) return;
    setChecking(true);
    try {
      const update = await checkForUpdate();
      if (!update) {
        Alert.alert(
          '已是最新版本',
          `当前版本 v${CURRENT_VERSION_NAME}`,
        );
        return;
      }
      Alert.alert(`发现新版本 ${update.versionName}`, '是否立即下载并安装？', [
        { text: '以后再说', style: 'cancel' },
        { text: '立即更新', onPress: () => void handleDownload(update) },
      ]);
    } catch {
      Alert.alert('检查更新失败', '请检查网络连接后重试');
    } finally {
      setChecking(false);
    }
  }, [checking, downloading, handleDownload]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.contentWrapper}>
        <Header title="⚙️ 家长设置" showBack onBackPress={() => router.back()} />
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🔊 声音设置</Text>
            <SettingSwitch
              icon="🎵"
              label="游戏音效"
              value={soundEnabled}
              onValueChange={toggleSound}
              style={styles.settingItem}
            />
            <SettingSwitch
              icon="🎶"
              label="背景音乐"
              value={musicEnabled}
              onValueChange={toggleMusic}
              style={styles.settingItem}
            />
            <Text style={styles.hint}>关闭音效后会同时关闭游戏中的语音提示。</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📖 识字学习</Text>
            <TouchableOpacity
              style={[styles.itemCard, styles.settingItem]}
              onPress={handleResetHanzi}
              accessibilityRole="button"
              accessibilityLabel="重置识字学习进度"
            >
              <View style={styles.iconContainer}>
                <Text style={styles.itemIcon}>🔁</Text>
              </View>
              <Text style={styles.itemLabel}>重置识字学习进度</Text>
              <Text style={styles.itemValue} numberOfLines={1}>
                已解锁 {unlockedStage}/{HANZI_STAGE_NAMES.length} 阶
              </Text>
            </TouchableOpacity>
            <Text style={styles.hint}>
              认字游戏按 4 阶由易到难学习，每阶答对 15 题解锁下一阶。重置后回到第 1 阶。
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🔢 数学学习</Text>
            <TouchableOpacity
              style={[styles.itemCard, styles.settingItem]}
              onPress={handleResetMath}
              accessibilityRole="button"
              accessibilityLabel="重置数学学习进度"
            >
              <View style={styles.iconContainer}>
                <Text style={styles.itemIcon}>🔁</Text>
              </View>
              <Text style={styles.itemLabel}>重置数学学习进度</Text>
              <Text style={styles.itemValue} numberOfLines={1}>
                已解锁 {totalUnlockedMathStages}/{maxMathStages} 阶
              </Text>
            </TouchableOpacity>
            <Text style={styles.hint}>
              加法、减法、找规律、快速认数、听音找数按 4 阶由易到难学习，每阶答对 10 题解锁下一阶。重置后各玩法回到第 1 阶。
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📱 关于与更新</Text>
            <View style={[styles.itemCard, styles.settingItem]}>
              <View style={styles.iconContainer}>
                <Text style={styles.itemIcon}>ℹ️</Text>
              </View>
              <Text style={styles.itemLabel}>当前版本</Text>
              <Text style={styles.itemValue} numberOfLines={1}>
                v{CURRENT_VERSION_NAME}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.itemCard, styles.settingItem]}
              onPress={handleCheckUpdate}
              disabled={checking || downloading}
              accessibilityRole="button"
              accessibilityLabel="检查更新"
            >
              <View style={styles.iconContainer}>
                <Text style={styles.itemIcon}>🔄</Text>
              </View>
              <Text style={styles.itemLabel}>检查更新</Text>
              {checking || downloading ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Text style={styles.itemArrow}>›</Text>
              )}
            </TouchableOpacity>
            {downloading && (
              <Text style={styles.hint}>
                下载中 {Math.round(progress * 100)}%，完成后将自动打开安装界面。
              </Text>
            )}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  contentWrapper: { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: spacing.xxl, paddingHorizontal: spacing.md },
  section: { marginTop: spacing.lg },
  sectionTitle: {
    fontSize: fontSizes.body.large,
    fontWeight: fontWeights.bold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  settingItem: { marginBottom: spacing.sm },
  hint: {
    marginTop: spacing.sm,
    fontSize: fontSizes.caption,
    color: colors.text.secondary,
    lineHeight: 22,
  },
  itemCard: {
    height: layout.settingItem,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  iconContainer: {
    width: iconSizes.medium,
    height: iconSizes.medium,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  itemIcon: { fontSize: iconSizes.medium },
  itemLabel: {
    flex: 1,
    fontSize: fontSizes.body.large,
    fontWeight: fontWeights.medium,
    color: colors.text.primary,
  },
  itemValue: {
    fontSize: fontSizes.caption,
    color: colors.text.secondary,
  },
  itemArrow: {
    fontSize: fontSizes.title.small,
    color: colors.text.secondary,
  },
});
