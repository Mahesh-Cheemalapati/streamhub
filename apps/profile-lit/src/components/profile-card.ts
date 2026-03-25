import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { Profile } from '@streamhub/types';

@customElement('profile-card')
export class ProfileCard extends LitElement {
  static styles = css`
    :host {
      display: block;
    }

    .profile-card {
      display: flex;
      align-items: center;
      gap: var(--space-6);
      padding: var(--space-6);
      background-color: var(--color-bg-elevated);
      border-radius: var(--radius-xl);
      border: 1px solid var(--color-border);
    }

    .profile-card__avatar {
      width: 80px;
      height: 80px;
      border-radius: var(--radius-full);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: var(--text-3xl);
      font-weight: var(--font-bold);
      color: white;
      flex-shrink: 0;
    }

    .profile-card__info {
      flex: 1;
    }

    .profile-card__name {
      font-size: var(--text-2xl);
      font-weight: var(--font-bold);
      color: var(--color-text-primary);
      margin-bottom: var(--space-1);
    }

    .profile-card__meta {
      display: flex;
      align-items: center;
      gap: var(--space-3);
    }

    .profile-card__age-group {
      font-size: var(--text-sm);
      color: var(--color-text-muted);
      text-transform: capitalize;
    }

    .avatar--red    { background-color: #e53935; }
    .avatar--blue   { background-color: #1e88e5; }
    .avatar--green  { background-color: #43a047; }
    .avatar--purple { background-color: #8e24aa; }
    .avatar--orange { background-color: #fb8c00; }
    .avatar--teal   { background-color: #00897b; }
  `;

  @property({ type: Object }) profile: Profile | null = null;

  private getInitials(name: string): string {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  render() {
    if (!this.profile) return html``;

    const { name, avatarColor, ageGroup } = this.profile;

    return html`
      <div class="profile-card">
        <div class="profile-card__avatar avatar--${avatarColor}">
          ${this.getInitials(name)}
        </div>
        <div class="profile-card__info">
          <div class="profile-card__name">${name}</div>
          <div class="profile-card__meta">
            <span class="profile-card__age-group">${ageGroup}</span>
            <app-badge label="Active" variant="success"></app-badge>
          </div>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'profile-card': ProfileCard;
  }
}
