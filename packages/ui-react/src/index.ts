/**
 * @streamhub/ui-react
 *
 * React wrappers for StreamHub Stencil web components.
 * Also exports getTitleFallbackGradient — a pure helper that returns a CSS
 * gradient string based on a title's genres and mood.  Pass the result as
 * the `fallbackGradient` prop on <MediaCard> (or media-card in other
 * frameworks) so cards always render a visually distinct background when
 * the poster image is unavailable.
 *
 * These wrappers handle two concerns that vanilla React cannot:
 * 1. Stencil emits Custom Events (not DOM events) — we attach native listeners
 *    so React's synthetic event system is bypassed correctly.
 * 2. Proper TypeScript prop types for each component.
 *
 * Usage:
 *   import { AppButton, MediaCard, AppBadge, LoadingSkeleton, RowTitle } from '@streamhub/ui-react';
 */

import React from 'react';

// Side-effect: registers all Stencil custom elements
import '@streamhub/ui-stencil';

// ---------------------------------------------------------------------------
// Fallback gradient utility
// ---------------------------------------------------------------------------
const GENRE_GRADIENTS: Record<string, string> = {
  'Sci-Fi':        'linear-gradient(135deg, #1a1f4b, #3b82f6)',
  'Thriller':      'linear-gradient(135deg, #1f2937, #7f1d1d)',
  'Mystery':       'linear-gradient(135deg, #0f172a, #334155)',
  'Action':        'linear-gradient(135deg, #7c2d12, #f97316)',
  'Drama':         'linear-gradient(135deg, #0f766e, #1e293b)',
  'Psychological': 'linear-gradient(135deg, #312e81, #111827)',
  'Adventure':     'linear-gradient(135deg, #065f46, #0ea5e9)',
  'Crime':         'linear-gradient(135deg, #111827, #1f2937)',
};

const MOOD_OVERLAYS: Record<string, string> = {
  'intense':   'rgba(255,0,0,0.1)',
  'tense':     'rgba(255,0,0,0.05)',
  'emotional': 'rgba(255,255,255,0.05)',
  'eerie':     'rgba(139,92,246,0.08)',
  'uplifting': 'rgba(34,197,94,0.08)',
};

/**
 * Returns a CSS gradient string for a title based on its genres and mood.
 * Use as the `fallbackGradient` prop on <MediaCard> or the `fallback-gradient`
 * attribute on <media-card> in other frameworks.
 */
export function getTitleFallbackGradient(genres: string[], mood?: string): string {
  const base =
    genres.map(g => GENRE_GRADIENTS[g]).find(Boolean) ??
    'linear-gradient(135deg, #1a1f2e, #16213e)';
  const overlay = mood ? MOOD_OVERLAYS[mood] : undefined;
  return overlay ? `linear-gradient(${overlay}, ${overlay}), ${base}` : base;
}

// ---------------------------------------------------------------------------
// JSX namespace augmentation
// ---------------------------------------------------------------------------
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'app-button': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
          size?: 'sm' | 'md' | 'lg';
          disabled?: boolean;
          loading?: boolean;
          type?: 'button' | 'submit' | 'reset';
        },
        HTMLElement
      >;
      'media-card': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          'title-id'?: number;
          'card-title'?: string;
          thumbnail?: string;
          type?: string;
          year?: number;
          rating?: string;
          'in-watchlist'?: boolean;
          'completion-percent'?: number;
        },
        HTMLElement
      >;
      'app-badge': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
          label?: string;
        },
        HTMLElement
      >;
      'loading-skeleton': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          variant?: 'card' | 'text' | 'circle' | 'banner';
          width?: string;
          height?: string;
          count?: number;
        },
        HTMLElement
      >;
      'row-title': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          label?: string;
          'show-all'?: boolean;
          href?: string;
        },
        HTMLElement
      >;
    }
  }
}

// ---------------------------------------------------------------------------
// AppButton
// ---------------------------------------------------------------------------
export interface AppButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  type?: 'button' | 'submit' | 'reset';
  onButtonClick?: (e: CustomEvent) => void;
  children?: React.ReactNode;
  className?: string;
}

