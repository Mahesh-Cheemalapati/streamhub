import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { $currentProfile, $profiles, $ui, selectProfile, isInsideShell } from '@streamhub/store';
import type { Profile } from '@streamhub/types';

const AVATAR_BG: Record<string, string> = {
  blue:   'linear-gradient(135deg, #1a56db 0%, #4f86f7 100%)',
  green:  'linear-gradient(135deg, #057a55 0%, #0ea36a 100%)',
  red:    'linear-gradient(135deg, #c81e1e 0%, #f05252 100%)',
  purple: 'linear-gradient(135deg, #7C5CFF 0%, #9277FF 100%)',
  orange: 'linear-gradient(135deg, #d03801 0%, #ff8a5b 100%)',
};

@customElement('app-root')
export class AppRoot extends LitElement {
  static styles = css`
    :host {
      display: block;
      min-height: 100vh;
      background-color: var(--color-bg-base);
      color: var(--color-text-primary);
      font-family: var(--font-sans);
    }

    /* Profile selection */
    .profile-selection {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      overflow: hidden;
    }
    .profile-selection__bg {
      position: absolute;
      inset: 0;
      background: radial-gradient(ellipse at 50% 40%, rgba(124, 92, 255, 0.18) 0%, transparent 70%);
      pointer-events: none;
    }
    .profile-selection__inner {
      position: relative;
      z-index: 1;
      text-align: center;
      padding: var(--space-8);
    }
    .logo {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-2);
      margin-bottom: var(--space-10);
    }
    .logo-mark {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-md);
      background: var(--color-brand-primary);
      color: #fff;
      font-size: var(--text-xl);
      font-weight: var(--font-bold);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .logo-text {
      font-size: var(--text-2xl);
      font-weight: var(--font-bold);
    }
    .headline {
      font-size: var(--text-3xl);
      font-weight: var(--font-bold);
      margin-bottom: var(--space-2);
    }
    .sub {
      color: var(--color-text-muted);
      margin-bottom: var(--space-10);
    }
    .tiles {
      display: flex;
      gap: var(--space-6);
      justify-content: center;
      flex-wrap: wrap;
      margin-bottom: var(--space-8);
    }
    .profile-tile {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-3);
      background: none;
      border: 2px solid transparent;
      border-radius: var(--radius-lg);
      padding: var(--space-4);
      cursor: pointer;
      transition: border-color 0.15s, transform 0.15s;
      color: var(--color-text-primary);
      font-family: inherit;
    }
    .profile-tile:hover:not([disabled]) {
      border-color: var(--color-brand-primary);
      transform: translateY(-4px);
    }
    .profile-tile[disabled] { opacity: 0.6; cursor: not-allowed; }
    .profile-tile--skeleton { pointer-events: none; }
    .avatar {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .avatar--skeleton { background: var(--color-bg-elevated); opacity: 0.4; }
    .avatar-initial {
      font-size: var(--text-3xl);
      font-weight: var(--font-bold);
      color: #fff;
    }
    .profile-name { font-size: var(--text-sm); font-weight: var(--font-semibold); }
    .name-skeleton {
      width: 60px;
      height: 14px;
      border-radius: var(--radius-sm);
      background: var(--color-bg-elevated);
    }
    .loading-text { color: var(--color-text-muted); font-size: var(--text-sm); }

    /* Loading state */
    .app-loading {
      padding: var(--space-8);
    }
  `;

  @state() private currentProfile: Profile | null = null;
  @state() private profiles: Profile[] = [];
  @state() private isBootstrapping = true;
  @state() private isSelecting = false;

  private unsubs: Array<() => void> = [];

  connectedCallback() {
    super.connectedCallback();
    this.unsubs.push($currentProfile.subscribe(p => { this.currentProfile = p; }));
    this.unsubs.push($profiles.subscribe(p => { this.profiles = p; }));
    this.unsubs.push($ui.subscribe(ui => { this.isBootstrapping = ui.isBootstrapping; }));
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.unsubs.forEach(u => u());
  }

  private async handleProfileSelect(profileId: number) {
    if (this.isSelecting) return;
    this.isSelecting = true;
    try {
      await selectProfile(profileId);
      // Store update triggers re-render to profile-page
    } catch (err) {
      console.error('[app-root] Profile select failed:', err);
      this.isSelecting = false;
    }
  }

  render() {
    if (this.isBootstrapping) {
      return html`
        <div class="app-loading">
          <loading-skeleton variant="text" count="3"></loading-skeleton>
        </div>
      `;
    }

    // When embedded in the shell the profile arrives via SH_INIT — skip local
    // profile selection and show the profile page directly, even if briefly null.
    if (!this.currentProfile && !isInsideShell()) {
      return this.renderProfileSelection();
    }

    return html`<profile-page></profile-page>`;
  }

  private renderProfileSelection() {
    const tiles = this.profiles.length > 0
      ? this.profiles.map(p => html`
          <div role="listitem">
            <button
              class="profile-tile"
              ?disabled=${this.isSelecting}
              @click=${() => this.handleProfileSelect(p.id)}
              aria-label="Select profile: ${p.name}"
            >
              <div class="avatar" style="background: ${AVATAR_BG[p.avatar] ?? AVATAR_BG.purple}">
                <span class="avatar-initial">${p.name[0]?.toUpperCase()}</span>
              </div>
              <span class="profile-name">${p.name}</span>
            </button>
          </div>
        `)
      : [1, 2].map(() => html`
          <div class="profile-tile profile-tile--skeleton" role="listitem">
            <div class="avatar avatar--skeleton"></div>
            <div class="name-skeleton"></div>
          </div>
        `);

    return html`
      <div class="profile-selection">
        <div class="profile-selection__bg" aria-hidden="true"></div>
        <div class="profile-selection__inner">
          <div class="logo" aria-label="StreamHub">
            <span class="logo-mark">S</span>
            <span class="logo-text">StreamHub</span>
          </div>
          <h1 class="headline">Who's watching?</h1>
          <p class="sub">Select your profile to get started</p>
          <div class="tiles" role="list" aria-label="Profile selection">
            ${tiles}
          </div>
          ${this.isSelecting
            ? html`<p class="loading-text" role="status" aria-live="polite">Loading your experience…</p>`
            : ''}
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'app-root': AppRoot;
  }
}
