<script lang="ts">
  import { getLocale, setLocale, getAvailableLocales, type Locale, t } from '$lib/i18n';

  let currentLocale: Locale = getLocale();

  function changeLocale(locale: Locale) {
    setLocale(locale);
    currentLocale = locale;
  }

  function handleChange(e: Event) {
    const value = (e.target as HTMLSelectElement).value;
    changeLocale(value as Locale);
  }
</script>

<div class="language-switcher flex items-center gap-2">
  <label for="lang-select" class="sr-only">{t('nav.language') || 'Language'}</label>
  <select
    id="lang-select"
    bind:value={currentLocale}
    onchange={handleChange}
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
