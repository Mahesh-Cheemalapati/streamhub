import { Component, Prop, Event, EventEmitter, h } from '@stencil/core';

@Component({
  tag: 'media-card',
  styleUrl: 'media-card.css',
  shadow: true,
})
export class MediaCard {
  /** The title's unique ID, emitted on click events */
  @Prop() titleId!: number;
  @Prop() cardTitle!: string;
  @Prop() thumbnail!: string;
  /** 'movie' | 'series' */
  @Prop() type!: string;
  @Prop() year!: number;
  @Prop() rating!: string;
  @Prop() inWatchlist = false;
  /** 0–100, shows a progress bar when between 1 and 99 */
  @Prop() completionPercent = 0;

  @Event() cardClick!: EventEmitter<number>;
  @Event() watchlistToggle!: EventEmitter<{ titleId: number; add: boolean }>;

  private handleCardClick = () => {
    this.cardClick.emit(this.titleId);
  };

  private handleWatchlistClick = (e: MouseEvent) => {
    e.stopPropagation();
    this.watchlistToggle.emit({ titleId: this.titleId, add: !this.inWatchlist });
  };

  render() {
    const showProgress =
      this.completionPercent > 0 && this.completionPercent < 100;

    return (
      <article class="media-card" onClick={this.handleCardClick} tabIndex={0} role="button"
        onKeyDown={(e: KeyboardEvent) => { if (e.key === 'Enter') this.handleCardClick(); }}
        aria-label={`${this.cardTitle}, ${this.type}, ${this.year}`}
      >
        <div class="media-card__thumbnail-wrapper">
          <img
            class="media-card__thumbnail"
            src={this.thumbnail}
            alt=""
            loading="lazy"
          />

          {showProgress && (
            <div class="media-card__progress" aria-hidden="true">
              <div
                class="media-card__progress-bar"
                style={{ width: `${this.completionPercent}%` }}
              />
            </div>
          )}

          <div class="media-card__overlay">
            <button
              class={`media-card__watchlist-btn ${this.inWatchlist ? 'is-active' : ''}`}
              onClick={this.handleWatchlistClick}
              aria-label={this.inWatchlist ? `Remove ${this.cardTitle} from list` : `Add ${this.cardTitle} to list`}
              aria-pressed={String(this.inWatchlist)}
            >
              {this.inWatchlist ? '✓' : '+'}
            </button>
          </div>
        </div>

        <div class="media-card__info">
          <h3 class="media-card__title">{this.cardTitle}</h3>
          <p class="media-card__meta">
            <span>{this.year}</span>
            <span class="media-card__meta-sep">·</span>
            <span>{this.type === 'series' ? 'Series' : 'Movie'}</span>
            <span class="media-card__meta-sep">·</span>
            <span>{this.rating}</span>
          </p>
        </div>
      </article>
    );
  }
}
