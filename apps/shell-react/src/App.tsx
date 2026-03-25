import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from '@nanostores/react';
import { $ui } from '@streamhub/store';
import AppLayout from './layouts/AppLayout.js';
import HomePage from './pages/HomePage.js';
import BrowsePage from './pages/BrowsePage.js';
import PlayerPage from './pages/PlayerPage.js';
import WatchlistPage from './pages/WatchlistPage.js';
import ProfilePage from './pages/ProfilePage.js';

export default function App() {
  const ui = useStore($ui);

  if (ui.isBootstrapping) {
    return (
      <div className="app-bootstrapping" role="status" aria-live="polite">
        <loading-skeleton variant="banner" />
      </div>
    );
  }

  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/browse" element={<BrowsePage />} />
        <Route path="/player/:slug" element={<PlayerPage />} />
        <Route path="/watchlist" element={<WatchlistPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>
    </AppLayout>
  );
}
