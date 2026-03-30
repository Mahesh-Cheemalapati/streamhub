import { useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@nanostores/react';
import {
  $currentProfile,
  $titleCache,
  $featuredByProfile,
  $watchlistTitleIds,
  addTitleToWatchlist,
  removeTitleFromWatchlist,
  getWatchlistEntry,
  computeRecommendations,
} from '@streamhub/store';
import { LoadingSkeleton } from '@streamhub/ui-react';
import HeroBanner from '../components/HeroBanner.js';
import ContentRow from '../components/ContentRow.js';
import { useHomeRows } from '../hooks/useHomeRows.js';
import type { Title } from '@streamhub/types';

export default function HomePage() {
  const navigate = useNavigate();
  const profile = useStore($currentProfile);
  const titleCache = useStore($titleCache);
  const featuredByProfile = useStore($featuredByProfile);
  const watchlistIds = useStore($watchlistTitleIds);
  const { rows, isLoading } = useHomeRows();

  // Trigger recommendations once per profile
  useEffect(() => {
    if (!profile) return;
    computeRecommendations('home').catch(console.error);
  }, [profile?.id]);

  // Hero: prefer profile-specific featured title, fall back to first row title
  const featuredId = profile ? featuredByProfile[profile.id] : undefined;
  const heroTitle: Title | undefined =
    (featuredId ? titleCache.get(featuredId) : undefined) ??
    rows[0]?.titles[0] ??
    titleCache.get(101);

  const handleTitleClick = useCallback(
    (titleId: number) => {
      const title = titleCache.get(titleId);
      if (title) navigate(`/player/${title.slug}`);
    },
    [titleCache, navigate],
  );

  const handleHeroWatchlistToggle = useCallback(
    async (titleId: number) => {
      try {
        if (watchlistIds.has(titleId)) {
          const entry = getWatchlistEntry(titleId);
          if (entry) await removeTitleFromWatchlist(entry.id);
        } else {
          await addTitleToWatchlist(titleId);
        }
      } catch (err) {
        console.error('[HomePage] Watchlist toggle failed:', err);
      }
    },
    [watchlistIds],
  );

  return (
    <div className="page-content">
      {/* Hero banner — full bleed, no extra padding */}
      {isLoading && !heroTitle ? (
        <LoadingSkeleton variant="banner" />
      ) : heroTitle ? (
        <HeroBanner
          title={heroTitle}
          inWatchlist={watchlistIds.has(heroTitle.id)}
          onPlay={handleTitleClick}
          onWatchlistToggle={handleHeroWatchlistToggle}
        />
      ) : null}

      {/* Content rails */}
      <div className="home-view__rows">
        {isLoading
          ? Array.from({ length: 3 }).map((_, i) => (
              <section key={i} className="content-row" aria-busy="true">
                <LoadingSkeleton variant="text" width="200px" height="24px" />
                <div className="content-row__scroll">
                  <LoadingSkeleton variant="card" count={6} />
                </div>
              </section>
            ))
          : rows.map(({ row, titles }) => (
              <ContentRow
                key={row.id}
                rowTitle={row.title}
                titles={titles}
                onTitleClick={handleTitleClick}
              />
            ))}
      </div>
    </div>
  );
}
