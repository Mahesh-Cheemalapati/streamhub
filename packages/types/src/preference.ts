export interface UserPreference {
  id: number;
  profileId: number;
  preferredGenres: string[];
  preferredMoods: string[];
  preferredPace: string[];
  dislikedGenres: string[];
}
