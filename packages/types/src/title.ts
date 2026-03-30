export type ContentType = 'movie' | 'series';
export type ContentRating =
  | 'G'
  | 'PG'
  | 'PG-13'
  | 'R'
  | 'NC-17'
  | 'TV-Y'
  | 'TV-G'
  | 'TV-PG'
  | 'TV-14'
  | 'TV-MA';
export type ContentMood =
  | 'intense'
  | 'reflective'
  | 'melancholic'
  | 'tense'
  | 'somber'
  | 'exciting'
  | 'emotional'
  | 'lighthearted';
export type ContentPace = 'slow' | 'medium' | 'fast';

export interface Title {
  id: number;
  slug: string;
  title: string;
  type: ContentType;
  genres: string[];
  tags: string[];
  mood: ContentMood;
  pace: ContentPace;

  year: number;
  durationMinutes: number;
  rating: ContentRating;

  /** Personalised match score 0–100, shown as "92% Match" on cards */
  matchScore?: number;
  /** Appears in trending rows — shows TRENDING badge */
  isTrending?: boolean;
  /** Released within the last ~6 months — shows NEW badge */
  isNewRelease?: boolean;

  popularity: number;
  criticsScore: number;

  /** Poster image path (2:3) */
  thumbnail: string;
  /** Hero banner image path (16:9) */
  heroImage: string;

  synopsis: string;
  language: string;
}
