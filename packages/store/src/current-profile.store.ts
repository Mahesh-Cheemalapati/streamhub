import { atom } from 'nanostores';
import type { Profile } from '@streamhub/types';

/** The currently active profile. Null until the user explicitly selects one. */
export const $currentProfile = atom<Profile | null>(null);

/** All available profiles loaded during bootstrap. */
export const $profiles = atom<Profile[]>([]);

export function setCurrentProfile(profile: Profile): void {
  $currentProfile.set(profile);
}

export function setProfiles(profiles: Profile[]): void {
  $profiles.set(profiles);
}

export function clearCurrentProfile(): void {
  $currentProfile.set(null);
}
