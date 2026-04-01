import React from 'react';
import { Routes, Route, Navigate, Outlet, useParams } from 'react-router-dom';
import { useStore } from '@nanostores/react';
import { $ui, $currentProfile } from '@streamhub/store';
import AppLayout from './layouts/AppLayout.js';
import ProfileSelectionPage from './pages/ProfileSelectionPage.js';
import HomePage from './pages/HomePage.js';
import BrowsePage from './pages/BrowsePage.js';
import PlayerPage from './pages/PlayerPage.js';
import WatchlistPage from './pages/WatchlistPage.js';
import ProfilePage from './pages/ProfilePage.js';
import FrameHost from './components/FrameHost.js';

// MFE base URLs — override via .env for staging/production
const MFE = {
  BROWSE:    import.meta.env.VITE_MFE_BROWSE_URL    ?? 'http://localhost:3002',
  PLAYER:    import.meta.env.VITE_MFE_PLAYER_URL    ?? 'http://localhost:3003',
  WATCHLIST: import.meta.env.VITE_MFE_WATCHLIST_URL ?? 'http://localhost:3004',
  PROFILE:   import.meta.env.VITE_MFE_PROFILE_URL   ?? 'http://localhost:3005',
} as const;

// Wrapper so the player slug from the route is forwarded to the Vue MFE URL
function PlayerFrameHost() {
  const { slug } = useParams<{ slug: string }>();
  return (
    <FrameHost
      mfeUrl={MFE.PLAYER}
      extraPath={`/player/${slug ?? ''}`}
      fallback={PlayerPage}
    />
  );
}

/**
 * Layout route — guards all child routes behind profile selection.
 * Renders the shared AppLayout (header + main) around the matched child.
 */
function RequireProfile() {
  const currentProfile = useStore($currentProfile);
  if (!currentProfile) return <Navigate to="/" replace />;
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}

export default function App() {
  const ui = useStore($ui);
  const currentProfile = useStore($currentProfile);

  // Show spinner while initial data is loading
  if (ui.isBootstrapping) {
    return (
      <div className="app-bootstrapping" role="status" aria-live="polite">
        <div className="app-bootstrapping__spinner" aria-hidden="true" />
      </div>
    );
  }

  return (
    <Routes>
      {/* / → ProfileSelectionPage; redirect to /home if already signed in */}
      <Route
        path="/"
        element={currentProfile ? <Navigate to="/home" replace /> : <ProfileSelectionPage />}
      />

      {/* Protected routes — RequireProfile redirects to / if no profile */}
      <Route element={<RequireProfile />}>
        {/* React owns /home */}
        <Route path="/home" element={<HomePage />} />

        {/* Angular owns /browse — falls back to React BrowsePage if MFE offline */}
        <Route
          path="/browse"
          element={<FrameHost mfeUrl={MFE.BROWSE} fallback={BrowsePage} />}
        />

        {/* Svelte owns /watchlist — falls back to React WatchlistPage if MFE offline */}
        <Route
          path="/watchlist"
          element={<FrameHost mfeUrl={MFE.WATCHLIST} fallback={WatchlistPage} />}
        />

        {/* Vue owns /player/:slug — falls back to React PlayerPage if MFE offline */}
        <Route path="/player/:slug" element={<PlayerFrameHost />} />

        {/* Lit owns /profile — falls back to React ProfilePage if MFE offline */}
        <Route
          path="/profile"
          element={<FrameHost mfeUrl={MFE.PROFILE} fallback={ProfilePage} />}
        />
      </Route>

      {/* Any unknown path falls back to / */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
