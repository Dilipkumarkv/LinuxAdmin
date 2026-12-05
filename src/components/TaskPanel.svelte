<script lang="ts">
  import { runCheck } from '$lib/checker';
  import { updateProgress, getProgress } from '$lib/db';
  import { getCourse } from '$lib/courses';
  import { renderMarkdownInline } from '$lib/markdown';
  import { t } from '$lib/i18n';
  import { playFailFx, playSuccessFx } from '$lib/fx';
  import type { Reference, Task } from '$lib/courses';

  export let task: Task | null = null;
  export let onComplete: (taskId: string) => void = () => {};
  export let onOpenReference: (ref: Reference) => void = () => {};

  let status: 'idle' | 'checking' | 'pass' | 'fail' = 'idle';
  let checkMessage = '';
  let showHints = false;
  let currentHintIndex = 0;
  let progress: any = null;

  $: course = task ? getCourse(task.courseId) : null;

  async function loadProgress() {
    progress = task ? await getProgress(task.courseId, task.id) : null;
  }

  $: if (task?.id) {
    showHints = false;
    currentHintIndex = 0;
    status = 'idle';
    checkMessage = '';
    void loadProgress();
  }

  async function handleCheck() {
    if (!task) return;

    status = 'checking';
    checkMessage = t('task.checking');

    try {
      const result = await runCheck(task.check);
      status = result.pass ? 'pass' : 'fail';
      checkMessage = result.message;
      if (result.pass) playSuccessFx();
      else playFailFx();

      if (result.pass) {
        await updateProgress({
          courseId: task.courseId,
          taskId: task.id,
          status: 'completed',
          completedAt: Date.now(),
          attempts: (progress?.attempts || 0) + 1
        });
        await loadProgress();
        onComplete(task.id);
      } else {
        await updateProgress({
          courseId: task.courseId,
          taskId: task.id,
          status: 'failed',
          attempts: (progress?.attempts || 0) + 1
        });
        await loadProgress();
        // A failed attempt is still progress (it updates the sidebar marker),
        // so refresh the shared progress view as well.
        onComplete(task.id);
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
      case 'EASY':
        return 'badge-easy';
      case 'MEDIUM':
        return 'badge-medium';
      case 'HARD':
        return 'badge-hard';
      default:
        return '';
    }
  }

  function getStatusText(value: string): string {
    switch (value) {
      case 'completed':
        return t('task.status.completed');
      case 'in-progress':
        return t('task.status.in_progress');
      case 'failed':
        return t('task.status.failed');
      default:
        return t('task.status.not_started');
    }
  }
</script>

<div class="task-panel flex-1 flex flex-col overflow-y-auto p-4">
  {#if task}
    <div class="mb-4">
      <div class="flex items-center justify-between gap-2 mb-2">
        <h2 class="task-title text-lg font-semibold">{task.title}</h2>
        <span class="badge {getDifficultyClass(task.difficulty)}">{t('difficulty.' + task.difficulty.toLowerCase())}</span>
      </div>
      <p class="text-muted text-sm">{task.description}</p>

      <div class="flex flex-wrap items-center gap-2 mt-3">
        <span class="badge badge-neutral">{t('task.week')} {course?.week ?? '?'} · {course?.co.join(' / ') ?? ''}</span>
        <span class="badge {task.labType === 'design' ? 'badge-medium' : 'badge-easy'}">
          {task.labType === 'design' ? t('task.lab.design') : t('task.lab.terminal')}
        </span>
        <span class="text-xs text-muted">⏱ ~{task.estimatedMinutes} {t('time.minutes')}</span>
      </div>

      <p class="text-xs text-muted mt-2">🎯 {task.skills.join(' · ')}</p>
    </div>

    {#if task.labType === 'design'}
      <div class="note-card mb-4 p-3 rounded">
        <p class="text-xs text-accent font-medium mb-1">{t('task.lab.design')}</p>
        <p class="text-sm">{task.labNote || t('task.design_notice')}</p>
      </div>
    {/if}

    <div class="mb-4">
      <h3 class="text-sm font-medium mb-2">{t('task.instructions')}</h3>
      <ol class="space-y-2 text-sm">
        {#each task.instructions as instruction, i}
          <li class="flex gap-2">
            <span class="text-muted shrink-0">{i + 1}.</span>
            <span class="markdown-inline">{@html renderMarkdownInline(instruction)}</span>
          </li>
        {/each}
      </ol>
    </div>

    <div class="mb-4">
      <h3 class="text-sm font-medium mb-2">{t('task.references')}</h3>
      <div class="flex flex-wrap gap-2">
        {#each task.references as ref}
          <button class="ref-chip" on:click={() => onOpenReference(ref)} title={ref.title}>
            {ref.title}
          </button>
        {/each}
      </div>
    </div>

    <div class="check-card mb-4 p-3 rounded">
      <div class="flex items-center justify-between mb-2">
        <h3 class="text-sm font-medium">{t('task.check')}</h3>
        <span class="text-xs text-muted">{getStatusText(progress?.status || '')}</span>
      </div>

      <button
        class="btn btn-primary w-full"
        class:animate-pass={status === 'pass'}
        class:animate-fail={status === 'fail'}
        on:click={handleCheck}
        disabled={status === 'checking'}
        title="Run check (Ctrl+Enter)"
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
        <p
          class="result-message mt-2 text-sm {status === 'pass' ? 'pass' : status === 'fail' ? 'fail' : ''}"
          aria-live="polite"
        >{checkMessage}</p>
      {/if}
    </div>

    {#if task.hints.length > 0}
      <div class="mb-4">
        <button class="btn btn-ghost btn-sm w-full justify-start" on:click={() => { showHints = !showHints; currentHintIndex = 0; }}>
          {showHints ? t('task.hint.hide') : t('task.hint.show')}
          {#if showHints}({currentHintIndex + 1}/{task.hints.length}){/if}
        </button>

        {#if showHints}
          <div class="mt-2 p-3 rounded border border-warning/30 bg-warning/10 animate-fadeIn">
            <p class="text-sm text-warning font-medium">💡 {showHints ? t('task.hint.show') : ''}</p>
            <p class="text-sm mt-1">{task.hints[currentHintIndex]}</p>
            {#if currentHintIndex < task.hints.length - 1}
              <button class="btn btn-ghost btn-sm mt-2" on:click={showNextHint}>{t('task.hint.next')}</button>
            {:else}
              <p class="text-xs text-muted mt-2">{t('task.hint.no_more')}</p>
            {/if}
          </div>
        {/if}
      </div>
    {/if}

    {#if task.examQuestion}
      <div class="note-card p-3 rounded">
        <p class="text-xs text-accent font-medium mb-1">📝 {t('task.exam_question')} ({task.examQuestion.marks} {t('task.marks')})</p>
        <p class="text-sm">{task.examQuestion.question}</p>
        <details class="mt-2">
          <summary class="text-xs text-accent cursor-pointer">{t('task.show_answer')}</summary>
          <p class="text-sm mt-2">{task.examQuestion.modelAnswer}</p>
        </details>
      </div>
    {/if}
  {:else}
    <p class="text-muted text-sm">{t('app.empty_task')}</p>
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
  .justify-start { justify-content: flex-start; }
  .gap-2 { gap: 8px; }
  .gap-4 { gap: 16px; }
  .mb-1 { margin-bottom: 4px; }
  .mb-2 { margin-bottom: 8px; }
  .mb-4 { margin-bottom: 16px; }
  .mt-1 { margin-top: 4px; }
  .mt-2 { margin-top: 8px; }
  .mt-3 { margin-top: 12px; }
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
  .border-warning\/30 { border-color: #ffb8004d; }
  .shrink-0 { flex-shrink: 0; }
  .space-y-2 > * + * { margin-top: 8px; }
  .w-full { width: 100%; }
  .w-4 { width: 16px; }
  .h-4 { height: 16px; }
  .cursor-pointer { cursor: pointer; }
  .animate-fadeIn { animation: fadeIn 0.2s ease; }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
  .animate-spin { animation: spin 1s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .markdown-inline :global(p) { display: inline; margin: 0; }
  .task-title {
    position: relative;
    padding-bottom: 6px;
  }
  .task-title::after {
    content: '';
    position: absolute;
    left: 0;
    bottom: 0;
    width: 56px;
    height: 2px;
    border-radius: 999px;
    background: linear-gradient(90deg, var(--accent), transparent);
    box-shadow: 0 0 12px var(--accent-soft);
  }
  .note-card {
    border: 1px solid var(--accent-soft);
    background: linear-gradient(180deg, var(--accent-soft), transparent 140%);
  }
  .check-card {
    border: 1px solid var(--border);
    background: linear-gradient(180deg, var(--surface-2), var(--surface));
    box-shadow: var(--shadow-soft);
  }
  .markdown-inline :global(code) { background: var(--surface-2); padding: 1px 5px; border-radius: 4px; font-family: var(--mono); }
  .markdown-inline :global(strong) { font-weight: 600; }
</style>
