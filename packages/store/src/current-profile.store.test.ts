import {
  $currentProfile,
  $profiles,
  setCurrentProfile,
  setProfiles,
  clearCurrentProfile,
} from './current-profile.store.js';
import type { Profile } from '@streamhub/types';

const mahesh: Profile = { id: 1, name: 'Mahesh', avatar: 'purple', ageGroup: 'adult' };
const guest: Profile = { id: 2, name: 'Guest', avatar: 'blue', ageGroup: 'adult' };

describe('current-profile.store', () => {
  beforeEach(() => {
    $currentProfile.set(null);
    $profiles.set([]);
  });

  it('initializes with null current profile', () => {
    expect($currentProfile.get()).toBeNull();
  });

  it('initializes with empty profiles list', () => {
    expect($profiles.get()).toEqual([]);
  });

  it('setCurrentProfile updates the active profile', () => {
    setCurrentProfile(mahesh);
    expect($currentProfile.get()).toEqual(mahesh);
  });

  it('setProfiles updates the profiles list', () => {
    setProfiles([mahesh, guest]);
    expect($profiles.get()).toHaveLength(2);
    expect($profiles.get()[0]).toEqual(mahesh);
    expect($profiles.get()[1]).toEqual(guest);
  });

  it('clearCurrentProfile resets active profile to null', () => {
    setCurrentProfile(mahesh);
    clearCurrentProfile();
    expect($currentProfile.get()).toBeNull();
  });

  it('replaces active profile correctly', () => {
    setCurrentProfile(mahesh);
    setCurrentProfile(guest);
    expect($currentProfile.get()).toEqual(guest);
  });

  it('setProfiles replaces the full list', () => {
    setProfiles([mahesh, guest]);
    setProfiles([guest]);
    expect($profiles.get()).toHaveLength(1);
    expect($profiles.get()[0]).toEqual(guest);
  });
});
