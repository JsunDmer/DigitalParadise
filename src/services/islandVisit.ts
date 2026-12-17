import type { IslandGame } from '@/data/gameSections';

// The URL carries only a visit ID. A late success from a previous screen cannot
// mark a new visit, even when the same game is opened again immediately.
let nextVisit = 0;
let activeVisit: { key: string; completed: boolean } | undefined;

export function startIslandVisit(game: IslandGame) {
  const visit = { key: String(++nextVisit), completed: false };
  activeVisit = visit;
  return {
    key: visit.key,
    finish() {
      if (activeVisit !== visit) return;
      activeVisit = undefined;
      return visit.completed ? game : undefined;
    },
  };
}

export function recordIslandSuccess(key: string) {
  if (activeVisit?.key === key) activeVisit.completed = true;
}
