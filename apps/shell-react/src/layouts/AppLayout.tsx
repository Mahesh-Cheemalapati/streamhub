import React from 'react';
import AppHeader from '../components/AppHeader.js';
import AppSidebar from '../components/AppSidebar.js';

interface AppLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="app-layout">
      <AppHeader />
      <div className="app-layout__body">
        <AppSidebar />
        <main className="app-layout__content" id="main-content" role="main">
          {children}
        </main>
      </div>
    </div>
  );
}
