import { Injectable } from '@angular/core';
import { getTitles } from '@streamhub/api';
import { $titleCache, setTitles, ensureTitlesLoaded } from '@streamhub/store';
import type { Title } from '@streamhub/types';

@Injectable({ providedIn: 'root' })
export class BrowseApiService {
  /**
   * Returns the full titles catalog.
   * Reads from the shared store cache when warm; fetches + populates when cold.
   * This ensures the Angular app always uses the same data as the shell
   * without making redundant API calls.
   */
  async getAllTitles(): Promise<Title[]> {
    await ensureTitlesLoaded();
    return Array.from($titleCache.get().values()).sort(
      (a, b) => (b.popularity ?? 0) - (a.popularity ?? 0),
    );
  }

  /**
   * Subscribe to $titleCache and call the callback whenever titles change.
   * Returns an unsubscribe function.
   */
  subscribeTitles(cb: (titles: Title[]) => void): () => void {
    return $titleCache.subscribe(cache => {
      cb(Array.from(cache.values()).sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0)));
    });
  }

  filterByGenre(titles: Title[], genre: string): Title[] {
    if (!genre) return titles;
    return titles.filter(t => t.genres.includes(genre));
  }

  filterByType(titles: Title[], type: string): Title[] {
    if (!type) return titles;
    return titles.filter(t => t.type === type);
  }

  filterByQuery(titles: Title[], query: string): Title[] {
    if (!query) return titles;
    const q = query.toLowerCase();
    return titles.filter(
      t => t.title.toLowerCase().includes(q) || t.synopsis.toLowerCase().includes(q),
    );
  }

  getGenres(titles: Title[]): string[] {
    return [...new Set(titles.flatMap(t => t.genres))].sort();
  }
}
