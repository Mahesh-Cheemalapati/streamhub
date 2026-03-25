import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useStore } from '@nanostores/react';
import { $currentProfile } from '@streamhub/store';
import GlobalSearch from './GlobalSearch.js';
import ProfileSwitcher from './ProfileSwitcher.js';

export default function AppHeader() {
  const profile = useStore($currentProfile);

  return (
    <header className="app-header" role="banner">
      <div className="app-header__brand">
        <Link to="/home" className="app-header__logo" aria-label="StreamHub — go to home">
          <span className="app-header__logo-text">StreamHub</span>
        </Link>
      </div>

      <nav className="app-header__nav" aria-label="Main navigation">
        <NavLink
          to="/home"
          className={({ isActive }) =>
            `app-header__nav-link${isActive ? ' is-active' : ''}`
          }
        >
          Home
        </NavLink>
        <NavLink
          to="/browse"
          className={({ isActive }) =>
            `app-header__nav-link${isActive ? ' is-active' : ''}`
          }
        >
          Browse
        </NavLink>
        <NavLink
          to="/watchlist"
          className={({ isActive }) =>
            `app-header__nav-link${isActive ? ' is-active' : ''}`
          }
        >
          My List
        </NavLink>
      </nav>

      <div className="app-header__actions">
        <GlobalSearch />
        {profile && <ProfileSwitcher currentProfile={profile} />}
      </div>
    </header>
  );
}
