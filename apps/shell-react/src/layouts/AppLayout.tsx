import React from 'react';
import AppHeader from '../components/AppHeader.js';

interface AppLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="app-layout">
      <AppHeader />
      <main className="app-layout__content" id="main-content" role="main">
        {children}
      </main>
    </div>
  );
}
