import { atom } from 'nanostores';
import type { RecommendationResult, RecommendationContext } from '@streamhub/types';

export interface RecommendationCache {
  context: RecommendationContext;
  profileId: number;
  results: RecommendationResult[];
  /** Unix ms timestamp when this was computed */
  computedAt: number;
}

/** Cached recommendation results keyed by `${profileId}:${context}` */
export const $recommendations = atom<Map<string, RecommendationCache>>(new Map());

export function setRecommendations(
  profileId: number,
  context: RecommendationContext,
  results: RecommendationResult[],
): void {
  const key = `${profileId}:${context}`;
  const map = new Map($recommendations.get());
  map.set(key, { context, profileId, results, computedAt: Date.now() });
  $recommendations.set(map);
}

export function getRecommendations(
  profileId: number,
  context: RecommendationContext,
): RecommendationResult[] | null {
  const key = `${profileId}:${context}`;
  return $recommendations.get().get(key)?.results ?? null;
}

/** Return true if cached results are still fresh (within TTL ms, default 5 min) */
export function areRecommendationsFresh(
  profileId: number,
  context: RecommendationContext,
  ttlMs = 5 * 60 * 1000,
): boolean {
  const key = `${profileId}:${context}`;
  const cached = $recommendations.get().get(key);
  if (!cached) return false;
  return Date.now() - cached.computedAt < ttlMs;
}
