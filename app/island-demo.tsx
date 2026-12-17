import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRouter, type Href } from 'expo-router';
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { useSpeech } from '@/hooks/useSpeech';
import IslandGamePicker from '@/components/game/IslandGamePicker';
import { GAME_SECTIONS, type GameSection, type IslandGame } from '@/data/gameSections';
import { useCountingGameStore } from '@/stores/useCountingGameStore';
import { useMatchingGameStore } from '@/stores/useMatchingGameStore';
import { startIslandVisit } from '@/services/islandVisit';
import {
  STAR_LIMIT, decorAllowed, maskIsValid, loadProgress, saveProgress, type IslandProgress,
} from '@/services/islandProgress';

async function readIsland() {
  const asset = Asset.fromModule(require('../assets/rainbow-island.html'));
  await asset.downloadAsync();
  if (!asset.localUri) throw new Error('小岛资源缺少本地地址');
  return FileSystem.readAsStringAsync(asset.localUri);
}

export default function IslandDemo() {
  const router = useRouter();
  const web = useRef<WebView>(null);
  const navigation = useNavigation();
  const progress = useRef<IslandProgress>({ stars: 0, stamps: 0, decor: 0, completedIds: [] });
  const visit = useRef<ReturnType<typeof startIslandVisit>>();
  const [section, setSection] = useState<GameSection>();
  const [page, setPage] = useState<{ html: string }>();
  const [error, setError] = useState('');
  const { speakText, stopSpeaking, soundEnabled } = useSpeech();

  useEffect(() => {
    let open = true;
    Promise.all([readIsland(), loadProgress()])
      .then(([html, stored]) => {
        if (!open) return;
        progress.current = stored;
        setPage({ html });
      })
      .catch((e) => {
        console.warn('加载彩虹小岛失败', e);
        if (open) setError('小岛暂时打不开，请返回乐园再试。');
      });
    return () => {
      open = false;
      visit.current?.finish();
      visit.current = undefined;
      void stopSpeaking();
    };
  }, [stopSpeaking]);

  function updateProgress(change: Partial<IslandProgress>) {
    const next = { ...progress.current, ...change };
    progress.current = next;
    void saveProgress(next).catch((e) => console.warn('保存彩虹小岛进度失败', e));
  }

  function resume() {
    web.current?.injectJavaScript('window.islandResume?.();true;');
  }

  function closePicker() {
    setSection(undefined);
    resume();
  }

  function chooseGame(game: IslandGame) {
    if (visit.current || !navigation.isFocused()) return;
    // 这两款游戏在挂载时通过 effect 检查共享状态，先清掉上次残留的完成标记。
    if (game.id === 'matching') useMatchingGameStore.getState().initializeGame();
    if (game.id === 'counting') useCountingGameStore.getState().initGame(3);
    visit.current = startIslandVisit(game);
    setSection(undefined);
    void stopSpeaking();
    router.push({ pathname: game.route, params: { islandVisit: visit.current.key } } as Href);
  }

  useEffect(() => navigation.addListener('focus', () => {
    if (!visit.current) return;
    const game = visit.current.finish();
    visit.current = undefined;
    void stopSpeaking();
    if (!game) return resume();
    const stars = Math.min(STAR_LIMIT, progress.current.stars + 1);
    const completedIds = [...new Set([...progress.current.completedIds, game.id])];
    updateProgress({ stars, completedIds });
    web.current?.injectJavaScript(
      `window.returnFromGame(${stars},${JSON.stringify(game.id)},${JSON.stringify(game.title)});true;`
    );
  }), [navigation, stopSpeaking]);

  function onMessage({ nativeEvent }: WebViewMessageEvent) {
    let message: { event?: unknown; value?: unknown };
    try {
      message = JSON.parse(nativeEvent.data);
    } catch {
      return;
    }
    if (!message || typeof message !== 'object') return;
    switch (message.event) {
      case 'ready': {
        const { stars, decor, completedIds, stamps } = progress.current;
        const args = JSON.stringify([stars, soundEnabled, decor, completedIds, stamps]);
        web.current?.injectJavaScript(`window.restoreIsland(...${args});true;`);
        break;
      }
      case 'games': {
        if (visit.current || !navigation.isFocused()) return;
        const selected = GAME_SECTIONS.find((item) => item.id === message.value);
        if (!selected) return resume();
        setSection(selected);
        break;
      }
      case 'decor':
        if (decorAllowed(message.value, progress.current.stars)) {
          updateProgress({ decor: message.value });
        }
        break;
      case 'stamps':
        if (maskIsValid(message.value)) {
          updateProgress({ stamps: progress.current.stamps | message.value });
        }
        break;
      case 'back':
        router.back();
        break;
      case 'failed':
        setError('这台设备暂时无法显示三维小岛。');
        break;
      case 'stop':
        void stopSpeaking();
        break;
      case 'speak': {
        if (!message.value || typeof message.value !== 'object') return;
        const { id, text, lang } = message.value as Record<string, unknown>;
        if (typeof id !== 'number' || !Number.isSafeInteger(id) || id < 1) return;
        const onSettled = () => web.current?.injectJavaScript(`window.islandSpoken?.(${id});true;`);
        if (
          typeof text !== 'string' || !text.trim() || text.length > 60 ||
          (lang !== 'zh-CN' && lang !== 'en-US') ||
          !navigation.isFocused() || visit.current || section
        ) {
          onSettled();
          return;
        }
        // 小岛收到完成回执后自行安排下一句，原生端无需再叠加停顿。
        speakText(text, lang, { immediate: true, onSettled });
        break;
      }
      case 'award':
        if (typeof message.value !== 'number' || message.value !== progress.current.stars + 1 || message.value > STAR_LIMIT) return;
        updateProgress({ stars: message.value });
        break;
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      {page && !error ? (
        <WebView
          ref={web}
          source={page}
          originWhitelist={['*']}
          onShouldStartLoadWithRequest={({ url }) => url === 'about:blank' || url.startsWith('data:text/html')}
          onMessage={onMessage}
          scrollEnabled={false}
          bounces={false}
          onError={({ nativeEvent }) => {
            console.warn('打开彩虹小岛失败', nativeEvent.description);
            setError('小岛暂时打不开，请返回乐园再试。');
          }}
          onRenderProcessGone={() => setError('小岛已暂停，请返回乐园再试。')}
          onContentProcessDidTerminate={() => setError('小岛已暂停，请返回乐园再试。')}
          style={styles.screen}
        />
      ) : (
        <View style={styles.center}>
          {error ? <Text style={styles.text}>{error}</Text> : <ActivityIndicator size="large" />}
          <Pressable accessibilityRole="button" style={styles.button} onPress={() => router.back()}>
            <Text style={styles.text}>返回乐园</Text>
          </Pressable>
        </View>
      )}
      {section && !error && (
        <IslandGamePicker
          section={section}
          completedIds={progress.current.completedIds}
          onChoose={chooseGame}
          onClose={closePicker}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#9CE7FF' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24, padding: 20 },
  button: { backgroundColor: '#FFF8E8', paddingVertical: 14, paddingHorizontal: 28, borderRadius: 30 },
  text: { color: '#145577', fontSize: 19, fontWeight: '700' },
});
