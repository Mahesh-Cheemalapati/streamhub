import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-genre-filter',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './genre-filter.component.html',
})
export class GenreFilterComponent {
  @Input() genres: string[] = [];
  @Input() selectedGenre = '';
  @Output() genreChange = new EventEmitter<string>();

  selectGenre(genre: string): void {
    // Toggle: selecting the current genre clears the filter
    this.genreChange.emit(genre === this.selectedGenre ? '' : genre);
  }
}
