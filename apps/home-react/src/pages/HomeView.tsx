import React, { useCallback } from 'react';
import { useStore } from '@nanostores/react';
import { $currentProfile, $titleCache, addTitleToWatchlist } from '@streamhub/store';
import HeroBanner from '../components/HeroBanner.js';
import ContentRow from '../components/ContentRow.js';
import RecommendationRow from '../components/RecommendationRow.js';
import { useHomeRows } from '../hooks/useHomeRows.js';
import { LoadingSkeleton } from '@streamhub/ui-react';
import type { Title } from '@streamhub/types';

export default function HomeView() {
  const profile = useStore($currentProfile);
  const titleCache = useStore($titleCache);
  const { rows, isLoading } = useHomeRows();

  // Use first title from trending row as hero, fall back to title 109 (Dark Orbit)
  const heroTitle: Title | undefined =
    rows[0]?.titles[0] ?? titleCache.get(109);

  const handleTitleClick = useCallback(
    (titleId: number) => {
      const title = titleCache.get(titleId);
      if (title) {
        window.location.href = `/player/${title.slug}`;
      }
    },
    [titleCache],
  );

  const handleAddToWatchlist = useCallback(async (titleId: number) => {
    try {
      await addTitleToWatchlist(titleId);
    } catch (err) {
      console.error('[HomeView] Add to watchlist failed:', err);
    }
  }, []);

  if (!profile) {
    return (
      <div className="home-view home-view--loading">
        <LoadingSkeleton variant="banner" />
      </div>
    );
  }

  return (
    <div className="home-view">
      {heroTitle && (
        <HeroBanner
          title={heroTitle}
          onPlay={handleTitleClick}
          onAddToWatchlist={handleAddToWatchlist}
        />
      )}

      <div className="home-view__rows">
        <RecommendationRow onTitleClick={handleTitleClick} />

        {isLoading
          ? Array.from({ length: 3 }).map((_, i) => (
              <section key={i} className="content-row" aria-busy="true">
                <LoadingSkeleton variant="text" width="200px" height="24px" />
                <div className="content-row__scroll">
                  <LoadingSkeleton variant="card" count={5} />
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
