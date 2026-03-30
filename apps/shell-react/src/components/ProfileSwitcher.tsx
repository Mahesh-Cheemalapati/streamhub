import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { clearCurrentProfile } from '@streamhub/store';
import type { Profile } from '@streamhub/types';

interface ProfileSwitcherProps {
  currentProfile: Profile;
}

const AVATAR_BG: Record<string, string> = {
  blue:   'linear-gradient(135deg, #1a56db, #4f86f7)',
  green:  'linear-gradient(135deg, #057a55, #0ea36a)',
  red:    'linear-gradient(135deg, #c81e1e, #f05252)',
  purple: 'linear-gradient(135deg, #7C5CFF, #9277FF)',
  orange: 'linear-gradient(135deg, #d03801, #ff8a5b)',
};

export default function ProfileSwitcher({ currentProfile }: ProfileSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

  const handleSwitchProfile = () => {
    setIsOpen(false);
    clearCurrentProfile();
    // App.tsx will show ProfileSelectionPage when $currentProfile is null
  };

  const avatarBg = AVATAR_BG[currentProfile.avatar] ?? AVATAR_BG.purple;

  return (
    <div className="profile-switcher" ref={containerRef}>
      <button
        className="profile-switcher__trigger"
        onClick={() => setIsOpen(prev => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={`Profile: ${currentProfile.name}`}
      >
        <span
          className={`profile-switcher__avatar profile-switcher__avatar--${currentProfile.avatar}`}
          style={{ background: avatarBg }}
          aria-hidden="true"
        >
          {currentProfile.name[0]?.toUpperCase()}
        </span>
        <span className="profile-switcher__name">{currentProfile.name}</span>
      </button>

      {isOpen && (
        <div className="profile-switcher__menu" role="menu" aria-label="Profile menu">
          <button
            className="profile-switcher__menu-item"
            role="menuitem"
            onClick={() => { setIsOpen(false); navigate('/profile'); }}
          >
            Manage Profile
          </button>
          <button
            className="profile-switcher__menu-item"
            role="menuitem"
            onClick={handleSwitchProfile}
          >
            Switch Profile
          </button>
        </div>
      )}
    </div>
  );
}
