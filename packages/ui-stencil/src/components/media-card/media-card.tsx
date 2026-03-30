import { Component, Prop, Event, EventEmitter, State, h } from '@stencil/core';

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
  /** Personalised match score 0–100, shown as "92% Match" */
  @Prop() matchScore?: number;
  /** Shows a TRENDING badge in the top-left corner */
  @Prop() isTrending = false;
  /** Shows a NEW badge in the top-left corner */
  @Prop() isNewRelease = false;

  @State() private imgError = false;

  @Event() cardClick!: EventEmitter<number>;
  @Event() watchlistToggle!: EventEmitter<{ titleId: number; add: boolean }>;

  private handleCardClick = () => {
    this.cardClick.emit(this.titleId);
  };

  private handleWatchlistClick = (e: MouseEvent) => {
    e.stopPropagation();
    this.watchlistToggle.emit({ titleId: this.titleId, add: !this.inWatchlist });
  };

  private handleImageError = () => {
    this.imgError = true;
  };

  render() {
    const showProgress = this.completionPercent > 0 && this.completionPercent < 100;
    const showBadges = this.isNewRelease || this.isTrending;
    const initial = this.cardTitle?.[0]?.toUpperCase() ?? '?';

    return (
      <article
        class="media-card"
        onClick={this.handleCardClick}
        tabIndex={0}
        role="button"
        onKeyDown={(e: KeyboardEvent) => { if (e.key === 'Enter') this.handleCardClick(); }}
        aria-label={`${this.cardTitle}, ${this.type}, ${this.year}`}
      >
        <div class={`media-card__thumbnail-wrapper${this.imgError ? ' is-error' : ''}`}>
          {this.imgError
            ? (
              <div class="media-card__fallback" aria-hidden="true">
                <span class="media-card__fallback-initial">{initial}</span>
              </div>
            )
            : (
              <img
                class="media-card__thumbnail"
                src={this.thumbnail}
                alt=""
                loading="lazy"
                onError={this.handleImageError}
              />
            )
          }

          {showBadges && (
            <div class="media-card__badges">
              {this.isNewRelease && (
                <span class="media-card__badge media-card__badge--new">NEW</span>
              )}
              {this.isTrending && (
                <span class="media-card__badge media-card__badge--trending">TRENDING</span>
              )}
            </div>
          )}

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
          {this.matchScore !== undefined && (
            <p class="media-card__match">
              <span class="media-card__match-score">{this.matchScore}% Match</span>
            </p>
          )}
        </div>
      </article>
    );
  }
}
