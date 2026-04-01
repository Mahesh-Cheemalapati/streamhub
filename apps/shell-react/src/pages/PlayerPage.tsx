import { useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '@nanostores/react';
import { getTitleFallbackGradient } from '@streamhub/ui-react';
import {
  $titleCache,
  $rowCache,
  addTitleToWatchlist,
  removeTitleFromWatchlist,
  getWatchlistEntry,
  $watchlistTitleIds,
} from '@streamhub/store';
import { AppButton, AppBadge, MediaCard, RowTitle } from '@streamhub/ui-react';
import type { Title } from '@streamhub/types';

export default function PlayerPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const titleCache = useStore($titleCache);
  const rowCache = useStore($rowCache);
  const watchlistIds = useStore($watchlistTitleIds);

  // Find title by slug
  const title: Title | undefined = slug
    ? Array.from(titleCache.values()).find(t => t.slug === slug)
    : undefined;

  const handleTitleClick = useCallback(
    (titleId: number) => {
      const t = titleCache.get(titleId);
      if (t) navigate(`/player/${t.slug}`);
    },
    [titleCache, navigate],
  );

  const handleWatchlistToggle = useCallback(
    async ({ titleId, add }: { titleId: number; add: boolean }) => {
      try {
        if (add) {
          await addTitleToWatchlist(titleId);
        } else {
          const entry = getWatchlistEntry(titleId);
          if (entry) await removeTitleFromWatchlist(entry.id);
        }
      } catch (err) {
        console.error('[PlayerPage] Watchlist toggle failed:', err);
      }
    },
    [],
  );

  // Build "More Like This" — titles from same genres, excluding current
  const moreLikeThis: Title[] = title
    ? Array.from(titleCache.values())
        .filter(t => t.id !== title.id && t.genres.some(g => title.genres.includes(g)))
        .slice(0, 10)
    : rowCache[0]?.titleIds.map(id => titleCache.get(id)).filter((t): t is Title => !!t).slice(0, 10) ?? [];

  if (!title) {
    return (
      <div className="player-page">
        <div className="player-section" style={{ height: '60vh' }}>
          <p style={{ color: 'var(--color-text-muted)', position: 'relative', zIndex: 2 }}>
            Title not found.{' '}
            <button
              style={{ color: 'var(--color-brand-primary)', background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => navigate('/home')}
            >
              Go home
            </button>
          </p>
        </div>
      </div>
    );
  }

  const inWatchlist = watchlistIds.has(title.id);

  return (
    <div className="player-page">
      {/* ── Video player area ── */}
      <section
        className="player-section"
        aria-label={`Now playing: ${title.title}`}
      >
        <div
          className="player-section__backdrop"
          style={
            (title.heroImage ?? title.thumbnail)
              ? { backgroundImage: `url(${title.heroImage ?? title.thumbnail})`, pointerEvents: 'none' }
              : { background: getTitleFallbackGradient(title.genres, title.mood), pointerEvents: 'none' }
          }
          aria-hidden="true"
        />
        <button
          className="player-section__play-btn"
          aria-label={`Play ${title.title}`}
        >
          ▶
        </button>
      </section>

      {/* ── Title metadata ── */}
      <div className="player-meta">
        <div className="player-meta__badges">
          <AppBadge variant="default" label={title.type === 'series' ? 'Series' : 'Movie'} />
          <AppBadge variant="info" label={title.rating} />
          <AppBadge variant="success" label={`${title.criticsScore}% score`} />
          <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
            {title.year} · {title.durationMinutes} min
          </span>
        </div>

        <h1 className="player-meta__title">{title.title}</h1>
        <p className="player-meta__synopsis">{title.synopsis}</p>

        <div className="player-meta__actions">
          <AppButton variant="primary" size="lg">
            ▶ Play
          </AppButton>
          <AppButton
            variant="secondary"
            size="lg"
            onButtonClick={() =>
              handleWatchlistToggle({ titleId: title.id, add: !inWatchlist })
            }
          >
            {inWatchlist ? '✓ In My List' : '+ My List'}
          </AppButton>
          <AppButton variant="ghost" size="lg" onButtonClick={() => navigate(-1)}>
            ← Back
          </AppButton>
        </div>
      </div>

      {/* ── More Like This ── */}
      {moreLikeThis.length > 0 && (
        <div className="player-more">
          <RowTitle label="More Like This" />
          <div className="content-row__scroll" role="list">
            {moreLikeThis.map(t => (
              <div key={t.id} className="content-row__item" role="listitem">
                <MediaCard
                  titleId={t.id}
                  cardTitle={t.title}
                  thumbnail={t.thumbnail}
                  type={t.type}
                  year={t.year}
                  rating={t.rating}
                  matchScore={t.matchScore}
                  isTrending={t.isTrending ?? false}
                  isNewRelease={t.isNewRelease ?? false}
                  inWatchlist={watchlistIds.has(t.id)}
                  genres={t.genres}
                  mood={t.mood}
                  onCardClick={handleTitleClick}
                  onWatchlistToggle={handleWatchlistToggle}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
