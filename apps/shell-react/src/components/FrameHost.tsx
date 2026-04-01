/**
 * FrameHost — embeds a framework-owned MFE page in an iframe.
 *
 * Responsibilities:
 *  1. On iframe load, send SH_INIT so the MFE knows which profile is active.
 *  2. Listen for MFE_NAV and drive React Router navigation.
 *  3. Listen for MFE_WL_CHANGE and refresh the shell's watchlist store.
 *  4. Forward URL search params (e.g. ?q=...) to the iframe URL so search works.
 *  5. Show a fallback React component when the MFE URL is unreachable.
 *
 * The fallback ensures `pnpm dev:shell` (which only starts the React app) still
 * renders all routes — the framework-specific iframes simply aren't available.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useStore } from '@nanostores/react';
import { $currentProfile, refreshWatchlist } from '@streamhub/store';
import type { MfeMessage, ShellMessage } from '@streamhub/store';

interface FrameHostProps {
  /** Base URL of the MFE (e.g. "http://localhost:3002"). */
  mfeUrl: string;
  /** React component rendered when the MFE is unreachable (fallback / dev mode). */
  fallback: React.ComponentType;
  /** Extra path appended to mfeUrl (e.g. "/player/dark-orbit"). */
  extraPath?: string;
}

type FrameState = 'loading' | 'ready' | 'error';

export default function FrameHost({ mfeUrl, fallback: Fallback, extraPath = '' }: FrameHostProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const profile = useStore($currentProfile);
  const [frameState, setFrameState] = useState<FrameState>('loading');

  // ── Build the full iframe src, forwarding any shell search params ──────────
  const iframeSrc = React.useMemo(() => {
    const base = `${mfeUrl}${extraPath}`;
    const shellParams = location.search;
    return shellParams ? `${base}${shellParams}` : base;
  }, [mfeUrl, extraPath, location.search]);

  // ── Send SH_INIT to the MFE once it signals it's ready (MFE_READY) ─────────
  const sendInit = useCallback(() => {
    if (!profile || !iframeRef.current?.contentWindow) return;
    const msg: ShellMessage = { type: 'SH_INIT', profileId: profile.id };
    iframeRef.current.contentWindow.postMessage(msg, '*');
  }, [profile]);

  // Re-send init if the active profile changes while the iframe is mounted
  useEffect(() => {
    if (frameState === 'ready') sendInit();
  }, [profile?.id, frameState, sendInit]);

  // ── Listen for messages from the MFE ────────────────────────────────────────
  useEffect(() => {
    const handler = async (event: MessageEvent<MfeMessage>) => {
      if (!event.data?.type) return;
      const msg = event.data;

      if (msg.type === 'MFE_READY') {
        setFrameState('ready');
        sendInit();
      }

      if (msg.type === 'MFE_NAV') {
        // MFE wants the shell to navigate (e.g. clicking "Play" navigates to /player/slug)
        navigate(msg.path);
      }

      if (msg.type === 'MFE_WL_CHANGE') {
        // MFE changed the watchlist — sync the shell's store so the header/home stays fresh
        await refreshWatchlist().catch(console.error);
      }
    };

    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [navigate, sendInit]);

  // ── Detect when the iframe fails to connect (MFE not running) ───────────────
  // We rely on a timeout: if MFE_READY hasn't arrived within 4 s, fall back.
  useEffect(() => {
    setFrameState('loading');
    const timer = setTimeout(() => {
      setFrameState(s => (s === 'loading' ? 'error' : s));
    }, 4000);
    return () => clearTimeout(timer);
  }, [iframeSrc]);

  if (frameState === 'error') {
    return <Fallback />;
  }

  return (
    <>
      {/* Show fallback content beneath the iframe while it loads */}
      {frameState === 'loading' && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
          <Fallback />
        </div>
      )}
      <iframe
        ref={iframeRef}
        src={iframeSrc}
        title="MFE page"
        style={{
          width: '100%',
          height: 'calc(100vh - 64px)',
          border: 'none',
          display: 'block',
          position: 'relative',
          zIndex: frameState === 'ready' ? 1 : -1,
        }}
        allow="autoplay"
        onLoad={() => {
          // Some MFEs fire onLoad before their JS runs. MFE_READY is the real signal,
          // but send init here too as a best-effort for apps that don't use the bridge.
          sendInit();
        }}
      />
    </>
  );
}
