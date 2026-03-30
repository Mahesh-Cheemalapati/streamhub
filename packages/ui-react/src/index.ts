/**
 * @streamhub/ui-react
 *
 * React wrappers for StreamHub Stencil web components.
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
      onCardClick, onWatchlistToggle,
      className,
    },
    forwardedRef,
  ) => {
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
