import type { UserPreference } from '@streamhub/types';
import { apiGet, apiPatch } from '../client.js';

/** Returns array; first entry is the preference for this profile */
export const getPreferences = (profileId: number): Promise<UserPreference> =>
  apiGet<UserPreference[]>(`/api/preferences?profileId=${profileId}`).then(results => {
    const pref = results[0];
    if (!pref) throw new Error(`No preferences found for profile ${profileId}`);
    return pref;
  });

export const updatePreferences = (
  id: number,
  patch: Partial<UserPreference>,
): Promise<UserPreference> => apiPatch<UserPreference>(`/api/preferences/${id}`, patch);
