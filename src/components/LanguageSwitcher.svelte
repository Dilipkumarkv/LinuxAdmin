<script lang="ts">
  import { getLocale, setLocale, getAvailableLocales } from '$lib/i18n';
  import { onMount } from 'svelte';

  let currentLocale = $state(getLocale());

  function changeLocale(locale: 'en' | 'kn') {
    setLocale(locale);
    currentLocale = locale;
  }
</script>

<div class="language-switcher flex items-center gap-2">
  <label for="lang-select" class="sr-only">{t('nav.language') || 'Language'}</label>
  <select
    id="lang-select"
    bind:value={currentLocale}
    onchange={(e) => changeLocale(e.target.value as 'en' | 'kn')}
    class="input text-sm py-1 px-2 min-w-[100px]"
    aria-label="Select language"
  >
    {#each getAvailableLocales() as locale}
      <option value={locale}>
        {locale === 'en' ? 'English' : 'ಕನ್ನಡ'}
      </option>
    {/each}
  </select>
</div>
