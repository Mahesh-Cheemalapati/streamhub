import { atom } from 'nanostores';

export interface ShellUiState {
  /** Whether the global search overlay is open */
  isSearchOpen: boolean;
  /** Whether the navigation sidebar is collapsed */
  isSidebarCollapsed: boolean;
  /** True while the app is in its initial bootstrap phase */
  isBootstrapping: boolean;
  /** Currently active route path — updated by the router on navigation */
  activeRoute: string;
  /** True while a global (non-bootstrap) async operation is in flight */
  globalLoading: boolean;
}

const initialState: ShellUiState = {
  isSearchOpen: false,
  isSidebarCollapsed: false,
  isBootstrapping: true,
  activeRoute: '/',
  globalLoading: false,
};

export const $ui = atom<ShellUiState>(initialState);

export function setSearchOpen(open: boolean): void {
  $ui.set({ ...$ui.get(), isSearchOpen: open });
}

export function setSidebarCollapsed(collapsed: boolean): void {
  $ui.set({ ...$ui.get(), isSidebarCollapsed: collapsed });
}

export function setBootstrapping(value: boolean): void {
  $ui.set({ ...$ui.get(), isBootstrapping: value });
}

export function setActiveRoute(route: string): void {
  $ui.set({ ...$ui.get(), activeRoute: route });
}

export function setGlobalLoading(loading: boolean): void {
  $ui.set({ ...$ui.get(), globalLoading: loading });
}
