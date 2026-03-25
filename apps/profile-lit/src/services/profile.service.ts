import { getProfileById } from '@streamhub/api';
import { getPreferences, updatePreferences } from '@streamhub/api';
import type { Profile, UserPreference } from '@streamhub/types';

export interface ProfileWithPreferences {
  profile: Profile;
  preferences: UserPreference;
}

export async function loadProfileWithPreferences(
  profileId: number,
): Promise<ProfileWithPreferences> {
  const [profile, preferences] = await Promise.all([
    getProfileById(profileId),
    getPreferences(profileId),
  ]);

  if (!profile) {
    throw new Error(`Profile ${profileId} not found`);
  }

  return { profile, preferences };
}

export async function savePreferences(
  preferencesId: number,
  patch: Partial<UserPreference>,
): Promise<UserPreference> {
  return updatePreferences(preferencesId, patch);
}
