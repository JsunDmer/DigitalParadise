import { Audio } from 'expo-av';
import { useSettingsStore } from '../stores/useSettingsStore';

export type SoundType = 'click' | 'success' | 'error';

const SOUND_SOURCES: Record<SoundType, number> = {
  click: require('../../assets/sounds/click.mp3') as number,
  success: require('../../assets/sounds/success.mp3') as number,
  error: require('../../assets/sounds/error.mp3') as number,
};

const SOUND_VOLUMES: Record<SoundType, number> = {
  click: 0.5,
  success: 0.3,
  error: 0.6,
};

const BACKGROUND_MUSIC_SOURCE = require('../../assets/sounds/background-music.mp3') as number;
const BACKGROUND_MUSIC_VOLUME = 0.25;

class AudioManager {
  private sounds = new Map<SoundType, Audio.Sound>();
  private backgroundMusic: Audio.Sound | null = null;
  private initPromise: Promise<void> | null = null;
  private lastPlayedAt = new Map<SoundType, number>();

  init(): Promise<void> {
    if (!this.initPromise) {
      this.initPromise = this.setup();
    }
    return this.initPromise;
  }

  private async setup(): Promise<void> {
    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });

      const { sound } = await Audio.Sound.createAsync(BACKGROUND_MUSIC_SOURCE, {
        volume: BACKGROUND_MUSIC_VOLUME,
        isLooping: true,
      });
      this.backgroundMusic = sound;
      await this.startMusicIfEnabled();
    } catch (error) {
      console.error('Failed to initialize audio:', error);
    }
  }

  async play(type: SoundType, volume?: number): Promise<void> {
    if (!useSettingsStore.getState().soundEnabled) return;

    const now = Date.now();
    if (type === 'click' && now - (this.lastPlayedAt.get(type) ?? 0) < 70) return;
    this.lastPlayedAt.set(type, now);

    try {
      const sound = await this.getSound(type);
      if (!sound) return;
      await sound.setVolumeAsync(volume ?? SOUND_VOLUMES[type]);
      await sound.replayAsync();
    } catch (error) {
      console.error(`Failed to play sound: ${type}`, error);
    }
  }

  private async getSound(type: SoundType): Promise<Audio.Sound | null> {
    const existing = this.sounds.get(type);
    if (existing) return existing;

    try {
      const { sound } = await Audio.Sound.createAsync(SOUND_SOURCES[type]);
      this.sounds.set(type, sound);
      return sound;
    } catch (error) {
      console.error(`Failed to load sound: ${type}`, error);
      return null;
    }
  }

  private async startMusicIfEnabled(): Promise<void> {
    if (!this.backgroundMusic || !useSettingsStore.getState().musicEnabled) return;

    try {
      const status = await this.backgroundMusic.getStatusAsync();
      if (status.isLoaded && !status.isPlaying) {
        await this.backgroundMusic.playAsync();
      }
    } catch (error) {
      console.error('Failed to play background music:', error);
    }
  }

  async playMusic(): Promise<void> {
    await this.init();
    await this.startMusicIfEnabled();
  }

  async pauseMusic(): Promise<void> {
    if (!this.backgroundMusic) return;
    try {
      await this.backgroundMusic.pauseAsync();
    } catch (error) {
      console.error('Failed to pause background music:', error);
    }
  }

  async stopMusic(): Promise<void> {
    if (!this.backgroundMusic) return;
    try {
      await this.backgroundMusic.stopAsync();
    } catch (error) {
      console.error('Failed to stop background music:', error);
    }
  }

  async stopAll(): Promise<void> {
    const pending: Promise<unknown>[] = [this.stopMusic()];
    this.sounds.forEach((sound) => {
      pending.push(sound.stopAsync().catch(() => {}));
    });
    await Promise.all(pending);
  }
}

export const audioManager = new AudioManager();

useSettingsStore.subscribe((state, previousState) => {
  if (state.musicEnabled === previousState.musicEnabled) return;
  if (state.musicEnabled) {
    void audioManager.playMusic();
  } else {
    void audioManager.pauseMusic();
  }
});
