<script lang="ts">
  import { marked } from 'marked';
  import { runCheck } from '$lib/checker';
  import { updateProgress, getProgress } from '$lib/db';
  import { t } from '$lib/i18n';
  import type { Task } from '$lib/courses';

  export let task: Task | null = null;
  export let onComplete: (taskId: string) => void = () => {};

  let status: 'idle' | 'checking' | 'pass' | 'fail' = 'idle';
  let checkMessage = '';
  let showHints = false;
  let currentHintIndex = 0;
  let progress: any = null;

  async function loadProgress() {
    if (!task) return;
    progress = await getProgress(task.courseId, task.id);
  }

  async function handleCheck() {
    if (!task) return;
    
    status = 'checking';
    checkMessage = t('task.checking');
    
    try {
      const result = await runCheck(task.check);
      status = result.pass ? 'pass' : 'fail';
      checkMessage = result.message;
      
      if (result.pass) {
        await updateProgress({
          courseId: task.courseId,
          taskId: task.id,
          status: 'completed',
          completedAt: Date.now(),
          attempts: (progress?.attempts || 0) + 1
        });
        onComplete(task.id);
      } else {
        await updateProgress({
          courseId: task.courseId,
          taskId: task.id,
          status: 'failed',
          attempts: (progress?.attempts || 0) + 1
        });
      }
    } catch (error) {
      status = 'fail';
      checkMessage = `Check error: ${error instanceof Error ? error.message : 'Unknown error'}`;
    }
  }

  function showNextHint() {
    if (!task) return;
    if (currentHintIndex < task.hints.length - 1) {
      currentHintIndex++;
    } else {
      showHints = false;
      currentHintIndex = 0;
    }
  }

  function getDifficultyClass(difficulty: string) {
    switch (difficulty) {
      case 'EASY': return 'badge-easy';
      case 'MEDIUM': return 'badge-medium';
      case 'HARD': return 'badge-hard';
      default: return '';
    }
  }

  function getStatusText(status: string): string {
    switch (status) {
      case 'completed': return t('task.status.completed');
      case 'in-progress': return t('task.status.in_progress');
      case 'failed': return t('task.status.failed');
      default: return t('task.status.not_started');
    }
  }

  $: if (task) loadProgress();
</script>

