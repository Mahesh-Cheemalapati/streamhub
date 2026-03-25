import React from 'react';

/**
 * ProfilePage — shell-level route for /profile.
 * profile-lit runs on port 3005.
 */
export default function ProfilePage() {
  return (
    <div className="page page--profile">
      <p className="page__mfe-note">
        Profile management is rendered by <strong>profile-lit</strong> (port 3005).
      </p>
      <div id="profile-mfe-root" />
    </div>
  );
}
