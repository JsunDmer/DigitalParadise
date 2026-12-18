import AsyncStorage from '@react-native-async-storage/async-storage';
import { readTurns, applyRound } from '../../island/tasks';
import { GAME_SECTIONS } from '@/data/gameSections';

const OLD_STARS_KEY = 'digital-paradise-island-stars-v1';
const PROGRESS_KEY = 'digital-paradise-island-progress-v2';
const gameIds = new Set(GAME_SECTIONS.flatMap(section => section.games.map(game => game.id)));
const ISLAND_ITEMS = 5;
export const STAR_LIMIT = 9999;

export interface IslandProgress {
  stars: number;
  decor: number;
  stamps: number;
  completedIds: string[];
  turns: Record<string, number>;
}

export function maskIsValid(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < (1 << ISLAND_ITEMS);
}

export function decorAllowed(value: unknown, stars: number): value is number {
  return maskIsValid(value) && value < (1 << Math.min(stars, ISLAND_ITEMS));
}

export function parseProgress(raw: string | null, previous: string | null): IslandProgress {
  let saved: Partial<IslandProgress> = {};
  if (raw) {
    try {
      saved = JSON.parse(raw) ?? {};
    } catch (error) {
      console.warn('读取小岛进度失败，尝试恢复旧星星', error);
    }
  }
  const count = saved.stars ?? Number(previous);
  const stars = Number.isInteger(count) && count >= 0 && count <= STAR_LIMIT ? count : 0;
  const ids = Array.isArray(saved.completedIds) ? saved.completedIds : [];
  // 初版只有摘苹果一种奖励，升级时给已有星星的孩子补上这枚贴纸。
  const stamps = maskIsValid(saved.stamps) ? saved.stamps : stars ? 1 : 0;
  return {
    stars,
    decor: decorAllowed(saved.decor, stars) ? saved.decor : 0,
    stamps,
    turns: readTurns(saved.turns, stamps, stars),
    completedIds: [...new Set(ids.filter(id => gameIds.has(id)))],
  };
}

export { applyRound };

export async function loadProgress() {
  const values = await AsyncStorage.multiGet([PROGRESS_KEY, OLD_STARS_KEY]);
  return parseProgress(values[0][1], values[1][1]);
}

export async function saveProgress(progress: IslandProgress) {
  await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}
