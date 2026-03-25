import { atom } from 'nanostores';
import type { Profile } from '@streamhub/types';

/** The currently active profile. Null until bootstrapped. */
export const $currentProfile = atom<Profile | null>(null);

export function setCurrentProfile(profile: Profile): void {
  $currentProfile.set(profile);
}

export function clearCurrentProfile(): void {
  $currentProfile.set(null);
}
