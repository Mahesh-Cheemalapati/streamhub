import type { Title } from '@streamhub/types';
import { RowTitle, MediaCard, LoadingSkeleton } from '@streamhub/ui-react';
import { useStore } from '@nanostores/react';
import {
  $watchlistTitleIds,
  addTitleToWatchlist,
  removeTitleFromWatchlist,
  getWatchlistEntry,
} from '@streamhub/store';

interface ContentRowProps {
  rowTitle: string;
  titles: Title[];
  isLoading?: boolean;
  onTitleClick: (titleId: number) => void;
}

export default function ContentRow({
  rowTitle,
  titles,
  isLoading = false,
  onTitleClick,
}: ContentRowProps) {
  const watchlistIds = useStore($watchlistTitleIds);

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
      console.error('[ContentRow] Watchlist update failed:', err);
    }
  };

  return (
    <section className="content-row" data-testid="content-row" aria-label={rowTitle}>
      <RowTitle label={rowTitle} showAll />
      <div className="content-row__scroll" role="list">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="content-row__item" role="listitem">
                <LoadingSkeleton variant="card" />
              </div>
            ))
          : titles.map(title => (
              <div key={title.id} className="content-row__item" role="listitem">
                <MediaCard
                  titleId={title.id}
                  cardTitle={title.title}
                  thumbnail={title.thumbnail}
                  type={title.type}
                  year={title.year}
                  rating={title.rating}
                  matchScore={title.matchScore}
                  isTrending={title.isTrending ?? false}
                  isNewRelease={title.isNewRelease ?? false}
                  inWatchlist={watchlistIds.has(title.id)}
                  genres={title.genres}
                  mood={title.mood}
                  onCardClick={onTitleClick}
                  onWatchlistToggle={handleWatchlistToggle}
                />
              </div>
            ))}
      </div>
    </section>
  );
}
