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
  popularity: number;
  criticsScore: number;
  thumbnail: string;
  heroImage: string;
  synopsis: string;
  language: string;
}
