import React from 'react';
import type { Title } from '@streamhub/types';
import { AppButton, AppBadge } from '@streamhub/ui-react';

interface HeroBannerProps {
  title: Title;
  onPlay: (titleId: number) => void;
  onAddToWatchlist: (titleId: number) => void;
}

export default function HeroBanner({ title, onPlay, onAddToWatchlist }: HeroBannerProps) {
  return (
    <section className="hero-banner" aria-label={`Featured: ${title.title}`}>
      <div
        className="hero-banner__backdrop"
        style={{ backgroundImage: `url(${title.heroImage})` }}
        aria-hidden="true"
      />
      <div className="hero-banner__gradient" aria-hidden="true" />

      <div className="hero-banner__content">
        <div className="hero-banner__badges">
          <AppBadge variant="default" label={title.type === 'series' ? 'Series' : 'Movie'} />
          <AppBadge variant="info" label={title.rating} />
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
          <AppButton variant="secondary" size="lg" onButtonClick={() => onAddToWatchlist(title.id)}>
            + My List
          </AppButton>
        </div>
      </div>
    </section>
  );
}
