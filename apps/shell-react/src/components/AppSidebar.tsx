import React from 'react';
import { NavLink } from 'react-router-dom';
import { useStore } from '@nanostores/react';
import { $ui, setSidebarCollapsed } from '@streamhub/store';

const NAV_ITEMS = [
  { to: '/home', icon: '🏠', label: 'Home' },
  { to: '/browse', icon: '🔍', label: 'Browse' },
  { to: '/watchlist', icon: '📋', label: 'My List' },
  { to: '/profile', icon: '👤', label: 'Profile' },
] as const;

export default function AppSidebar() {
  const ui = useStore($ui);
  const isCollapsed = ui.isSidebarCollapsed;

  return (
    <aside
      className={`app-sidebar${isCollapsed ? ' app-sidebar--collapsed' : ''}`}
      aria-label="App navigation"
    >
      <button
        className="app-sidebar__toggle"
        onClick={() => setSidebarCollapsed(!isCollapsed)}
        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!isCollapsed}
      >
        {isCollapsed ? '›' : '‹'}
      </button>

      <nav>
        {NAV_ITEMS.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `app-sidebar__link${isActive ? ' is-active' : ''}`
            }
            title={isCollapsed ? label : undefined}
          >
            <span className="app-sidebar__icon" aria-hidden="true">{icon}</span>
            {!isCollapsed && <span className="app-sidebar__label">{label}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
