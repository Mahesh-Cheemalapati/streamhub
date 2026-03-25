import type { Profile } from '@streamhub/types';
import { apiGet } from '../client.js';

export const getProfiles = (): Promise<Profile[]> => apiGet<Profile[]>('/api/profiles');

export const getProfileById = (id: number): Promise<Profile> =>
  apiGet<Profile>(`/api/profiles/${id}`);
