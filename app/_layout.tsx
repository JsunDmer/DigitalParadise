// WeakRef polyfill for HarmonyOS compatibility
if (typeof WeakRef === 'undefined') {
  require('@ungap/weakrefs');
}

import { useCallback, useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';
import { Stack } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import { colors } from '@/theme';
import { initService } from '@/services';
import { markPerfEnd, markPerfStart } from '@/utils';

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getErrorMessage = (e: unknown) => {
    if (e instanceof Error && e.message.trim()) return e.message;
    return '未知错误，请稍后重试';
  };

  const prepare = useCallback(async () => {
    const perfStart = markPerfStart('app_bootstrap_ms');
    setError(null);
    setIsReady(false);
    setIsInitializing(true);
    try {
      const result = await initService.initialize();
      if (!result.success) {
        setError(result.error || '初始化失败，请重试');
        markPerfEnd('app_bootstrap_ms', perfStart);
        return;
      }
      setIsReady(true);
      markPerfEnd('app_bootstrap_ms', perfStart);
    } catch (e) {
      console.error('Initialization error:', e);
      setError(getErrorMessage(e));
      markPerfEnd('app_bootstrap_ms', perfStart);
    } finally {
      setIsInitializing(false);
    }
  }, []);

  useEffect(() => {
    ScreenOrientation.unlockAsync().catch(() => {});
    prepare();
  }, [prepare]);

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>应用启动失败</Text>
        <Text style={styles.errorDetail}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={prepare}
          accessibilityRole="button"
          accessibilityLabel="重试"
        >
          <Text style={styles.retryText}>重试</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!isReady || isInitializing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="island-demo" options={{ headerShown: false }} />
      <Stack.Screen name="settings" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="matching-game" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="games/counting" options={{ headerShown: false }} />
      <Stack.Screen name="games/sequence" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="games/addition" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="games/compare" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="games/pattern" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="games/flash-count" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="games/subtraction" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="games/listen-find" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="games/letter-match" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="games/letter-find" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="games/hanzi-picture" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="games/hanzi-listen" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="games/letter-sequence" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="games/letter-phonics" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="games/word-spell" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="games/hanzi-difference" options={{ headerShown: false, animation: 'slide_from_right' }} />
      <Stack.Screen name="games/hanzi-word" options={{ headerShown: false, animation: 'slide_from_right' }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  loadingText: { marginTop: 16, fontSize: 16, color: colors.text.secondary },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background, padding: 20 },
  errorText: { fontSize: 18, fontWeight: 'bold', color: colors.error, marginBottom: 8 },
  errorDetail: { fontSize: 14, color: colors.text.secondary, textAlign: 'center' },
  retryButton: {
    marginTop: 20,
    minWidth: 140,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryText: { color: colors.surface, fontSize: 18, fontWeight: 'bold' },
});
