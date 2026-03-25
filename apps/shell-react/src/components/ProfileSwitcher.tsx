import React, { useState, useRef, useEffect } from 'react';
import type { Profile } from '@streamhub/types';

interface ProfileSwitcherProps {
  currentProfile: Profile;
}

export default function ProfileSwitcher({ currentProfile }: ProfileSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on click outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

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
          aria-hidden="true"
        >
          {currentProfile.name[0]?.toUpperCase()}
        </span>
        <span className="profile-switcher__name">{currentProfile.name}</span>
      </button>

      {isOpen && (
        <div className="profile-switcher__menu" role="menu" aria-label="Profile menu">
          <a href="/profile" className="profile-switcher__menu-item" role="menuitem">
            Manage Profile
          </a>
          <a href="/profile" className="profile-switcher__menu-item" role="menuitem">
            Switch Profile
          </a>
        </div>
      )}
    </div>
  );
}
