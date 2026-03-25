import React, { useEffect } from 'react';
import { computeRecommendations } from '@streamhub/store';

/**
 * HomePage — shell-level route for /home.
 *
 * In a module federation setup, the home-react micro-frontend would be loaded
 * remotely here. For now, home-react runs as a separate Vite dev server on
 * port 3001 and can be composed via an iframe or future federation integration.
 *
 * The shell's responsibility here is to trigger the recommendation computation
 * so the store is pre-populated when home-react mounts.
 */
export default function HomePage() {
  useEffect(() => {
    computeRecommendations('home').catch(console.error);
  }, []);

  return (
    <div className="page page--home">
      <p className="page__mfe-note">
        Home content is rendered by <strong>home-react</strong> (port 3001).
      </p>
      {/* home-react MFE mount point */}
      <div id="home-mfe-root" />
    </div>
  );
}
