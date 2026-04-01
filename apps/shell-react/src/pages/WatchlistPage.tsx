import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@nanostores/react';
import {
  $watchlist,
  $titleCache,
  $watchlistTitleIds,
  addTitleToWatchlist,
  removeTitleFromWatchlist,
  getWatchlistEntry,
} from '@streamhub/store';
import { MediaCard, AppButton } from '@streamhub/ui-react';
import type { Title } from '@streamhub/types';

export default function WatchlistPage() {
  const navigate = useNavigate();
  const watchlist = useStore($watchlist);
  const titleCache = useStore($titleCache);
  const watchlistIds = useStore($watchlistTitleIds);

  const watchlistTitles: Title[] = watchlist
    .map(entry => titleCache.get(entry.titleId))
    .filter((t): t is Title => t != null);

  const handleTitleClick = useCallback(
    (titleId: number) => {
      const title = titleCache.get(titleId);
      if (title) navigate(`/player/${title.slug}`);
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
        console.error('[WatchlistPage] Toggle failed:', err);
      }
    },
    [],
  );

  return (
    <div className="watchlist-page">
      <div className="watchlist-header">
        <h1 className="watchlist-header__title">My List</h1>
        {watchlistTitles.length > 0 && (
          <p className="watchlist-header__count">
            {watchlistTitles.length} title{watchlistTitles.length !== 1 ? 's' : ''} saved
          </p>
        )}
      </div>

      {watchlistTitles.length === 0 ? (
        <div className="watchlist-empty">
          <div className="watchlist-empty__icon" aria-hidden="true">📋</div>
          <h2 className="watchlist-empty__title">Your list is empty</h2>
          <p className="watchlist-empty__text">
            Add movies and series to your list to watch them later — or keep track of what you've loved.
          </p>
          <AppButton variant="primary" size="md" onButtonClick={() => navigate('/browse')}>
            Browse Titles
          </AppButton>
        </div>
      ) : (
        <div className="watchlist-grid" role="list">
          {watchlistTitles.map(title => (
            <div key={title.id} role="listitem">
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
                onCardClick={handleTitleClick}
                onWatchlistToggle={handleWatchlistToggle}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
