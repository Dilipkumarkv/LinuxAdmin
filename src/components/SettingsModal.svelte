<script lang="ts">
  import { clearAllData } from '$lib/db';
  import { t } from '$lib/i18n';
  import {
    ACCENTS,
    ACCENT_COLORS,
    uiSettings,
    updateUiSettings,
    type Accent,
    type UiSettings
  } from '$lib/ui';
  import { resetRootFilesystem } from '$lib/webvm';

  export let onClose: () => void = () => {};

  type ToggleKey = 'animations' | 'sound' | 'confetti';
  const effectKeys: ToggleKey[] = ['animations', 'sound', 'confetti'];

  function setAccent(accent: Accent) {
    void updateUiSettings({ accent });
  }

  function toggle(key: ToggleKey) {
    void updateUiSettings({ [key]: !$uiSettings[key] } as Partial<UiSettings>);
  }

  function handleResetVM() {
    if (window.confirm(t('terminal.reset_confirm'))) resetRootFilesystem();
  }

  async function handleResetProgress() {
    if (!window.confirm(t('settings.reset_progress_confirm'))) return;
    await clearAllData();
    location.reload();
  }

  function handleBackdrop(event: MouseEvent) {
    if (event.target === event.currentTarget) onClose();
  }
</script>

<div class="modal-backdrop" on:click={handleBackdrop} role="presentation">
  <div class="modal" role="dialog" aria-modal="true" aria-label={t('settings.title')}>
    <div class="flex items-center justify-between mb-4">
      <h2>{t('settings.title')}</h2>
      <button class="icon-btn" on:click={onClose} aria-label={t('settings.close')} title={t('settings.close')}>
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
      </button>
    </div>

    <p class="label">{t('settings.appearance')}</p>
    <div class="setting-row">
      <div>
        <div class="setting-label">{t('settings.accent')}</div>
        <div class="setting-hint">Applies immediately and is stored locally.</div>
      </div>
      <div class="swatches">
        {#each ACCENTS as accent}
          <button
            class="swatch"
            class:active={$uiSettings.accent === accent}
            style="--swatch: {ACCENT_COLORS[accent]}"
            on:click={() => setAccent(accent)}
            aria-label={`${t('settings.accent')}: ${accent}`}
            title={accent}
          ></button>
        {/each}
      </div>
    </div>

    <p class="label mt-4">{t('settings.effects')}</p>
    {#each effectKeys as key}
      <div class="setting-row">
        <div>
          <div class="setting-label">{t(`settings.${key}`)}</div>
          <div class="setting-hint">{$uiSettings[key] ? t('settings.on') : t('settings.off')}</div>
        </div>
        <button
          class="toggle"
          class:on={$uiSettings[key]}
          role="switch"
          aria-checked={$uiSettings[key]}
          aria-label={t(`settings.${key}`)}
          on:click={() => toggle(key)}
        ></button>
      </div>
    {/each}

    <p class="label mt-4">{t('settings.actions')}</p>
    <div class="flex flex-col gap-2 mt-2">
      <button class="btn btn-secondary w-full" on:click={handleResetVM}>{t('settings.reset_vm')}</button>
      <button class="btn btn-secondary w-full" on:click={handleResetProgress}>{t('settings.reset_progress')}</button>
    </div>
  </div>
</div>

<style>
  .flex { display: flex; }
  .flex-col { flex-direction: column; }
  .items-center { align-items: center; }
  .justify-between { justify-content: space-between; }
  .gap-2 { gap: 8px; }
  .mb-4 { margin-bottom: 16px; }
  .mt-2 { margin-top: 8px; }
  .mt-4 { margin-top: 16px; }
  .w-full { width: 100%; }
  .w-5 { width: 20px; }
  .h-5 { height: 20px; }
</style>
