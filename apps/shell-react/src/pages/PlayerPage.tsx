import React from 'react';
import { useParams } from 'react-router-dom';

/**
 * PlayerPage — shell-level route for /player/:slug.
 * player-vue runs on port 3003 and handles playback.
 */
export default function PlayerPage() {
  const { slug } = useParams<{ slug: string }>();

  return (
    <div className="page page--player">
      <p className="page__mfe-note">
        Player is rendered by <strong>player-vue</strong> (port 3003).
      </p>
      <div id="player-mfe-root" data-slug={slug} />
    </div>
  );
}
