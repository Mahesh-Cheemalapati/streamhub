export type AgeGroup = 'adult' | 'teen' | 'kids';
export type AvatarColor = 'blue' | 'green' | 'red' | 'purple' | 'orange';

export interface Profile {
  id: number;
  name: string;
  avatar: AvatarColor;
  ageGroup: AgeGroup;
}
