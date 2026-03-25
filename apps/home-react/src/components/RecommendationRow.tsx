import React from 'react';
import { RowTitle, MediaCard, LoadingSkeleton } from '@streamhub/ui-react';
import { useStore } from '@nanostores/react';
import {
  $watchlistTitleIds,
  addTitleToWatchlist,
  removeTitleFromWatchlist,
  getWatchlistEntry,
} from '@streamhub/store';
import { useRecommendations } from '../hooks/useRecommendations.js';

interface RecommendationRowProps {
  onTitleClick: (titleId: number) => void;
}

export default function RecommendationRow({ onTitleClick }: RecommendationRowProps) {
  const watchlistIds = useStore($watchlistTitleIds);
  const { recommendations, isLoading } = useRecommendations();

  // Don't render the row at all if there are no recommendations and we're not loading
  if (!isLoading && recommendations.length === 0) return null;

  const handleWatchlistToggle = async ({
    titleId,
    add,
  }: {
    titleId: number;
    add: boolean;
  }) => {
    try {
      if (add) {
        await addTitleToWatchlist(titleId);
      } else {
        const entry = getWatchlistEntry(titleId);
        if (entry) await removeTitleFromWatchlist(entry.id);
      }
    } catch (err) {
      console.error('[RecommendationRow] Watchlist update failed:', err);
    }
  };

  const topReason = recommendations[0]?.result.reasons[0];

  return (
    <section className="content-row recommendation-row" aria-label="Recommended for You">
      <RowTitle label="Recommended for You" showAll />
      {topReason && (
        <p className="recommendation-row__reason" aria-live="polite">
          {topReason}
        </p>
      )}
      <div className="content-row__scroll" role="list">
        {isLoading
          ? Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="content-row__item" role="listitem">
                <LoadingSkeleton variant="card" />
              </div>
            ))
          : recommendations.map(({ result, title }) => (
              <div key={title.id} className="content-row__item" role="listitem">
                <MediaCard
                  titleId={title.id}
                  cardTitle={title.title}
                  thumbnail={title.thumbnail}
                  type={title.type}
                  year={title.year}
                  rating={title.rating}
                  inWatchlist={watchlistIds.has(title.id)}
                  onCardClick={onTitleClick}
                  onWatchlistToggle={handleWatchlistToggle}
                />
              </div>
            ))}
      </div>
    </section>
  );
}
