import { Component, OnInit, OnDestroy, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import type { Title } from '@streamhub/types';
import { BrowseApiService } from '../../services/browse-api.service';
import { GenreFilterComponent } from '../../components/genre-filter/genre-filter.component';
import { BrowseGridComponent } from '../../components/browse-grid/browse-grid.component';
import {
  $watchlistTitleIds,
  addTitleToWatchlist,
  removeTitleFromWatchlist,
  getWatchlistEntry,
} from '@streamhub/store';
import type { Unsubscribe } from 'nanostores';

@Component({
  selector: 'app-browse-page',
  standalone: true,
  imports: [CommonModule, FormsModule, GenreFilterComponent, BrowseGridComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './browse-page.component.html',
  styleUrl: './browse-page.component.css',
})
export class BrowsePageComponent implements OnInit, OnDestroy {
  allTitles: Title[] = [];
  filteredTitles: Title[] = [];
  genres: string[] = [];
  selectedGenre = '';
  selectedType = '';
  searchQuery = '';
  isLoading = true;
  watchlistIds: Set<number> = new Set();

  private unsubscribeWatchlist?: Unsubscribe;

  constructor(private browseApi: BrowseApiService) {}

  async ngOnInit(): Promise<void> {
    this.isLoading = true;
    try {
      this.allTitles = await this.browseApi.getAllTitles();
      this.genres = this.browseApi.getGenres(this.allTitles);
      this.applyFilters();

      // React to watchlist store changes
      this.unsubscribeWatchlist = $watchlistTitleIds.subscribe(ids => {
        this.watchlistIds = new Set(ids);
      });
    } finally {
      this.isLoading = false;
    }
  }

  ngOnDestroy(): void {
    this.unsubscribeWatchlist?.();
  }

  onGenreChange(genre: string): void {
    this.selectedGenre = genre;
    this.applyFilters();
  }

  onTypeChange(type: string): void {
    this.selectedType = type;
    this.applyFilters();
  }

  onQueryChange(query: string): void {
    this.searchQuery = query;
    this.applyFilters();
  }

  private applyFilters(): void {
    let result = this.allTitles;
    result = this.browseApi.filterByGenre(result, this.selectedGenre);
    result = this.browseApi.filterByType(result, this.selectedType);
    result = this.browseApi.filterByQuery(result, this.searchQuery);
    this.filteredTitles = result;
  }

  async onTitleClick(titleId: number): Promise<void> {
    const title = this.allTitles.find(t => t.id === titleId);
    if (title) window.location.href = `/player/${title.slug}`;
  }

  async onWatchlistToggle(event: { titleId: number; add: boolean }): Promise<void> {
    try {
      if (event.add) {
        await addTitleToWatchlist(event.titleId);
      } else {
        const entry = getWatchlistEntry(event.titleId);
        if (entry) await removeTitleFromWatchlist(entry.id);
      }
    } catch (err) {
      console.error('[BrowsePage] Watchlist update failed:', err);
    }
  }
}
