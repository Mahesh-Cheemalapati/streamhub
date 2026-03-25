import React from 'react';
import { useStore } from '@nanostores/react';
import { $ui } from '@streamhub/store';
import HomeView from './pages/HomeView.js';
import '@streamhub/ui-tokens/src/index.css';
import './styles/home.css';

export default function App() {
  const ui = useStore($ui);

  if (ui.isBootstrapping) {
    return (
      <div className="home-loading">
        <loading-skeleton variant="banner" />
      </div>
    );
  }

  return <HomeView />;
}
