import { Platform } from 'react-native';
import * as Application from 'expo-application';
import * as FileSystem from 'expo-file-system';
import * as IntentLauncher from 'expo-intent-launcher';

const REPO = 'JsunDmer/DigitalParadise';
const RELEASE_API_URL = `https://api.github.com/repos/${REPO}/releases/latest`;
const CHECK_TIMEOUT_MS = 10000;

export const CURRENT_VERSION_NAME = Application.nativeApplicationVersion ?? '1.0.0';
export const CURRENT_VERSION_CODE = Number(Application.nativeBuildVersion ?? 0);

export interface UpdateInfo {
  versionCode: number;
  versionName: string;
  downloadUrl: string;
  releaseUrl: string;
  notes: string;
}

interface GitHubRelease {
  tag_name?: string;
  name?: string;
  body?: string;
  html_url?: string;
  assets?: { name: string; browser_download_url: string }[];
}

function parseVersionCodeFromTag(tag?: string): number {
  const match = String(tag ?? '').match(/build\.(\d+)/i);
  return match ? Number(match[1]) : 0;
}

export async function checkForUpdate(): Promise<UpdateInfo | null> {
  if (Platform.OS !== 'android') return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);
  let release: GitHubRelease;
  try {
    const response = await fetch(RELEASE_API_URL, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller.signal,
    });
    if (!response.ok) return null;
    release = (await response.json()) as GitHubRelease;
  } finally {
    clearTimeout(timer);
  }

  const apk = release.assets?.find((asset) => asset.name.toLowerCase().endsWith('.apk'));
  if (!apk) return null;

  const match = String(release.body ?? '').match(/versionCode:\s*(\d+)/i);
  const versionCode = match ? Number(match[1]) : parseVersionCodeFromTag(release.tag_name);
  if (!versionCode || versionCode <= CURRENT_VERSION_CODE) return null;

  return {
    versionCode,
    versionName: release.tag_name ?? release.name ?? `build ${versionCode}`,
    downloadUrl: apk.browser_download_url,
    releaseUrl: release.html_url ?? `https://github.com/${REPO}/releases`,
    notes: String(release.body ?? '').trim(),
  };
}

export async function downloadAndInstallApk(
  update: UpdateInfo,
  onProgress?: (progress: number) => void,
): Promise<void> {
  if (Platform.OS !== 'android') return;

  const targetUri = `${FileSystem.cacheDirectory}update-${update.versionCode}.apk`;
  await FileSystem.deleteAsync(targetUri, { idempotent: true });

  const download = FileSystem.createDownloadResumable(update.downloadUrl, targetUri, {}, (data) => {
    if (data.totalBytesExpectedToWrite > 0 && onProgress) {
      onProgress(data.totalBytesWritten / data.totalBytesExpectedToWrite);
    }
  });
  const result = await download.downloadAsync();
  if (!result?.uri) {
    throw new Error('APK 下载失败，请稍后重试');
  }

  const contentUri = await FileSystem.getContentUriAsync(result.uri);
  await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
    data: contentUri,
    type: 'application/vnd.android.package-archive',
    flags: 1,
  });
}
