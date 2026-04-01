import { useCallback, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '@nanostores/react';
import {
  $titleCache,
  $watchlistTitleIds,
  addTitleToWatchlist,
  removeTitleFromWatchlist,
  getWatchlistEntry,
} from '@streamhub/store';
import { MediaCard, LoadingSkeleton } from '@streamhub/ui-react';
import ContentRow from '../components/ContentRow.js';
import type { Title } from '@streamhub/types';

const GENRE_SECTIONS = ['Sci-Fi', 'Thriller', 'Mystery', 'Action', 'Drama'] as const;

export default function BrowsePage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const query = params.get('q') ?? '';
  const titleCache = useStore($titleCache);
  const watchlistIds = useStore($watchlistTitleIds);

  const isLoading = titleCache.size === 0;
  const allTitles: Title[] = useMemo(() => Array.from(titleCache.values()), [titleCache]);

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
        console.error('[BrowsePage] Watchlist toggle failed:', err);
      }
    },
    [],
  );

  // Search results
  const lq = query.toLowerCase();
  const filteredTitles = useMemo(() => {
    if (!query) return [];
    return allTitles.filter(
      t =>
        t.title.toLowerCase().includes(lq) ||
        t.genres.some(g => g.toLowerCase().includes(lq)) ||
        t.tags.some(tag => tag.toLowerCase().includes(lq)) ||
        t.synopsis.toLowerCase().includes(lq),
    );
  }, [allTitles, query, lq]);

  // Category rows for browse mode
  const categoryRows = useMemo(() => {
    if (isLoading || query) return [];
    const rows: { label: string; titles: Title[] }[] = [];

    const trending = allTitles.filter(t => t.isTrending).slice(0, 12);
    if (trending.length) rows.push({ label: 'Trending Now', titles: trending });

    const newReleases = allTitles.filter(t => t.isNewRelease).slice(0, 12);
    if (newReleases.length) rows.push({ label: 'New Releases', titles: newReleases });

    const movies = allTitles.filter(t => t.type === 'movie');
    if (movies.length) rows.push({ label: 'Movies', titles: movies });

    const series = allTitles.filter(t => t.type === 'series');
    if (series.length) rows.push({ label: 'Series', titles: series });

    for (const genre of GENRE_SECTIONS) {
      const titles = allTitles.filter(t => t.genres.includes(genre));
      if (titles.length) rows.push({ label: genre, titles });
    }

    return rows;
  }, [allTitles, isLoading, query]);

  if (isLoading) {
    return (
      <div className="browse-page">
        <div className="browse-sections">
          {Array.from({ length: 4 }).map((_, i) => (
            <section key={i} className="content-row" aria-busy="true">
              <LoadingSkeleton variant="text" width="200px" height="24px" />
              <div className="content-row__scroll">
                <LoadingSkeleton variant="card" count={6} />
              </div>
            </section>
          ))}
        </div>
      </div>
    );
  }

  if (query) {
    return (
      <div className="browse-page">
        <h1 className="browse-page__title">Results for "{query}"</h1>
        {filteredTitles.length === 0 ? (
          <div className="browse-empty">
            <p className="browse-empty__title">No titles found</p>
            <p className="browse-empty__text">
              Try a different title, genre, or keyword.
            </p>
          </div>
        ) : (
          <>
            <p className="browse-page__result-count">
              {filteredTitles.length} title{filteredTitles.length !== 1 ? 's' : ''} found
            </p>
            <div className="watchlist-grid" role="list">
              {filteredTitles.map(title => (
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
          </>
        )}
      </div>
    );
  }

  return (
    <div className="browse-page">
      <h1 className="browse-page__title">Browse All</h1>
      <div className="browse-sections">
        {categoryRows.map(({ label, titles }) => (
          <ContentRow
            key={label}
            rowTitle={label}
            titles={titles}
            onTitleClick={handleTitleClick}
          />
        ))}
      </div>
    </div>
  );
}
