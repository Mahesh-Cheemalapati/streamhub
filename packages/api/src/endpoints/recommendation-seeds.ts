import type { RecommendationSeed, RecommendationContext } from '@streamhub/types';
import { apiGet } from '../client.js';

export const getRecommendationSeeds = (
  profileId: number,
  context: RecommendationContext,
): Promise<RecommendationSeed[]> =>
  apiGet<RecommendationSeed[]>(
    `/api/recommendationSeeds?profileId=${profileId}&context=${context}`,
  );
