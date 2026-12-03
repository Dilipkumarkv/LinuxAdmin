<script lang="ts">
  import { marked } from 'marked';
  import { onMount } from 'svelte';
  import { t } from '$lib/i18n';

  export let references: Array<{ title: string; url: string }> = [];
  
  let activeRef: { title: string; content: string } | null = null;
  let loading = false;

  async function loadReference(url: string) {
    if (activeRef?.title === url.split('/').pop()) return;
    
    loading = true;
    try {
      const response = await fetch(`/content/references${url}.md`);
      if (response.ok) {
        const text = await response.text();
        const content = text.replace(/^---[\s\S]*?---/, '').trim();
        activeRef = { title: url.split('/').pop() || t('reference.title'), content };
      }
    } catch {
      activeRef = { title: t('reference.error'), content: t('reference.load_error') };
    } finally {
      loading = false;
    }
  }

  function closeReference() {
    activeRef = null;
  }
</script>

<div class="reference-panel w-96 border-l border-border bg-surface flex flex-col">
  <div class="p-3 border-b border-border flex items-center justify-between">
    <h3 class="font-medium">{t('reference.title')}</h3>
    {#if activeRef}
      <button class="btn btn-ghost btn-sm" onclick={closeReference}>✕</button>
    {/if}
  </div>

  {#if activeRef}
    <div class="flex-1 overflow-y-auto p-3">
      <div class="prose max-w-none text-sm">
        {@html marked.parse(activeRef.content)}
      </div>
    </div>
  {:else}
    <div class="flex-1 overflow-y-auto p-3">
      <div class="space-y-2">
        {#each references as ref}
          <button 
            class="w-full text-left p-2 rounded hover:bg-surface-2 transition text-sm flex items-center justify-between"
            onclick={() => loadReference(ref.url)}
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

  <div class="p-3 border-t border-border">
    <a href="/ref" target="_blank" class="text-sm text-accent hover:underline">{t('reference.all')}</a>
  </div>
</div>

<style>
  .reference-panel { height: 100vh; max-height: 100vh; }
  .w-96 { width: 384px; }
  .border-l { border-left: 1px solid var(--border); }
  .bg-surface { background: var(--surface); }
  .flex { display: flex; }
  .flex-col { flex-direction: column; }
  .flex-1 { flex: 1; }
  .items-center { align-items: center; }
  .justify-between { justify-content: space-between; }
  .p-3 { padding: 12px; }
  .space-y-2 > * + * { margin-top: 8px; }
  .w-full { width: 100%; }
  .text-left { text-align: left; }
  .text-center { text-align: center; }
  .text-sm { font-size: 0.875rem; }
  .font-medium { font-weight: 500; }
  .text-muted { color: var(--muted); }
  .text-accent { color: var(--accent); }
  .rounded { border-radius: var(--radius); }
  .hover\:bg-surface-2:hover { background: var(--surface-2); }
  .transition { transition: all var(--transition); }
  .py-8 { padding-top: 32px; padding-bottom: 32px; }
  .w-4 { width: 16px; }
  .h-4 { height: 16px; }
  .prose { line-height: 1.7; }
  .prose h1, .prose h2, .prose h3 { margin-top: 16px; margin-bottom: 8px; color: var(--fg); }
  .prose code { background: var(--surface-2); padding: 2px 6px; border-radius: 4px; font-size: 0.9em; }
  .prose pre { background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 12px; overflow-x: auto; margin: 12px 0; }
  .prose pre code { background: none; padding: 0; }
  .prose table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 0.85rem; }
  .prose th, .prose td { padding: 8px; border: 1px solid var(--border); text-align: left; }
  .prose th { background: var(--surface-2); font-weight: 600; }
  .prose ul, .prose ol { margin-left: 16px; margin-bottom: 12px; }
  .prose a { color: var(--accent); }
</style>
