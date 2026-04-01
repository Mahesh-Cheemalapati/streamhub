import { Component, Prop, Event, EventEmitter, State, h } from '@stencil/core';

const GENRE_GRADIENTS: Record<string, string> = {
  'Sci-Fi': 'linear-gradient(135deg, #1a1f4b, #3b82f6)',
  'Thriller': 'linear-gradient(135deg, #1f2937, #7f1d1d)',
  'Mystery': 'linear-gradient(135deg, #0f172a, #334155)',
  'Action': 'linear-gradient(135deg, #7c2d12, #f97316)',
  'Drama': 'linear-gradient(135deg, #0f766e, #1e293b)',
  'Psychological': 'linear-gradient(135deg, #312e81, #111827)',
  'Adventure': 'linear-gradient(135deg, #065f46, #0ea5e9)',
  'Crime': 'linear-gradient(135deg, #111827, #1f2937)',
};

const MOOD_OVERLAYS: Record<string, string> = {
  'intense': 'rgba(255,0,0,0.1)',
  'tense': 'rgba(255,0,0,0.05)',
  'emotional': 'rgba(255,255,255,0.05)',
  'eerie': 'rgba(139,92,246,0.08)',
  'uplifting': 'rgba(34,197,94,0.08)',
};

const DEFAULT_GRADIENT = 'linear-gradient(135deg, #1a1f2e, #16213e)';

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
  /** Pre-computed CSS gradient string for the fallback background */
  @Prop() fallbackGradient?: string;
  /** Primary genre used to compute fallback gradient if fallbackGradient is not provided */
  @Prop() primaryGenre?: string;
  /** Mood string used to add a tint overlay on the fallback */
  @Prop() mood?: string;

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

  private computeFallbackGradient(): string {
    if (this.fallbackGradient) return this.fallbackGradient;
    const base = (this.primaryGenre && GENRE_GRADIENTS[this.primaryGenre]) ?? DEFAULT_GRADIENT;
    const overlay = this.mood ? MOOD_OVERLAYS[this.mood] : undefined;
    return overlay
      ? `linear-gradient(${overlay}, ${overlay}), ${base}`
      : base;
  }

  render() {
    const showProgress = this.completionPercent > 0 && this.completionPercent < 100;
    const showBadges = this.isNewRelease || this.isTrending;
    const initial = this.cardTitle?.[0]?.toUpperCase() ?? '?';
    const showFallback = this.imgError || !this.thumbnail;
    const fallbackBg = this.computeFallbackGradient();

    return (
      <article
        class="media-card"
        onClick={this.handleCardClick}
        tabIndex={0}
        role="button"
        onKeyDown={(e: KeyboardEvent) => { if (e.key === 'Enter') this.handleCardClick(); }}
        aria-label={`${this.cardTitle}, ${this.type}, ${this.year}`}
      >
        <div class={`media-card__thumbnail-wrapper${showFallback ? ' is-fallback' : ''}`}>
          {showFallback
            ? (
              <div class="media-card__fallback" style={{ background: fallbackBg }} aria-hidden="true">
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
