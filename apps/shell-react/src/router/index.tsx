/** Centralized route constants for the shell app */
export const ROUTES = {
  HOME: '/home',
  BROWSE: '/browse',
  PLAYER: (slug: string) => `/player/${slug}`,
  WATCHLIST: '/watchlist',
  PROFILE: '/profile',
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];
