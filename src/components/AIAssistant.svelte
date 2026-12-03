<script lang="ts">
  import { onMount } from 'svelte';
  import { getTerminalHistory } from '$lib/db';
  import { getHint, canUseAI } from '$lib/ai';
  import { t } from '$lib/i18n';
  import type { Task } from '$lib/courses';

  export let task: Task | null = null;

  let messages: Array<{ role: 'user' | 'assistant'; content: string }> = [];
  let input = '';
  let loading = false;
  let canUse = true;
  let limitReason = '';

  async function checkAvailability() {
    if (!task) return;
    const result = await canUseAI(task.id);
    canUse = result.allowed;
    limitReason = result.reason || '';
  }

  async function sendMessage() {
    if (!input.trim() || loading || !task || !canUse) return;
    
    const userMessage = input.trim();
    messages.push({ role: 'user', content: userMessage });
    input = '';
    loading = true;

    try {
      const history = await getTerminalHistory(task.id, 20);
      const hint = await getHint({
        taskDescription: task.description,
        allowedCommands: task.aiContext.allowedCommands,
        terminalHistory: history.map(h => ({ command: h.command, output: h.output, exitCode: h.exitCode })),
        currentDirectory: '/root'
      });
      messages.push({ role: 'assistant', content: hint });
    } catch (error) {
      messages.push({ role: 'assistant', content: `${t('ai.error') || 'Sorry, I couldn\'t get a hint:'} ${error instanceof Error ? error.message : 'Unknown error'}` });
    } finally {
      loading = false;
      await checkAvailability();
    }
  }

  function handleKey(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  onMount(() => {
    checkAvailability();
    messages.push({ 
      role: 'assistant', 
      content: t('ai.welcome') || 'Hi! I\'m your Linux learning assistant. Ask me for a hint on the current task. I\'ll guide you but won\'t give the answer directly.' 
    });
  });
</script>

<div class="ai-assistant w-96 border-l border-border bg-surface flex flex-col h-full">
  <div class="p-3 border-b border-border flex items-center justify-between">
    <h3 class="font-medium flex items-center gap-2">
      <svg class="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
      {t('ai.title')}
    </h3>
    {#if !canUse}
      <span class="badge badge-medium text-xs">{limitReason}</span>
    {/if}
  </div>

  <div class="flex-1 overflow-y-auto p-3 space-y-3">
    {#each messages as msg}
      <div class="flex gap-2 {msg.role === 'user' ? 'justify-end' : ''}">
        <div 
          class="max-w-[80%] p-3 rounded-lg {msg.role === 'user' ? 'bg-accent text-bg' : 'bg-surface-2'}"
        >
          <p class="text-sm">{msg.content}</p>
        </div>
      </div>
    {/each}
    {#if loading}
      <div class="flex gap-2">
        <div class="bg-surface-2 p-3 rounded-lg max-w-[80%]">
          <div class="flex gap-1">
            <span class="w-2 h-2 bg-accent rounded-full animate-bounce" style="animation-delay: 0ms"></span>
            <span class="w-2 h-2 bg-accent rounded-full animate-bounce" style="animation-delay: 150ms"></span>
            <span class="w-2 h-2 bg-accent rounded-full animate-bounce" style="animation-delay: 300ms"></span>
          </div>
        </div>
      </div>
    {/if}
  </div>

  <div class="p-3 border-t border-border">
    <div class="flex gap-2">
      <input
        type="text"
        bind:value={input}
        placeholder={canUse ? t('ai.placeholder') : limitReason}
        class="input flex-1"
        onkeydown={handleKey}
        disabled={!canUse || loading}
      />
      <button 
        class="btn btn-primary"
        onclick={sendMessage}
        disabled={!input.trim() || loading || !canUse}
      >
        {t('ai.send')}
      </button>
    </div>
    <p class="text-xs text-muted mt-1 text-center">
      {t('ai.guidance')}
    </p>
  </div>
</div>

<style>
  .ai-assistant { height: 100vh; max-height: 100vh; }
  .w-96 { width: 384px; }
  .border-l { border-left: 1px solid var(--border); }
  .bg-surface { background: var(--surface); }
  .flex { display: flex; }
  .flex-col { flex-direction: column; }
  .h-full { height: 100%; }
  .items-center { align-items: center; }
  .justify-between { justify-content: space-between; }
  .justify-end { justify-content: flex-end; }
  .gap-2 { gap: 8px; }
  .p-3 { padding: 12px; }
  .border-b { border-bottom: 1px solid var(--border); }
  .border-t { border-top: 1px solid var(--border); }
  .font-medium { font-weight: 500; }
  .flex-1 { flex: 1; }
  .flex { display: flex; }
  .flex-col { flex-direction: column; }
  .space-y-3 > * + * { margin-top: 12px; }
  .max-w-\[80\%\] { max-width: 80%; }
  .rounded-lg { border-radius: var(--radius-lg); }
  .bg-accent { background: var(--accent); }
  .bg-surface-2 { background: var(--surface-2); }
  .text-bg { color: var(--bg); }
  .text-sm { font-size: 0.875rem; }
  .text-xs { font-size: 0.75rem; }
  .text-muted { color: var(--muted); }
  .text-center { text-align: center; }
  .input { padding: 8px 12px; border-radius: var(--radius); border: 1px solid var(--border); background: var(--surface); color: var(--fg); }
  .w-5 { width: 20px; }
  .h-5 { height: 20px; }
  .w-2 { width: 8px; }
  .h-2 { height: 8px; }
  .rounded-full { border-radius: 9999px; }
  .animate-bounce { animation: bounce 1s infinite; }
  @keyframes bounce { 0%, 100% { transform: translateY(-25%); } 50% { transform: translateY(0); } }
  .mt-1 { margin-top: 4px; }
</style>
