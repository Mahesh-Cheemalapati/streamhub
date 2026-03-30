import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@nanostores/react';
import { $profiles, selectProfile } from '@streamhub/store';
import type { Profile } from '@streamhub/types';

const AVATAR_COLORS: Record<string, string> = {
  blue:   'linear-gradient(135deg, #1a56db 0%, #4f86f7 100%)',
  green:  'linear-gradient(135deg, #057a55 0%, #0ea36a 100%)',
  red:    'linear-gradient(135deg, #c81e1e 0%, #f05252 100%)',
  purple: 'linear-gradient(135deg, #7C5CFF 0%, #9277FF 100%)',
  orange: 'linear-gradient(135deg, #d03801 0%, #ff8a5b 100%)',
};

interface ProfileTileProps {
  profile: Profile;
  onSelect: (profile: Profile) => void;
  isSelecting: boolean;
}

function ProfileTile({ profile, onSelect, isSelecting }: ProfileTileProps) {
  const avatarBg = AVATAR_COLORS[profile.avatar] ?? AVATAR_COLORS.purple;
  const initial = profile.name[0]?.toUpperCase() ?? '?';

  return (
    <button
      className="profile-tile"
      onClick={() => onSelect(profile)}
      disabled={isSelecting}
      aria-label={`Select profile: ${profile.name}`}
    >
      <div className="profile-tile__avatar" style={{ background: avatarBg }}>
        <span className="profile-tile__avatar-initial">{initial}</span>
      </div>
      <span className="profile-tile__name">{profile.name}</span>
    </button>
  );
}

export default function ProfileSelectionPage() {
  const profiles = useStore($profiles);
  const navigate = useNavigate();
  const [isSelecting, setIsSelecting] = useState(false);

  const handleSelect = async (profile: Profile) => {
    if (isSelecting) return;
    setIsSelecting(true);
    try {
      await selectProfile(profile.id);
      navigate('/home', { replace: true });
    } catch (err) {
      console.error('[ProfileSelection] Failed to select profile:', err);
      setIsSelecting(false);
    }
  };

  return (
    <div className="profile-selection">
      {/* Background ambient glow */}
      <div className="profile-selection__bg" aria-hidden="true" />

      <div className="profile-selection__inner">
        {/* Logo */}
        <div className="profile-selection__logo" aria-label="StreamHub">
          <span className="profile-selection__logo-mark">S</span>
          <span className="profile-selection__logo-text">StreamHub</span>
        </div>

        <h1 className="profile-selection__headline">Who's watching?</h1>
        <p className="profile-selection__sub">Select your profile to get started</p>

        <div
          className="profile-selection__tiles"
          role="list"
          aria-label="Profile selection"
        >
          {profiles.length > 0
            ? profiles.map(profile => (
                <div key={profile.id} role="listitem">
                  <ProfileTile
                    profile={profile}
                    onSelect={handleSelect}
                    isSelecting={isSelecting}
                  />
                </div>
              ))
            : /* Fallback skeleton tiles while loading */
              [1, 2].map(i => (
                <div key={i} className="profile-tile profile-tile--skeleton" role="listitem">
                  <div className="profile-tile__avatar profile-tile__avatar--skeleton" />
                  <div className="profile-tile__name--skeleton" />
                </div>
              ))}
        </div>

        {isSelecting && (
          <p className="profile-selection__loading" role="status" aria-live="polite">
            Loading your experience…
          </p>
        )}

        <p className="profile-selection__manage">
          <a href="/profile" className="profile-selection__manage-link">
            Manage profiles
          </a>
        </p>
      </div>
    </div>
  );
}
