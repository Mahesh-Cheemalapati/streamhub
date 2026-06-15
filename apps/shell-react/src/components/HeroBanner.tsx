import type React from 'react';
import type { Title } from '@streamhub/types';
import { AppButton, AppBadge, getTitleFallbackGradient } from '@streamhub/ui-react';

interface HeroBannerProps {
  title: Title;
  inWatchlist: boolean;
  onPlay: (titleId: number) => void;
  onWatchlistToggle: (titleId: number) => void;
}

export default function HeroBanner({
  title,
  inWatchlist,
  onPlay,
  onWatchlistToggle,
}: HeroBannerProps) {
  const backdropStyle: React.CSSProperties = title.heroImage
    ? { backgroundImage: `url(${title.heroImage})`, pointerEvents: 'none' }
    : { background: getTitleFallbackGradient(title.genres, title.mood), pointerEvents: 'none' };

  return (
    <section className="hero-banner" data-testid="hero-banner" aria-label={`Featured: ${title.title}`}>
      {/* pointer-events: none so the overlays never block button clicks */}
      <div
        className="hero-banner__backdrop"
        style={backdropStyle}
        aria-hidden="true"
      />
      <div
        className="hero-banner__gradient"
        style={{ pointerEvents: 'none' }}
        aria-hidden="true"
      />

      <div className="hero-banner__content">
        <div className="hero-banner__badges">
          <AppBadge variant="default" label={title.type === 'series' ? 'Series' : 'Movie'} />
          <AppBadge variant="info" label={title.rating} />
          {title.matchScore !== undefined && (
            <AppBadge variant="success" label={`${title.matchScore}% Match`} />
          )}
          <span className="hero-banner__year">{title.year}</span>
        </div>

        <h1 className="hero-banner__title">{title.title}</h1>
        <p className="hero-banner__synopsis">{title.synopsis}</p>

        <div className="hero-banner__genres" aria-label="Genres">
          {title.genres.map(genre => (
            <span key={genre} className="hero-banner__genre-chip">{genre}</span>
          ))}
        </div>

        <div className="hero-banner__actions">
          <AppButton variant="primary" size="lg" onButtonClick={() => onPlay(title.id)}>
            ▶ Play
          </AppButton>
          <AppButton
            variant="secondary"
            size="lg"
            onButtonClick={() => onWatchlistToggle(title.id)}
          >
            {inWatchlist ? '✓ In My List' : '+ My List'}
          </AppButton>
        </div>
      </div>
    </section>
  );
}
