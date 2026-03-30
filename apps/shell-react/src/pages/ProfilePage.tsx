import React, { useState } from 'react';
import { useStore } from '@nanostores/react';
import { $currentProfile } from '@streamhub/store';
import { AppButton } from '@streamhub/ui-react';

const GENRE_OPTIONS = [
  'Sci-Fi', 'Drama', 'Thriller', 'Comedy', 'Action', 'Horror',
  'Romance', 'Documentary', 'Fantasy', 'Mystery', 'Animation', 'Crime',
];

const MOOD_OPTIONS = [
  'Intense', 'Uplifting', 'Reflective', 'Adventurous', 'Nostalgic',
  'Dark', 'Romantic', 'Humorous', 'Suspenseful', 'Inspiring',
];

const AVATAR_BG: Record<string, string> = {
  blue:   'linear-gradient(135deg, #1a56db 0%, #4f86f7 100%)',
  green:  'linear-gradient(135deg, #057a55 0%, #0ea36a 100%)',
  red:    'linear-gradient(135deg, #c81e1e 0%, #f05252 100%)',
  purple: 'linear-gradient(135deg, #7C5CFF 0%, #9277FF 100%)',
  orange: 'linear-gradient(135deg, #d03801 0%, #ff8a5b 100%)',
};

export default function ProfilePage() {
  const profile = useStore($currentProfile);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedMoods, setSelectedMoods] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);

  const toggleGenre = (g: string) =>
    setSelectedGenres(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]);

  const toggleMood = (m: string) =>
    setSelectedMoods(prev => prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m]);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (!profile) return null;

  const avatarBg = AVATAR_BG[profile.avatar] ?? AVATAR_BG.purple;

  return (
    <div className="profile-page">
      <div className="profile-page__header">
        <h1 className="profile-page__title">Profile &amp; Preferences</h1>
      </div>

      {/* Profile card */}
      <div className="profile-card">
        <div
          className="profile-card__avatar"
          style={{ background: avatarBg }}
          aria-hidden="true"
        >
          {profile.name[0]?.toUpperCase()}
        </div>
        <div className="profile-card__info">
          <div className="profile-card__info-name">{profile.name}</div>
          <div className="profile-card__info-age">{profile.ageGroup} profile</div>
        </div>
      </div>

      {/* Genre preferences */}
      <div className="profile-section">
        <h2 className="profile-section__title">Favourite Genres</h2>
        <div className="profile-chips" role="group" aria-label="Genre preferences">
          {GENRE_OPTIONS.map(genre => (
            <button
              key={genre}
              className={`profile-chip${selectedGenres.includes(genre) ? ' is-selected' : ''}`}
              onClick={() => toggleGenre(genre)}
              aria-pressed={selectedGenres.includes(genre)}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      {/* Mood preferences */}
      <div className="profile-section">
        <h2 className="profile-section__title">Mood Preferences</h2>
        <div className="profile-chips" role="group" aria-label="Mood preferences">
          {MOOD_OPTIONS.map(mood => (
            <button
              key={mood}
              className={`profile-chip${selectedMoods.includes(mood) ? ' is-selected' : ''}`}
              onClick={() => toggleMood(mood)}
              aria-pressed={selectedMoods.includes(mood)}
            >
              {mood}
            </button>
          ))}
        </div>
      </div>

      {/* Save bar */}
      <div className="profile-save-bar">
        <AppButton
          variant="primary"
          size="md"
          onButtonClick={handleSave}
          disabled={saved}
        >
          {saved ? '✓ Saved' : 'Save Preferences'}
        </AppButton>
      </div>
    </div>
  );
}
