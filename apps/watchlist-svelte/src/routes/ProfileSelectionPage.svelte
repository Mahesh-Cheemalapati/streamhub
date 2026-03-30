<script lang="ts">
  import { $profiles as profiles, selectProfile } from '@streamhub/store';
  import type { Profile } from '@streamhub/types';

  const AVATAR_BG: Record<string, string> = {
    blue:   'linear-gradient(135deg, #1a56db 0%, #4f86f7 100%)',
    green:  'linear-gradient(135deg, #057a55 0%, #0ea36a 100%)',
    red:    'linear-gradient(135deg, #c81e1e 0%, #f05252 100%)',
    purple: 'linear-gradient(135deg, #7C5CFF 0%, #9277FF 100%)',
    orange: 'linear-gradient(135deg, #d03801 0%, #ff8a5b 100%)',
  };

  let isSelecting = false;

  async function handleSelect(profile: Profile) {
    if (isSelecting) return;
    isSelecting = true;
    try {
      await selectProfile(profile.id);
      // No explicit navigation — App.svelte reacts to $currentProfile becoming non-null
    } catch (err) {
      console.error('[ProfileSelection] Failed:', err);
      isSelecting = false;
    }
  }
</script>

<div class="profile-selection">
  <div class="profile-selection__bg" aria-hidden="true" />

  <div class="profile-selection__inner">
    <div class="profile-selection__logo" aria-label="StreamHub">
      <span class="profile-selection__logo-mark">S</span>
      <span class="profile-selection__logo-text">StreamHub</span>
    </div>

    <h1 class="profile-selection__headline">Who's watching?</h1>
    <p class="profile-selection__sub">Select your profile to get started</p>

    <div class="profile-selection__tiles" role="list" aria-label="Profile selection">
      {#each $profiles as profile (profile.id)}
        <div role="listitem">
          <button
            class="profile-tile"
            on:click={() => handleSelect(profile)}
            disabled={isSelecting}
            aria-label="Select profile: {profile.name}"
          >
            <div
              class="profile-tile__avatar"
              style="background: {AVATAR_BG[profile.avatar] ?? AVATAR_BG.purple}"
            >
              <span class="profile-tile__avatar-initial">
                {profile.name[0]?.toUpperCase() ?? '?'}
              </span>
            </div>
            <span class="profile-tile__name">{profile.name}</span>
          </button>
        </div>
      {:else}
        {#each [1, 2] as i}
          <div class="profile-tile profile-tile--skeleton" role="listitem">
            <div class="profile-tile__avatar profile-tile__avatar--skeleton" />
            <div class="profile-tile__name--skeleton" />
          </div>
        {/each}
      {/each}
    </div>

    {#if isSelecting}
      <p class="profile-selection__loading" role="status" aria-live="polite">
        Loading your experience…
      </p>
    {/if}
  </div>
</div>