<div class="task-panel flex-1 flex flex-col overflow-y-auto p-4">
  <div class="mb-4">
    <div class="flex items-center justify-between gap-2 mb-2">
      <h2 class="text-lg font-semibold">{task?.title}</h2>
      <span class="badge {getDifficultyClass(task?.difficulty || '')}">{t('difficulty.' + (task?.difficulty?.toLowerCase() || '')) || task?.difficulty}</span>
    </div>
    <p class="text-muted text-sm">{task?.description}</p>
    <div class="flex items-center gap-4 mt-2 text-xs text-muted">
      <span>⏱ ~{task?.estimatedMinutes} {t('time.minutes')}</span>
      <span>🎯 {task?.skills?.join(', ')}</span>
    </div>
  </div>

  <div class="mb-4">
    <h3 class="text-sm font-medium mb-2">{t('task.instructions')}</h3>
    <ol class="space-y-2 text-sm">
      {#each task?.instructions || [] as instruction, i}
        <li class="flex gap-2">
          <span class="text-muted shrink-0">{i + 1}.</span>
          <span>{@html marked.parse(instruction)}</span>
        </li>
      {/each}
    </ol>
  </div>

  <div class="mb-4">
    <h3 class="text-sm font-medium mb-2">{t('task.references')}</h3>
    <div class="flex flex-wrap gap-2">
      {#each task?.references || [] as ref}
        <a href={ref.url} class="badge badge-easy text-xs" target="_blank">{ref.title}</a>
      {/each}
    </div>
  </div>

  <div class="mb-4 p-3 rounded border border-border bg-surface-2">
    <div class="flex items-center justify-between mb-2">
      <h3 class="text-sm font-medium">{t('task.check')}</h3>
      <span class="text-xs text-muted">{getStatusText(progress?.status || '')}</span>
    </div>
    
    <button 
      class="btn btn-primary w-full"
      onclick={handleCheck}
      disabled={status === 'checking'}
    >
      {#if status === 'checking'}
        <svg class="animate-spin w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/></svg>
        {t('task.checking')}
      {:else if status === 'pass'}
        ✓ {t('task.pass')}
      {:else if status === 'fail'}
        ✗ {t('task.fail')}
      {:else}
        {t('task.run')}
      {/if}
    </button>

    {#if checkMessage}
      <p class="mt-2 text-sm {status === 'pass' ? 'text-success' : status === 'fail' ? 'text-danger' : 'text-muted'}">{checkMessage}</p>
    {/if}
  </div>

  {#if task?.hints && task.hints.length > 0}
    <div class="mb-4">
      <button class="btn btn-ghost btn-sm w-full justify-start" onclick={() => { showHints = !showHints; currentHintIndex = 0; }}>
        {showHints ? t('task.hint.hide') : t('task.hint.show')} {t('task.hint.show')} ({currentHintIndex + 1}/{task.hints.length})
      </button>
      
      {#if showHints}
        <div class="mt-2 p-3 rounded border border-warning/30 bg-warning/10 animate-fadeIn">
          <p class="text-sm text-warning font-medium">💡 {t('task.hint.show') === 'Show Hint' ? 'Hint:' : 'ಸೂಚನೆ:'}</p>
          <p class="text-sm mt-1">{task.hints[currentHintIndex]}</p>
          {#if currentHintIndex < task.hints.length - 1}
            <button class="btn btn-ghost btn-sm mt-2" onclick={showNextHint}>{t('task.hint.next')}</button>
          {:else}
            <p class="text-xs text-muted mt-2">{t('task.hint.no_more')}</p>
          {/if}
        </div>
      {/if}
    </div>
  {/if}

  {#if task?.examQuestion}
    <div class="p-3 rounded border border-accent/30 bg-accent/10">
      <p class="text-xs text-accent font-medium mb-1">📝 {t('task.exam_question')} ({task.examQuestion.marks} {t('task.marks')})</p>
      <p class="text-sm">{task.examQuestion.question}</p>
      <details class="mt-2">
        <summary class="text-xs text-accent cursor-pointer">{t('task.show_answer')}</summary>
        <p class="text-sm mt-2">{task.examQuestion.modelAnswer}</p>
      </details>
    </div>
  {/if}
</div>

<style>
  .task-panel { max-height: 100%; }
  .flex { display: flex; }
  .flex-1 { flex: 1; }
  .flex-col { flex-direction: column; }
  .flex-wrap { flex-wrap: wrap; }
  .items-center { align-items: center; }
  .justify-between { justify-content: space-between; }
  .gap-2 { gap: 8px; }
  .gap-4 { gap: 16px; }
  .mb-2 { margin-bottom: 8px; }
  .mb-4 { margin-bottom: 16px; }
  .mt-1 { margin-top: 4px; }
  .mt-2 { margin-top: 8px; }
  .p-3 { padding: 12px; }
  .p-4 { padding: 16px; }
  .text-sm { font-size: 0.875rem; }
  .text-xs { font-size: 0.75rem; }
  .text-lg { font-size: 1.125rem; }
  .font-medium { font-weight: 500; }
  .font-semibold { font-weight: 600; }
  .text-muted { color: var(--muted); }
  .text-success { color: var(--success); }
  .text-danger { color: var(--danger); }
  .text-warning { color: var(--warning); }
  .text-accent { color: var(--accent); }
  .rounded { border-radius: var(--radius); }
  .border { border: 1px solid var(--border); }
  .bg-surface-2 { background: var(--surface-2); }
  .bg-warning\/10 { background: #ffb8001a; }
  .bg-accent\/10 { background: #00d4aa1a; }
  .border-warning\/30 { border-color: #ffb8004d; }
  .border-accent\/30 { border-color: #00d4aa4d; }
  .shrink-0 { flex-shrink: 0; }
  .space-y-2 > * + * { margin-top: 8px; }
  .w-full { width: 100%; }
  .animate-fadeIn { animation: fadeIn 0.2s ease; }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
  .animate-spin { animation: spin 1s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
</style>
