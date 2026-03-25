import { Injectable } from '@angular/core';
import { getTitles } from '@streamhub/api';
import type { Title } from '@streamhub/types';

@Injectable({ providedIn: 'root' })
export class BrowseApiService {
  async getAllTitles(): Promise<Title[]> {
    return getTitles();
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
