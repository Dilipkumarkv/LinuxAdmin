<script lang="ts">
  import { onMount } from 'svelte';
  import Terminal from '$components/Terminal.svelte';
  import TaskPanel from '$components/TaskPanel.svelte';
  import ReferencePanel from '$components/ReferencePanel.svelte';
  import ProgressSidebar from '$components/ProgressSidebar.svelte';
  import { COURSES, getCourse } from '$lib/courses';
  import { getTask } from '$lib/content';
  import { initializeVM } from '$lib/webvm';
  import { db, exportAllData, importAllData, recordTerminalHistory } from '$lib/db';
  import { t } from '$lib/i18n';
  import type { Course, Task } from '$lib/courses';

  let currentCourse: Course | null = null;
  let currentTask: Task | null = null;
  let selectedCourseId = '';
  let vmStatus = 'idle';
  let showReferences = true;
  let showProgress = true;
  let loading = true;
  let error: string | null = null;
  let importInput: HTMLInputElement | null = null;
  let progressVersion = 0;

  function firstTask(course: Course): Task | null {
    return course.tasks.length > 0 ? getTask(course.tasks[0]) : null;
  }

  async function init() {
    try {
      loading = true;
      error = null;

      const savedCourse = await db.settings.get('currentCourse');
      const savedTask = await db.settings.get('currentTask');

      if (savedCourse) {
        const course = getCourse(savedCourse.value as string);
        if (course) {
          currentCourse = course;
          selectedCourseId = course.id;
          const restored = savedTask ? getTask(savedTask.value as string) : null;
          currentTask = restored?.courseId === course.id ? restored : null;
        }
      }

      if (!currentCourse) {
        currentCourse = COURSES[0];
        selectedCourseId = currentCourse.id;
        currentTask = firstTask(currentCourse);
      }

      if (!currentTask && currentCourse) {
        currentTask = firstTask(currentCourse);
      }
    } catch (e) {
      error = e instanceof Error ? e.message : 'Failed to initialize';
    } finally {
      loading = false;
      if (window.crossOriginIsolated) {
        initializeVM()
          .then(() => {
            vmStatus = 'ready';
          })
          .catch((e) => {
            vmStatus = 'error';
            console.error('[App] VM initialization failed:', e);
          });
      } else {
        // The isolation worker reloads the page once. Do not start CheerpX
        // without SharedArrayBuffer; it would only fail and log an error.
        vmStatus = 'waiting';
      }
    }
  }

  async function selectCourse(course: Course) {
    currentCourse = course;
    selectedCourseId = course.id;
    currentTask = firstTask(course);
    await db.settings.put({ key: 'currentCourse', value: course.id });
    await db.settings.put({ key: 'currentTask', value: currentTask?.id || '' });
  }

  async function selectTask(taskId: string) {
    const task = getTask(taskId);
    if (!task) return;

    // A task can be chosen from another week's expanded sidebar entry, so the
    // selected course has to follow the task rather than drift out of sync.
    const course = getCourse(task.courseId);
    if (course) {
      currentCourse = course;
      selectedCourseId = course.id;
      await db.settings.put({ key: 'currentCourse', value: course.id });
    }

    currentTask = task;
    await db.settings.put({ key: 'currentTask', value: taskId });
  }

  function handleTaskComplete(_taskId: string) {
    // Keep the student on the task they just finished so they can read the
    // result and keep the terminal output on screen. The sidebar refreshes.
    progressVersion += 1;
  }

  async function handleCommand(
    taskId: string,
    command: string,
    output: string,
    exitCode: number,
    cwd: string
  ) {
    await recordTerminalHistory({
      taskId,
      timestamp: Date.now(),
      command,
      output,
      exitCode,
      cwd
    });
  }

  async function handleExport() {
    const data = await exportAllData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `linuxadmin-progress-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleImport(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files?.[0]) return;
    try {
      const text = await input.files[0].text();
      await importAllData(text);
      location.reload();
    } catch (e) {
      error = e instanceof Error ? e.message : 'Could not import that file';
    } finally {
      input.value = '';
    }
  }

  onMount(() => {
    // Keep the terminal usable on laptop-sized screens: side panels are
    // optional and can still be reopened from the header. Below 1400px the
    // reference panel opens as a drawer rather than a permanent third column.
    if (window.innerWidth < 1400) showReferences = false;
    if (window.innerWidth < 1024) showProgress = false;
    void init();
  });
</script>

<div class="app h-screen flex flex-col">
  {#if loading}
    <div class="flex-1 flex items-center justify-center">
      <div class="text-center">
        <div class="animate-spin w-12 h-12 border-4 border-border border-t-accent rounded-full mx-auto mb-4"></div>
        <p>{t('app.loading')}</p>
        <p class="text-sm text-muted mt-2">{vmStatus === 'initializing' ? t('app.downloading') : vmStatus}</p>
      </div>
    </div>
  {:else if error}
    <div class="flex-1 flex items-center justify-center p-8">
      <div class="card p-8 text-center max-w-md">
        <h2 class="text-xl mb-4">{t('app.error.title')}</h2>
        <p class="text-muted mb-4">{error}</p>
        <button class="btn btn-primary" on:click={init}>{t('app.error.retry')}</button>
      </div>
    </div>
  {:else}
    <header class="border-b border-border bg-surface px-4 py-3 sticky top-0 z-10">
      <div class="container flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <a href={import.meta.env.BASE_URL} class="text-xl font-mono font-bold text-accent">>_ LinuxAdmin</a>
          <span class="hidden sm:inline px-2 py-1 text-xs bg-accent-soft text-accent rounded">DTE 25CS41I</span>
        </div>

        <div class="flex-1 max-w-lg mx-4">
          <select
            bind:value={selectedCourseId}
            on:change={() => { const c = getCourse(selectedCourseId); if (c) void selectCourse(c); }}
            class="input w-full text-sm"
            aria-label="Select course week"
          >
            {#each COURSES as course}
              <option value={course.id}>Week {course.week}: {course.title}</option>
            {/each}
          </select>
        </div>

        <div class="flex items-center gap-2">
          <button class="btn btn-ghost btn-sm" on:click={handleExport} title={t('nav.export')} aria-label={t('nav.export')}>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
          </button>
          <input type="file" accept=".json" on:change={handleImport} class="sr-only" id="import-file" bind:this={importInput} />
          <button class="btn btn-ghost btn-sm" on:click={() => importInput?.click()} title={t('nav.import')} aria-label={t('nav.import')}>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
          </button>
          <div class="w-px h-6 bg-border mx-2"></div>
          <button class="btn btn-ghost btn-sm" on:click={() => showProgress = !showProgress} title={t('nav.progress')} aria-label={t('nav.progress')} class:active={showProgress}>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
          </button>
          <button class="btn btn-ghost btn-sm" on:click={() => showReferences = !showReferences} title={t('nav.references')} aria-label={t('nav.references')} class:active={showReferences}>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
          </button>
        </div>
      </div>
    </header>

    <main class="flex-1 flex overflow-hidden">
      {#if showProgress}
        <ProgressSidebar
          courses={COURSES}
          currentCourse={currentCourse}
          currentTask={currentTask}
          {progressVersion}
          onCourseSelect={selectCourse}
          onTaskSelect={selectTask}
        />
      {/if}

      <div class="flex-1 flex flex-col overflow-hidden">
        <div class="workspace-row flex-1 flex overflow-hidden">
          <Terminal
            task={currentTask}
            onCommand={(cmd, out, code, cwd) =>
              currentTask && handleCommand(currentTask.id, cmd, out, code, cwd)}
          />

          <div class="task-panel-column flex flex-col border-l border-border bg-surface overflow-hidden">
            <TaskPanel task={currentTask} onComplete={handleTaskComplete} />
          </div>
        </div>

        <div class="border-t border-border bg-surface-2">
          <div class="flex overflow-x-auto px-4 py-2 gap-2" role="tablist" aria-label="Tasks in this week">
            {#each currentCourse?.tasks || [] as taskId, index}
              <button
                role="tab"
                aria-selected={currentTask?.id === taskId}
                title={getTask(taskId)?.title || taskId}
                class="px-3 py-1 text-sm rounded border border-border bg-surface whitespace-nowrap hover:bg-surface-2 transition"
                class:bg-accent-soft={currentTask?.id === taskId}
                class:border-accent={currentTask?.id === taskId}
                on:click={() => selectTask(taskId)}
              >
                Lab {index + 1}
              </button>
            {/each}
          </div>
        </div>
      </div>

      {#if showReferences && currentTask}
        <button
          class="reference-backdrop"
          aria-label="Close references"
          on:click={() => (showReferences = false)}
        ></button>
        <ReferencePanel
          references={currentTask.references}
          onClose={() => (showReferences = false)}
        />
      {/if}
    </main>
  {/if}
</div>

<style>
  .app { height: 100vh; }
  .h-screen { height: 100vh; }
  .flex { display: flex; }
  .flex-1 { flex: 1; }
  .flex-col { flex-direction: column; }
  .items-center { align-items: center; }
  .justify-center { justify-content: center; }
  .gap-2 { gap: 8px; }
  .gap-3 { gap: 12px; }
  .gap-4 { gap: 16px; }
  .px-4 { padding-left: 16px; padding-right: 16px; }
  .py-2 { padding-top: 8px; padding-bottom: 8px; }
  .py-3 { padding-top: 12px; padding-bottom: 12px; }
  .mx-2 { margin-left: 8px; margin-right: 8px; }
  .mx-4 { margin-left: 16px; margin-right: 16px; }
  .mb-4 { margin-bottom: 16px; }
  .mt-2 { margin-top: 8px; }
  .task-panel-column { width: 384px; }
  .reference-backdrop { display: none; }
  @media (max-width: 1400px) {
    .reference-backdrop {
      display: block;
      position: fixed;
      inset: 0;
      z-index: 35;
      border: 0;
      padding: 0;
      background: rgba(0, 0, 0, 0.45);
      cursor: pointer;
    }
  }
  .w-12 { width: 48px; }
  .h-12 { height: 48px; }
  .w-5 { width: 20px; }
  .h-5 { height: 20px; }
  .w-px { width: 1px; }
  .h-6 { height: 24px; }
  .p-8 { padding: 32px; }
  .text-center { text-align: center; }
  .text-sm { font-size: 0.875rem; }
  .text-xs { font-size: 0.75rem; }
  .text-xl { font-size: 1.25rem; }
  .font-mono { font-family: var(--mono); }
  .font-bold { font-weight: 700; }
  .text-accent { color: var(--accent); }
  .text-muted { color: var(--muted); }
  .bg-surface { background: var(--surface); }
  .bg-surface-2 { background: var(--surface-2); }
  .bg-accent-soft { background: var(--accent-soft); }
  .bg-border { background: var(--border); }
  .border { border: 1px solid var(--border); }
  .border-t { border-top: 1px solid var(--border); }
  .border-b { border-bottom: 1px solid var(--border); }
  .border-l { border-left: 1px solid var(--border); }
  .border-4 { border-width: 4px; }
  .border-t-accent { border-top-color: var(--accent); }
  .rounded { border-radius: var(--radius); }
  .rounded-full { border-radius: 9999px; }
  .sticky { position: sticky; }
  .top-0 { top: 0; }
  .z-10 { z-index: 10; }
  .overflow-hidden { overflow: hidden; }
  .overflow-x-auto { overflow-x: auto; }
  .whitespace-nowrap { white-space: nowrap; }
  .transition { transition: all var(--transition); }
  .hover\:bg-surface-2:hover { background: var(--surface-2); }
  .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
  .hidden { display: none; }
  @media (min-width: 640px) { .sm\:inline { display: inline; } }
  .container { width: 100%; max-width: 1600px; margin: 0 auto; padding: 0 16px; }
  .btn-sm { padding: 6px 12px; font-size: 0.8rem; }
  .animate-spin { animation: spin 1s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media (max-width: 1100px) {
    .task-panel-column { width: 340px; }
  }
  @media (max-width: 900px) {
    header .container { flex-wrap: wrap; }
    header .container > div:nth-child(2) { order: 3; flex-basis: 100%; max-width: none; margin: 8px 0 0; }
  }
  @media (max-width: 760px) {
    .workspace-row { flex-direction: column; }
    .task-panel-column {
      width: 100%;
      height: 45%;
      min-height: 220px;
      border-left: none;
      border-top: 1px solid var(--border);
    }
  }
</style>
