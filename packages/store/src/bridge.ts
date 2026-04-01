/**
 * bridge.ts — postMessage MFE ↔ Shell communication protocol
 *
 * The shell (React) embeds each framework-owned page in an <iframe>.
 * This module provides the contract both sides use to exchange events.
 *
 * Shell → MFE  messages (ShellMessage):
 *   SH_INIT       — sent when the iframe finishes loading; carries the active profile ID
 *   SH_WL_SYNC    — sent after the shell refreshes its watchlist; MFE should do the same
 *
 * MFE → Shell  messages (MfeMessage):
 *   MFE_NAV       — MFE requests the shell to navigate to a given path
 *   MFE_WL_CHANGE — MFE changed the watchlist; shell should refresh its store
 *   MFE_READY     — MFE has mounted and is ready to receive SH_INIT
 */

import { selectProfile } from './actions/bootstrap.actions.js';

// ── Message types ─────────────────────────────────────────────────��──────────

export type ShellMessage =
  | { type: 'SH_INIT'; profileId: number }
  | { type: 'SH_WL_SYNC' };

export type MfeMessage =
  | { type: 'MFE_NAV'; path: string }
  | { type: 'MFE_WL_CHANGE' }
  | { type: 'MFE_READY' };

// ── MFE side ────────────────────────────────────────────────────────────────

let bridgeInitialised = false;

/**
 * Call once in each MFE's main.ts.
 * Listens for shell messages and wires them to store actions.
 * Also announces readiness to the shell so the shell can send SH_INIT.
 */
export function initMfeBridge(): void {
  if (bridgeInitialised || !isInsideShell()) return;
  bridgeInitialised = true;

  window.addEventListener('message', (event: MessageEvent<ShellMessage>) => {
    if (!event.data?.type) return;
    const msg = event.data;

    if (msg.type === 'SH_INIT') {
      // Shell is telling us which profile is active
      selectProfile(msg.profileId).catch(err =>
        console.error('[bridge] selectProfile failed:', err),
      );
    }
    // SH_WL_SYNC: MFEs can watch for this and refresh their watchlist if needed.
    // They can subscribe to $watchlist in their own store instance.
  });

  // Tell the shell we're ready (shell may have loaded the iframe before this code ran)
  postToShell({ type: 'MFE_READY' });
}

/** Navigate the shell to a given path (e.g. /player/slug). */
export function notifyShellNav(path: string): void {
  postToShell({ type: 'MFE_NAV', path });
}

/** Tell the shell that this MFE changed the watchlist (add/remove). */
export function notifyShellWatchlistChanged(): void {
  postToShell({ type: 'MFE_WL_CHANGE' });
}

// ── Helpers ──────────────────────────────────────────────────────────────────

/** True when this page is embedded inside a parent frame (the shell). */
export function isInsideShell(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true; // cross-origin access blocked → must be in an iframe
  }
}

function postToShell(msg: MfeMessage): void {
  if (isInsideShell()) {
    window.parent.postMessage(msg, '*');
  }
}
