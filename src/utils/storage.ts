export interface Counts {
  totalBlames: number;
  selfBlames: number;
}

export function parseStoredAchievements(
  raw: string | null,
  knownIds: readonly string[],
): Record<string, number> {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const result: Record<string, number> = {};
    for (const id of knownIds) {
      const value = (parsed as Record<string, unknown>)[id];
      if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
        result[id] = value;
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function parseStoredCounts(raw: string | null): Counts {
  if (!raw) return { totalBlames: 0, selfBlames: 0 };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { totalBlames: 0, selfBlames: 0 };
    }
    const obj = parsed as Record<string, unknown>;
    const totalBlames =
      typeof obj.totalBlames === 'number' && Number.isSafeInteger(obj.totalBlames) && obj.totalBlames >= 0
        ? obj.totalBlames
        : 0;
    const rawSelf =
      typeof obj.selfBlames === 'number' && Number.isSafeInteger(obj.selfBlames) && obj.selfBlames >= 0
        ? obj.selfBlames
        : 0;
    return {
      totalBlames,
      selfBlames: Math.min(rawSelf, totalBlames),
    };
  } catch {
    return { totalBlames: 0, selfBlames: 0 };
  }
}
