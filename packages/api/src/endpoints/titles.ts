import type { Title } from '@streamhub/types';
import { apiGet } from '../client.js';

export const getTitles = (): Promise<Title[]> => apiGet<Title[]>('/api/titles');

export const getTitleById = (id: number): Promise<Title> => apiGet<Title>(`/api/titles/${id}`);

/** json-server returns an array when filtering by query param */
export const getTitleBySlug = (slug: string): Promise<Title[]> =>
  apiGet<Title[]>(`/api/titles?slug=${encodeURIComponent(slug)}`);
