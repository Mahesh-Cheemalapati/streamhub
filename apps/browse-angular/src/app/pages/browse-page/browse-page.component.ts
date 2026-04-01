import { Component, OnInit, OnDestroy, ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import type { Title } from '@streamhub/types';
import { BrowseApiService } from '../../services/browse-api.service';
import { GenreFilterComponent } from '../../components/genre-filter/genre-filter.component';
import { BrowseGridComponent } from '../../components/browse-grid/browse-grid.component';
import {
  $watchlistTitleIds,
  toggleWatchlist,
  notifyShellNav,
  notifyShellWatchlistChanged,
  isInsideShell,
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

  private unsubs: Unsubscribe[] = [];

  constructor(
    private browseApi: BrowseApiService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.isLoading = true;

    // Pre-fill search query from URL param (forwarded by FrameHost)
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) this.searchQuery = q;

    // Subscribe to title cache — updates whenever bootstrapApp / ensureTitlesLoaded runs
    this.unsubs.push(
      this.browseApi.subscribeTitles(titles => {
        this.allTitles = titles;
        this.genres = this.browseApi.getGenres(titles);
        this.applyFilters();
        if (titles.length > 0) this.isLoading = false;
        this.cdr.markForCheck();
      }),
    );

    // Subscribe to watchlist changes
    this.unsubs.push(
      $watchlistTitleIds.subscribe(ids => {
        this.watchlistIds = new Set(ids);
        this.cdr.markForCheck();
      }),
    );
  }

  ngOnDestroy(): void {
    this.unsubs.forEach(u => u());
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

  onTitleClick(titleId: number): void {
    const title = this.allTitles.find(t => t.id === titleId);
    if (!title) return;
    const path = `/player/${title.slug}`;
    if (isInsideShell()) {
      // Let the shell handle navigation via React Router
      notifyShellNav(path);
    } else {
      window.location.href = path;
    }
  }

  async onWatchlistToggle(event: { titleId: number; add: boolean }): Promise<void> {
    try {
      await toggleWatchlist(event.titleId);
      // Inform the shell so its header / home page can update watchlist state
      notifyShellWatchlistChanged();
    } catch (err) {
      console.error('[BrowsePage] Watchlist toggle failed:', err);
    }
  }
}
