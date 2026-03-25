import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { $currentProfile } from '@streamhub/store';
import type { Profile, UserPreference } from '@streamhub/types';
import {
  loadProfileWithPreferences,
  savePreferences,
} from '../services/profile.service.js';
import type { PreferencesSaveEvent } from '../components/preference-editor.js';

@customElement('profile-page')
export class ProfilePage extends LitElement {
  static styles = css`
    :host {
      display: block;
    }

    .profile-page {
      padding: var(--space-8) var(--space-6);
      max-width: 800px;
      margin: 0 auto;
    }

    .profile-page__header {
      margin-bottom: var(--space-6);
    }

    .profile-page__title {
      font-size: var(--text-3xl);
      font-weight: var(--font-bold);
      color: var(--color-text-primary);
    }

    .profile-page__content {
      display: flex;
      flex-direction: column;
      gap: var(--space-6);
    }

    .profile-page__toast {
      position: fixed;
      bottom: var(--space-6);
      right: var(--space-6);
      padding: var(--space-3) var(--space-5);
      background-color: var(--color-success, #43a047);
      color: white;
      border-radius: var(--radius-md);
      font-size: var(--text-sm);
      font-weight: var(--font-medium);
      box-shadow: var(--shadow-lg);
      animation: slide-in 0.2s ease;
    }

    @keyframes slide-in {
      from { transform: translateY(var(--space-4)); opacity: 0; }
      to   { transform: translateY(0); opacity: 1; }
    }

    .profile-page__error {
      color: var(--color-error, #e53935);
      font-size: var(--text-sm);
      padding: var(--space-4);
      background-color: var(--color-bg-elevated);
      border-radius: var(--radius-md);
      border: 1px solid var(--color-error, #e53935);
    }
  `;

  @state() private profile: Profile | null = null;
  @state() private preferences: UserPreference | null = null;
  @state() private isLoading = true;
  @state() private error: string | null = null;
  @state() private showToast = false;

  private unsubscribe: (() => void) | null = null;

  connectedCallback() {
    super.connectedCallback();
    this.unsubscribe = $currentProfile.subscribe(profile => {
      if (profile && profile.id !== this.profile?.id) {
        this.loadData(profile.id);
      }
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.unsubscribe?.();
  }

  private async loadData(profileId: number) {
    this.isLoading = true;
    this.error = null;
    try {
      const { profile, preferences } = await loadProfileWithPreferences(profileId);
      this.profile = profile;
      this.preferences = preferences;
    } catch (err) {
      console.error('[ProfilePage] Load failed:', err);
      this.error = 'Failed to load profile. Please try again.';
    } finally {
      this.isLoading = false;
    }
  }

  private async handlePreferencesSave(event: CustomEvent<PreferencesSaveEvent>) {
    if (!this.preferences) return;
    try {
      const updated = await savePreferences(this.preferences.id, event.detail.patch);
      this.preferences = updated;
      this.showToast = true;
      setTimeout(() => {
        this.showToast = false;
      }, 2500);
    } catch (err) {
      console.error('[ProfilePage] Save preferences failed:', err);
    }
  }

  render() {
    if (this.isLoading) {
      return html`
        <div class="profile-page">
          <loading-skeleton variant="text" count="3"></loading-skeleton>
        </div>
      `;
    }

    return html`
      <div class="profile-page">
        <header class="profile-page__header">
          <h1 class="profile-page__title">Profile</h1>
        </header>

        <div class="profile-page__content">
          ${this.error
            ? html`<div class="profile-page__error">${this.error}</div>`
            : html`
                <profile-card .profile=${this.profile}></profile-card>
                <preference-editor
                  .preferences=${this.preferences}
                  @preferences-save=${this.handlePreferencesSave}
                ></preference-editor>
              `}
        </div>

        ${this.showToast
          ? html`<div class="profile-page__toast">Preferences saved!</div>`
          : ''}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'profile-page': ProfilePage;
  }
}
