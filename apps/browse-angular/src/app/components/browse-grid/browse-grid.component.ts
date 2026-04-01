import { Component, Input, Output, EventEmitter, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import type { Title } from '@streamhub/types';

const GENRE_GRADIENTS: Record<string, string> = {
  'Sci-Fi':        'linear-gradient(135deg, #1a1f4b, #3b82f6)',
  'Thriller':      'linear-gradient(135deg, #1f2937, #7f1d1d)',
  'Mystery':       'linear-gradient(135deg, #0f172a, #334155)',
  'Action':        'linear-gradient(135deg, #7c2d12, #f97316)',
  'Drama':         'linear-gradient(135deg, #0f766e, #1e293b)',
  'Psychological': 'linear-gradient(135deg, #312e81, #111827)',
  'Adventure':     'linear-gradient(135deg, #065f46, #0ea5e9)',
  'Crime':         'linear-gradient(135deg, #111827, #1f2937)',
};

@Component({
  selector: 'app-browse-grid',
  standalone: true,
  imports: [CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './browse-grid.component.html',
})
export class BrowseGridComponent {
  @Input() titles: Title[] = [];
  @Input() watchlistIds: Set<number> = new Set();
  @Output() titleClick = new EventEmitter<number>();
  @Output() watchlistToggle = new EventEmitter<{ titleId: number; add: boolean }>();

  getFallbackGradient(title: Title): string {
    return (
      title.genres.map(g => GENRE_GRADIENTS[g]).find(Boolean) ??
      'linear-gradient(135deg, #1a1f2e, #16213e)'
    );
  }

  onCardClick(e: Event): void {
    const detail = (e as CustomEvent<number>).detail;
    this.titleClick.emit(detail);
  }

  onWatchlistToggle(e: Event): void {
    const detail = (e as CustomEvent<{ titleId: number; add: boolean }>).detail;
    this.watchlistToggle.emit(detail);
  }
}
