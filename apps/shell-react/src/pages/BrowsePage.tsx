import React from 'react';

/**
 * BrowsePage — shell-level route for /browse.
 * browse-angular runs on port 3002 and handles the browse MFE.
 */
export default function BrowsePage() {
  return (
    <div className="page page--browse">
      <p className="page__mfe-note">
        Browse content is rendered by <strong>browse-angular</strong> (port 3002).
      </p>
      <div id="browse-mfe-root" />
    </div>
  );
}
