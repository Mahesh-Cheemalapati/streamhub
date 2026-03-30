import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useStore } from '@nanostores/react';
import { $currentProfile } from '@streamhub/store';
import GlobalSearch from './GlobalSearch.js';
import ProfileSwitcher from './ProfileSwitcher.js';

export default function AppHeader() {
  const profile = useStore($currentProfile);
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  // Make header opaque once user scrolls, or on non-hero pages
  const isHeroPage = location.pathname === '/home' || location.pathname === '/';

  useEffect(() => {
    if (!isHeroPage) {
      setScrolled(true);
      return;
    }
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHeroPage]);

  return (
    <header
      className={`app-header${scrolled ? ' app-header--opaque' : ''}`}
      role="banner"
    >
      {/* Brand / Logo */}
      <div className="app-header__brand">
        <Link to="/home" className="app-header__logo" aria-label="StreamHub — go to home">
          <span className="app-header__logo-mark" aria-hidden="true">S</span>
          <span className="app-header__logo-text">StreamHub</span>
        </Link>
      </div>

      {/* Primary nav */}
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

      {/* Right-side actions */}
      <div className="app-header__actions">
        <GlobalSearch />
        {profile && <ProfileSwitcher currentProfile={profile} />}
      </div>
    </header>
  );
}
