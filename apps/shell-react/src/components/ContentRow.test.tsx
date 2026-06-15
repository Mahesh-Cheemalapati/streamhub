import { render, screen } from '@testing-library/react';
import ContentRow from './ContentRow.js';
import {
  $watchlistByProfile,
  $currentProfile,
} from '@streamhub/store';
import type { Title, Profile } from '@streamhub/types';

const profile: Profile = { id: 1, name: 'Mahesh', avatar: 'purple', ageGroup: 'adult' };

function makeTitle(id: number, overrides: Partial<Title> = {}): Title {
  return {
    id, slug: `t${id}`, title: `Title ${id}`, type: 'movie', genres: ['Drama'], tags: [],
    mood: 'emotional', pace: 'medium', year: 2024, durationMinutes: 90, rating: 'PG-13',
    popularity: 60, criticsScore: 70, thumbnail: '', heroImage: '', synopsis: '', language: 'en',
    ...overrides,
  };
}

const titles = [makeTitle(1), makeTitle(2), makeTitle(3)];

beforeEach(() => {
  $currentProfile.set(profile);
  $watchlistByProfile.set({ 1: [] });
});

describe('ContentRow', () => {
  it('renders the row title as an accessible section label', () => {
    render(<ContentRow rowTitle="Trending Now" titles={titles} onTitleClick={vi.fn()} />);
    expect(screen.getByRole('region', { name: 'Trending Now' })).toBeInTheDocument();
  });

  it('renders one media-card element per title', () => {
    const { container } = render(
      <ContentRow rowTitle="Trending Now" titles={titles} onTitleClick={vi.fn()} />,
    );
    expect(container.querySelectorAll('media-card')).toHaveLength(3);
  });

  it('renders loading skeletons when isLoading is true', () => {
    const { container } = render(
      <ContentRow rowTitle="Trending Now" titles={[]} isLoading onTitleClick={vi.fn()} />,
    );
    expect(container.querySelectorAll('loading-skeleton').length).toBeGreaterThan(0);
    expect(container.querySelectorAll('media-card')).toHaveLength(0);
  });

  it('passes in-watchlist=true to cards for titles in the watchlist', () => {
    $watchlistByProfile.set({
      1: [{ id: 100, profileId: 1, titleId: 1, addedAt: '' }],
    });
    const { container } = render(
      <ContentRow rowTitle="Test" titles={[makeTitle(1)]} onTitleClick={vi.fn()} />,
    );
    const card = container.querySelector('media-card');
    expect(card?.getAttribute('in-watchlist')).toBe('true');
  });

  it('calls onTitleClick with the titleId when a card fires cardClick', () => {
    const onTitleClick = vi.fn();
    const { container } = render(
      <ContentRow rowTitle="Test" titles={[makeTitle(42)]} onTitleClick={onTitleClick} />,
    );
    const card = container.querySelector('media-card')!;
    card.dispatchEvent(new CustomEvent('cardClick', { detail: 42, bubbles: true }));
    expect(onTitleClick).toHaveBeenCalledWith(42);
  });

  it('renders an empty list with no skeletons when titles is empty and not loading', () => {
    const { container } = render(
      <ContentRow rowTitle="Empty" titles={[]} onTitleClick={vi.fn()} />,
    );
    expect(container.querySelectorAll('media-card')).toHaveLength(0);
    expect(container.querySelectorAll('loading-skeleton')).toHaveLength(0);
  });

  it('passes fallback-gradient attribute to each media-card', () => {
    const { container } = render(
      <ContentRow
        rowTitle="Test"
        titles={[makeTitle(1, { genres: ['Sci-Fi'] })]}
        onTitleClick={vi.fn()}
      />,
    );
    const card = container.querySelector('media-card');
    expect(card?.getAttribute('fallback-gradient')).toBeTruthy();
  });
});
