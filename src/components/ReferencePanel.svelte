<script lang="ts">
  import { getReference } from '$lib/content';
  import { renderMarkdown, stripFrontMatter } from '$lib/markdown';
  import { t } from '$lib/i18n';

  export let references: Array<{ title: string; url: string }> = [];
  export let openRef: { title: string; url: string } | null = null;
  export let onClose: (() => void) | null = null;

  let activeRef: { title: string; content: string } | null = null;
  let missing = false;

  function loadReference(ref: { title: string; url: string }) {
    const markdown = getReference(ref.url);
    if (!markdown) {
      activeRef = { title: ref.title, content: t('reference.load_error') };
      missing = true;
      return;
    }

    missing = false;
    activeRef = {
      title: ref.title,
      content: stripFrontMatter(markdown)
    };
  }

  function closeReference() {
    activeRef = null;
    missing = false;
  }

  // Selecting another task must not leave the previous task's reference open.
  $: if (references) {
    activeRef = null;
    missing = false;
  }

  // Task panels can ask for a specific reference chip to open directly.
  $: if (openRef) loadReference(openRef);
</script>

<div class="reference-panel animate-fadeIn w-96 border-l border-border bg-surface flex flex-col">
  <div class="p-3 border-b border-border flex items-center justify-between gap-2">
    <h3 class="font-medium truncate">{activeRef ? activeRef.title : t('reference.title')}</h3>
    <div class="flex items-center gap-1">
      {#if activeRef}
        <button class="btn btn-ghost btn-sm" on:click={closeReference} aria-label="Back to reference list">←</button>
      {/if}
      {#if onClose}
        <button class="btn btn-ghost btn-sm" on:click={onClose} aria-label="Close references">✕</button>
      {/if}
    </div>
  </div>

  {#if activeRef}
    <div class="flex-1 overflow-y-auto p-3">
      {#if missing}
        <p class="text-sm text-danger">{activeRef.content}</p>
      {:else}
        <div class="prose max-w-none text-sm">
          {@html renderMarkdown(activeRef.content)}
        </div>
      {/if}
    </div>
  {:else}
    <div class="flex-1 overflow-y-auto p-3">
      <div class="space-y-2">
        {#each references as ref}
          <button
            class="w-full text-left p-2 rounded hover:bg-surface-2 transition text-sm flex items-center justify-between"
            on:click={() => loadReference(ref)}
          >
            <span>{ref.title}</span>
            <svg class="w-4 h-4 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
          </button>
        {/each}

        {#if references.length === 0}
          <p class="text-muted text-sm text-center py-8">{t('reference.none')}</p>
        {/if}
      </div>
    </div>
  {/if}
</div>

<style>
  .reference-panel {
    height: 100%;
    max-height: 100%;
    box-shadow: var(--shadow-soft);
  }
  .w-96 { width: 384px; }
  .border-l { border-left: 1px solid var(--border); }
  .bg-surface { background: var(--surface); }
  .flex { display: flex; }
  .flex-col { flex-direction: column; }
  .flex-1 { flex: 1; }
  .items-center { align-items: center; }
  .justify-between { justify-content: space-between; }
  .gap-1 { gap: 4px; }
  .gap-2 { gap: 8px; }
  .truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .p-2 { padding: 8px; }
  .p-3 { padding: 12px; }
  .space-y-2 > * + * { margin-top: 8px; }
  .w-full { width: 100%; }
  .text-left { text-align: left; }
  .text-center { text-align: center; }
  .text-sm { font-size: 0.875rem; }
  .font-medium { font-weight: 500; }
  .text-muted { color: var(--muted); }
  .text-danger { color: var(--danger); }
  .rounded { border-radius: var(--radius); }
  .hover\:bg-surface-2:hover { background: var(--surface-2); }
  .transition { transition: all var(--transition); }
  .py-8 { padding-top: 32px; padding-bottom: 32px; }
  .w-4 { width: 16px; }
  .h-4 { height: 16px; }
  .prose { line-height: 1.7; overflow-wrap: anywhere; }
  .prose :global(h1), .prose :global(h2), .prose :global(h3) { margin-top: 16px; margin-bottom: 8px; color: var(--fg); }
  .prose :global(h1) { font-size: 1.15rem; }
  .prose :global(h2) { font-size: 1.05rem; }
  .prose :global(h3) { font-size: 0.95rem; }
  .prose :global(code) { background: var(--surface-2); padding: 2px 6px; border-radius: 4px; font-size: 0.9em; font-family: var(--mono); }
  .prose :global(pre) { background: var(--surface-2); border: 1px solid var(--border); border-radius: 8px; padding: 12px; overflow-x: auto; margin: 12px 0; }
  .prose :global(pre code) { background: none; padding: 0; }
  .prose :global(table) { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 0.85rem; }
  .prose :global(th), .prose :global(td) { padding: 6px; border: 1px solid var(--border); text-align: left; }
  .prose :global(th) { background: var(--surface-2); font-weight: 600; }
  .prose :global(ul), .prose :global(ol) { margin-left: 18px; margin-bottom: 12px; }
  .prose :global(a) {
    color: var(--accent);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  @media (max-width: 1400px) {
    /* Below this width three columns squeeze the terminal, so the reference
       panel becomes a drawer over the workspace instead of taking a column. */
    .reference-panel {
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      width: min(384px, 92vw);
      height: 100vh;
      z-index: 40;
      background: color-mix(in srgb, var(--surface) 88%, transparent);
      backdrop-filter: blur(14px);
      box-shadow: -12px 0 32px rgba(0, 0, 0, 0.45), -1px 0 0 var(--accent-soft);
    }
  }
</style>
