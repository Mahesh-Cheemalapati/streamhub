import { getRows, getTitles } from '@streamhub/api';
import type { ContentRow, Title } from '@streamhub/types';

export interface HomeData {
  rows: ContentRow[];
  titleMap: Map<number, Title>;
}

/** Load all home data in a single parallel batch */
export async function loadHomeData(): Promise<HomeData> {
  const [rows, titles] = await Promise.all([getRows(), getTitles()]);
  const titleMap = new Map(titles.map(t => [t.id, t]));
  return { rows, titleMap };
}
