import { Component, Input, Output, EventEmitter, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import type { Title } from '@streamhub/types';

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

  onCardClick(e: Event): void {
    const detail = (e as CustomEvent<number>).detail;
    this.titleClick.emit(detail);
  }

  onWatchlistToggle(e: Event): void {
    const detail = (e as CustomEvent<{ titleId: number; add: boolean }>).detail;
    this.watchlistToggle.emit(detail);
  }
}
