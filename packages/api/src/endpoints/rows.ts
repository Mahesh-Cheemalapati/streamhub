import type { ContentRow } from '@streamhub/types';
import { apiGet } from '../client.js';

export const getRows = (): Promise<ContentRow[]> => apiGet<ContentRow[]>('/api/rows');

export const getRowByKey = (key: string): Promise<ContentRow[]> =>
  apiGet<ContentRow[]>(`/api/rows?key=${encodeURIComponent(key)}`);
