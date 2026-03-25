import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { UserPreference, ContentMood, ContentPace } from '@streamhub/types';

const ALL_GENRES = [
  'action', 'comedy', 'drama', 'horror', 'sci-fi',
  'thriller', 'romance', 'animation', 'documentary', 'fantasy',
];

const ALL_MOODS: ContentMood[] = ['dark', 'light', 'intense', 'relaxed', 'inspiring'];
const ALL_PACES: ContentPace[] = ['slow', 'moderate', 'fast'];

export interface PreferencesSaveEvent {
  patch: Partial<UserPreference>;
}

@customElement('preference-editor')
export class PreferenceEditor extends LitElement {
  static styles = css`
    :host {
      display: block;
    }

    .preference-editor {
      padding: var(--space-6);
      background-color: var(--color-bg-elevated);
      border-radius: var(--radius-xl);
      border: 1px solid var(--color-border);
    }

    .preference-editor__title {
      font-size: var(--text-lg);
      font-weight: var(--font-semibold);
      color: var(--color-text-primary);
      margin-bottom: var(--space-6);
    }

    .preference-section {
      margin-bottom: var(--space-6);
    }

    .preference-section:last-of-type {
      margin-bottom: 0;
    }

    .preference-section__label {
      font-size: var(--text-sm);
      font-weight: var(--font-medium);
      color: var(--color-text-secondary);
      text-transform: uppercase;
      letter-spacing: var(--tracking-wide);
      margin-bottom: var(--space-3);
    }

    .preference-chips {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }

    .chip {
      padding: var(--space-1) var(--space-3);
      border-radius: var(--radius-full);
      border: 1px solid var(--color-border);
      background-color: var(--color-bg-base);
      color: var(--color-text-secondary);
      font-size: var(--text-sm);
      cursor: pointer;
      transition: all 0.15s ease;
      text-transform: capitalize;
    }

    .chip:hover {
      border-color: var(--color-brand);
      color: var(--color-text-primary);
    }

    .chip--active {
      background-color: var(--color-brand);
      border-color: var(--color-brand);
      color: white;
    }

    .preference-editor__actions {
      margin-top: var(--space-6);
      display: flex;
      justify-content: flex-end;
    }
  `;

  @property({ type: Object }) preferences: UserPreference | null = null;

  @state() private selectedGenres: string[] = [];
  @state() private selectedMoods: ContentMood[] = [];
  @state() private selectedPaces: ContentPace[] = [];
  @state() private isSaving = false;

  updated(changedProps: Map<string, unknown>) {
    if (changedProps.has('preferences') && this.preferences) {
      this.selectedGenres = [...this.preferences.favoriteGenres];
      this.selectedMoods = [...this.preferences.preferredMoods];
      this.selectedPaces = [...this.preferences.preferredPaces];
    }
  }

  private toggleGenre(genre: string) {
    this.selectedGenres = this.selectedGenres.includes(genre)
      ? this.selectedGenres.filter(g => g !== genre)
      : [...this.selectedGenres, genre];
  }

  private toggleMood(mood: ContentMood) {
    this.selectedMoods = this.selectedMoods.includes(mood)
      ? this.selectedMoods.filter(m => m !== mood)
      : [...this.selectedMoods, mood];
  }

  private togglePace(pace: ContentPace) {
    this.selectedPaces = this.selectedPaces.includes(pace)
      ? this.selectedPaces.filter(p => p !== pace)
      : [...this.selectedPaces, pace];
  }

  private async handleSave() {
    this.isSaving = true;
    const patch: Partial<UserPreference> = {
      favoriteGenres: this.selectedGenres,
      preferredMoods: this.selectedMoods,
      preferredPaces: this.selectedPaces,
    };
    this.dispatchEvent(
      new CustomEvent<PreferencesSaveEvent>('preferences-save', {
        detail: { patch },
        bubbles: true,
        composed: true,
      }),
    );
    // Reset saving state after dispatch (parent handles async)
    await new Promise(r => setTimeout(r, 300));
    this.isSaving = false;
  }

  render() {
    return html`
      <div class="preference-editor">
        <div class="preference-editor__title">Content Preferences</div>

        <div class="preference-section">
          <div class="preference-section__label">Favorite Genres</div>
          <div class="preference-chips">
            ${ALL_GENRES.map(
              genre => html`
                <button
                  class="chip ${this.selectedGenres.includes(genre) ? 'chip--active' : ''}"
                  @click=${() => this.toggleGenre(genre)}
                >
                  ${genre}
                </button>
              `,
            )}
          </div>
        </div>

        <div class="preference-section">
          <div class="preference-section__label">Preferred Moods</div>
          <div class="preference-chips">
            ${ALL_MOODS.map(
              mood => html`
                <button
                  class="chip ${this.selectedMoods.includes(mood) ? 'chip--active' : ''}"
                  @click=${() => this.toggleMood(mood)}
                >
                  ${mood}
                </button>
              `,
            )}
          </div>
        </div>

        <div class="preference-section">
          <div class="preference-section__label">Preferred Pace</div>
          <div class="preference-chips">
            ${ALL_PACES.map(
              pace => html`
                <button
                  class="chip ${this.selectedPaces.includes(pace) ? 'chip--active' : ''}"
                  @click=${() => this.togglePace(pace)}
                >
                  ${pace}
                </button>
              `,
            )}
          </div>
        </div>

        <div class="preference-editor__actions">
          <app-button
            label=${this.isSaving ? 'Saving…' : 'Save Preferences'}
            variant="primary"
            ?loading=${this.isSaving}
            @buttonClick=${this.handleSave}
          ></app-button>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'preference-editor': PreferenceEditor;
  }
}