export const AppButton = React.forwardRef<HTMLElement, AppButtonProps>(
  ({ onButtonClick, children, className, ...props }, forwardedRef) => {
    const internalRef = React.useRef<HTMLElement>(null);
    const ref = (forwardedRef as React.RefObject<HTMLElement>) ?? internalRef;

    React.useEffect(() => {
      const el = ref.current;
      if (!el || !onButtonClick) return;
      const handler = (e: Event) => onButtonClick(e as CustomEvent);
      el.addEventListener('buttonClick', handler);
      return () => el.removeEventListener('buttonClick', handler);
    }, [onButtonClick, ref]);

    return React.createElement('app-button', { ref, class: className, ...props }, children);
  },
);
AppButton.displayName = 'AppButton';

// ---------------------------------------------------------------------------
// MediaCard
// ---------------------------------------------------------------------------
export interface MediaCardProps {
  titleId: number;
  cardTitle: string;
  thumbnail: string;
  type: string;
  year: number;
  rating: string;
  inWatchlist?: boolean;
  completionPercent?: number;
  matchScore?: number;
  isTrending?: boolean;
  isNewRelease?: boolean;
  /** Genre list — used to compute the fallback gradient automatically */
  genres?: string[];
  /** Mood string — used to add a tint overlay on the fallback */
  mood?: string;
  onCardClick?: (titleId: number) => void;
  onWatchlistToggle?: (data: { titleId: number; add: boolean }) => void;
  className?: string;
}

export const MediaCard = React.forwardRef<HTMLElement, MediaCardProps>(
  (
    {
      titleId, cardTitle, thumbnail, type, year, rating,
      inWatchlist, completionPercent,
      matchScore, isTrending, isNewRelease,
      genres, mood,
      onCardClick, onWatchlistToggle,
      className,
    },
    forwardedRef,
  ) => {
    const fallbackGradient = genres ? getTitleFallbackGradient(genres, mood) : undefined;
    const internalRef = React.useRef<HTMLElement>(null);
    const ref = (forwardedRef as React.RefObject<HTMLElement>) ?? internalRef;

    React.useEffect(() => {
      const el = ref.current;
      if (!el) return;
      const clickHandler = (e: Event) => onCardClick?.((e as CustomEvent<number>).detail);
      const watchlistHandler = (e: Event) =>
        onWatchlistToggle?.((e as CustomEvent<{ titleId: number; add: boolean }>).detail);
      el.addEventListener('cardClick', clickHandler);
      el.addEventListener('watchlistToggle', watchlistHandler);
      return () => {
        el.removeEventListener('cardClick', clickHandler);
        el.removeEventListener('watchlistToggle', watchlistHandler);
      };
    }, [onCardClick, onWatchlistToggle, ref]);

    return React.createElement('media-card', {
      ref,
      class: className,
      'title-id': titleId,
      'card-title': cardTitle,
      thumbnail,
      type,
      year,
      rating,
      'in-watchlist': inWatchlist,
      'completion-percent': completionPercent,
      'match-score': matchScore,
      'is-trending': isTrending,
      'is-new-release': isNewRelease,
      'fallback-gradient': fallbackGradient,
      'primary-genre': genres?.[0],
      mood,
    });
  },
);
MediaCard.displayName = 'MediaCard';

// ---------------------------------------------------------------------------
// AppBadge
// ---------------------------------------------------------------------------
export interface AppBadgeProps {
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  label: string;
  className?: string;
}

export const AppBadge: React.FC<AppBadgeProps> = ({ label, variant = 'default', className }) =>
  React.createElement('app-badge', { label, variant, class: className });

// ---------------------------------------------------------------------------
// LoadingSkeleton
// ---------------------------------------------------------------------------
export interface LoadingSkeletonProps {
  variant?: 'card' | 'text' | 'circle' | 'banner';
  width?: string;
  height?: string;
  count?: number;
  className?: string;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  variant = 'card',
  width,
  height,
  count = 1,
  className,
}) => React.createElement('loading-skeleton', { variant, width, height, count, class: className });

// ---------------------------------------------------------------------------
// RowTitle
// ---------------------------------------------------------------------------
export interface RowTitleProps {
  label: string;
  showAll?: boolean;
  href?: string;
  className?: string;
}

export const RowTitle: React.FC<RowTitleProps> = ({
  label,
  showAll = false,
  href,
  className,
}) =>
  React.createElement('row-title', {
    label,
    'show-all': showAll,
    href,
    class: className,
  });
