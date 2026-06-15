import { render, screen } from '@testing-library/react';
import HeroBanner from './HeroBanner.js';
import type { Title } from '@streamhub/types';

// Stencil web components are stubbed via vitest.config.ts alias.
// AppButton and AppBadge render as custom element tags in jsdom.

function makeTitle(overrides: Partial<Title> = {}): Title {
  return {
    id: 1,
    slug: 'parallel-minds',
    title: 'Parallel Minds',
    type: 'movie',
    genres: ['Sci-Fi', 'Thriller'],
    tags: ['mind-bending'],
    mood: 'intense',
    pace: 'fast',
    year: 2024,
    durationMinutes: 118,
    rating: 'R',
    matchScore: 92,
    popularity: 88,
    criticsScore: 85,
    thumbnail: '/img/thumb.jpg',
    heroImage: '/img/hero.jpg',
    synopsis: 'A mind-bending journey through parallel realities.',
    language: 'en',
    ...overrides,
  };
}

describe('HeroBanner', () => {
  it('renders the title name as a heading', () => {
    render(
      <HeroBanner
        title={makeTitle()}
        inWatchlist={false}
        onPlay={vi.fn()}
        onWatchlistToggle={vi.fn()}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Parallel Minds' })).toBeInTheDocument();
  });

  it('renders the synopsis', () => {
    render(
      <HeroBanner
        title={makeTitle()}
        inWatchlist={false}
        onPlay={vi.fn()}
        onWatchlistToggle={vi.fn()}
      />,
    );
    expect(screen.getByText('A mind-bending journey through parallel realities.')).toBeInTheDocument();
  });

  it('renders each genre chip', () => {
    render(
      <HeroBanner
        title={makeTitle()}
        inWatchlist={false}
        onPlay={vi.fn()}
        onWatchlistToggle={vi.fn()}
      />,
    );
    expect(screen.getByText('Sci-Fi')).toBeInTheDocument();
    expect(screen.getByText('Thriller')).toBeInTheDocument();
  });

  it('renders the release year', () => {
    render(
      <HeroBanner
        title={makeTitle()}
        inWatchlist={false}
        onPlay={vi.fn()}
        onWatchlistToggle={vi.fn()}
      />,
    );
    expect(screen.getByText('2024')).toBeInTheDocument();
  });

  it('shows "In My List" label when inWatchlist is true', () => {
    const { container } = render(
      <HeroBanner
        title={makeTitle()}
        inWatchlist={true}
        onPlay={vi.fn()}
        onWatchlistToggle={vi.fn()}
      />,
    );
    expect(container.textContent).toContain('In My List');
  });

  it('shows "+ My List" label when inWatchlist is false', () => {
    const { container } = render(
      <HeroBanner
        title={makeTitle()}
        inWatchlist={false}
        onPlay={vi.fn()}
        onWatchlistToggle={vi.fn()}
      />,
    );
    expect(container.textContent).toContain('+ My List');
  });

  it('uses a background-image URL when heroImage is present', () => {
    const { container } = render(
      <HeroBanner
        title={makeTitle({ heroImage: '/img/hero.jpg' })}
        inWatchlist={false}
        onPlay={vi.fn()}
        onWatchlistToggle={vi.fn()}
      />,
    );
    const backdrop = container.querySelector('.hero-banner__backdrop') as HTMLElement;
    expect(backdrop.style.backgroundImage).toContain('hero.jpg');
  });

  it('uses a CSS gradient when heroImage is empty', () => {
    const { container } = render(
      <HeroBanner
        title={makeTitle({ heroImage: '' })}
        inWatchlist={false}
        onPlay={vi.fn()}
        onWatchlistToggle={vi.fn()}
      />,
    );
    const backdrop = container.querySelector('.hero-banner__backdrop') as HTMLElement;
    // jsdom cannot parse CSS gradient values — verify we're in the gradient branch
    // by confirming backgroundImage is NOT set (hero image path would set it)
    expect(backdrop.style.backgroundImage).toBe('');
  });

  it('calls onPlay with the title id when the Play button fires buttonClick', () => {
    const onPlay = vi.fn();
    const { container } = render(
      <HeroBanner
        title={makeTitle()}
        inWatchlist={false}
        onPlay={onPlay}
        onWatchlistToggle={vi.fn()}
      />,
    );
    const buttons = container.querySelectorAll('app-button');
    // First app-button is Play
    buttons[0]!.dispatchEvent(new CustomEvent('buttonClick', { bubbles: true }));
    expect(onPlay).toHaveBeenCalledWith(1);
  });

  it('calls onWatchlistToggle with the title id when the My List button fires buttonClick', () => {
    const onWatchlistToggle = vi.fn();
    const { container } = render(
      <HeroBanner
        title={makeTitle()}
        inWatchlist={false}
        onPlay={vi.fn()}
        onWatchlistToggle={onWatchlistToggle}
      />,
    );
    const buttons = container.querySelectorAll('app-button');
    // Second app-button is My List
    buttons[1]!.dispatchEvent(new CustomEvent('buttonClick', { bubbles: true }));
    expect(onWatchlistToggle).toHaveBeenCalledWith(1);
  });

  it('renders the section with the correct aria-label', () => {
    render(
      <HeroBanner
        title={makeTitle()}
        inWatchlist={false}
        onPlay={vi.fn()}
        onWatchlistToggle={vi.fn()}
      />,
    );
    expect(
      screen.getByRole('region', { name: 'Featured: Parallel Minds' }),
    ).toBeInTheDocument();
  });
});
