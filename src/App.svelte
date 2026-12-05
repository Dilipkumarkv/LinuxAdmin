<script lang="ts">
  import { onMount } from 'svelte';
  import Terminal from '$components/Terminal.svelte';
  import TaskPanel from '$components/TaskPanel.svelte';
  import ReferencePanel from '$components/ReferencePanel.svelte';
  import ProgressSidebar from '$components/ProgressSidebar.svelte';
  import SettingsModal from '$components/SettingsModal.svelte';
  import { COURSES, getCourse } from '$lib/courses';
  import { getTask } from '$lib/content';
  import { initializeVM } from '$lib/webvm';
  import { db, exportAllData, importAllData, recordTerminalHistory } from '$lib/db';
  import { t } from '$lib/i18n';
  import { applyUiSettings, loadUiSettings, uiSettings } from '$lib/ui';
  import { loadGamifyStats, type GamifyStats } from '$lib/gamify';
  import type { Course, Reference, Task } from '$lib/courses';

  let currentCourse: Course | null = null;
  let currentTask: Task | null = null;
  let selectedCourseId = '';
  let vmStatus = 'idle';
  let showReferences = true;
  let showProgress = true;
  let showSettings = false;
  let openReference: Reference | null = null;
  let loading = true;
  let error: string | null = null;
  let importInput: HTMLInputElement | null = null;
  let progressVersion = 0;
  let stats: GamifyStats = {
    xp: 0,
    level: 1,
    levelName: 'Shell Cadet',
    nextLevelXp: 100,
    streak: 0,
    completed: 0,
    total: 52,
    percent: 0
  };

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
      void refreshStats();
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

  async function refreshStats() {
    stats = await loadGamifyStats();
  }

  async function selectCourse(course: Course) {
    openReference = null;
    currentCourse = course;
    selectedCourseId = course.id;
    currentTask = firstTask(course);
    await db.settings.put({ key: 'currentCourse', value: course.id });
    await db.settings.put({ key: 'currentTask', value: currentTask?.id || '' });
  }

  async function selectTask(taskId: string) {
    const task = getTask(taskId);
    if (!task) return;

    openReference = null;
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

  function handleOpenReference(ref: Reference) {
    openReference = ref;
    showReferences = true;
  }

  function handleTaskComplete(_taskId: string) {
    // Keep the student on the task they just finished so they can read the
    // result and keep the terminal output on screen. The sidebar refreshes.
    progressVersion += 1;
    void refreshStats();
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
    const unsubscribe = uiSettings.subscribe(applyUiSettings);
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        const button = document.querySelector<HTMLButtonElement>('.task-panel .btn-primary');
        if (button && !button.disabled) button.click();
      }
    };
    window.addEventListener('keydown', onKey);
    void loadUiSettings();
    // Keep the terminal usable on laptop-sized screens: side panels are
    // optional and can still be reopened from the header. Below 1400px the
    // reference panel opens as a drawer rather than a permanent third column.
    if (window.innerWidth < 1400) showReferences = false;
    if (window.innerWidth < 1024) showProgress = false;
    void init();
    return () => {
      unsubscribe();
      window.removeEventListener('keydown', onKey);
    };
  });
</script>

<div class="app h-screen flex flex-col">
  {#if loading}
    <div class="flex-1 flex items-center justify-center p-8">
      <div class="card p-8 text-center max-w-md w-full">
        <div class="logo text-2xl font-mono font-bold text-accent mb-4">&gt;_ LinuxAdmin</div>
        <div class="animate-spin w-12 h-12 border-4 border-border border-t-accent rounded-full mx-auto mb-4"></div>
        <p>{t('app.loading')}</p>
        <p class="text-sm text-muted mt-2">{vmStatus === 'initializing' ? t('app.downloading') : vmStatus}</p>
        <p class="text-xs text-muted mt-3">{t('app.tip')}</p>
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
    <header class="app-header px-4 py-2.5 sticky top-0 z-10">
      <div class="container flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <a href={import.meta.env.BASE_URL} class="logo text-xl font-mono font-bold text-accent">&gt;_ LinuxAdmin</a>
          <span class="badge badge-neutral hidden sm:inline">DTE 25CS41I</span>
          <span class="chip chip-accent stat-chip" title={stats.levelName}>
            {t('stats.level', { level: String(stats.level) })} · {t('stats.xp', { xp: String(stats.xp) })}
          </span>
          {#if stats.streak > 0}
            <span class="chip stat-chip streak" title={t('stats.streak', { streak: String(stats.streak) })}>🔥 {stats.streak}</span>
          {/if}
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
          <button class="btn btn-ghost btn-sm" on:click={() => showSettings = true} title={t('nav.settings')} aria-label={t('nav.settings')}>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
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

          {#key currentTask?.id}
            <div class="task-panel-column animate-fadeIn flex flex-col border-l border-border bg-surface overflow-hidden">
              <TaskPanel task={currentTask} onComplete={handleTaskComplete} onOpenReference={handleOpenReference} />
            </div>
          {/key}
        </div>

        <footer class="lab-bar shrink-0 px-3 pt-2 pb-2">
          <div class="lab-tabs" role="tablist" aria-label="Tasks in this week">
            {#each currentCourse?.tasks || [] as taskId, index}
              <button
                role="tab"
                aria-selected={currentTask?.id === taskId}
                title={getTask(taskId)?.title || taskId}
                class="lab-tab"
                class:active-tab={currentTask?.id === taskId}
                on:click={() => selectTask(taskId)}
              >
                <span class="lab-tab-icon" aria-hidden="true">▸</span>
                <span class="tracking-wide">Lab {index + 1}</span>
              </button>
            {/each}
          </div>
        </footer>
      </div>

      {#if showReferences && currentTask}
        <button
          class="reference-backdrop"
          aria-label="Close references"
          on:click={() => (showReferences = false)}
        ></button>
        <ReferencePanel
          references={currentTask.references}
          openRef={openReference}
          onClose={() => {
            showReferences = false;
            openReference = null;
          }}
        />
      {/if}
    </main>
  {/if}

  {#if showSettings}
    <SettingsModal onClose={() => (showSettings = false)} />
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
  .py-2\.5 { padding-top: 10px; padding-bottom: 10px; }
  .pt-2 { padding-top: 8px; }
  .pb-2 { padding-bottom: 8px; }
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
  .text-xl { font-size: 1.25rem; }
  .font-mono { font-family: var(--mono); }
  .font-bold { font-weight: 700; }
  .text-accent { color: var(--accent); }
  .text-muted { color: var(--muted); }
  .bg-surface { background: var(--surface); }
  .bg-border { background: var(--border); }
  .border-l { border-left: 1px solid var(--border); }
  .border-4 { border-width: 4px; }
  .border-t-accent { border-top-color: var(--accent); }
  .rounded-full { border-radius: 9999px; }
  .sticky { position: sticky; }
  .top-0 { top: 0; }
  .z-10 { z-index: 10; }
  .overflow-hidden { overflow: hidden; }
  .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
  .hidden { display: none; }
  @media (min-width: 640px) { .sm\:inline { display: inline; } }
  .container { width: 100%; max-width: 1600px; margin: 0 auto; padding: 0 16px; }
  .btn-sm { padding: 6px 12px; font-size: 0.8rem; }
  .animate-spin { animation: spin 1s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .app-header {
    background: rgba(7, 11, 20, 0.95);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }
  .logo,
  .logo:hover {
    text-decoration: none;
  }
  .logo {
    color: var(--accent);
    filter: drop-shadow(0 0 8px var(--accent-soft));
    letter-spacing: -0.02em;
    transition: filter var(--transition);
  }
  .logo:hover {
    filter: drop-shadow(0 0 12px var(--accent));
  }
  .logo::after {
    content: '';
    display: inline-block;
    width: 8px;
    height: 1.1em;
    margin-left: 2px;
    vertical-align: middle;
    background: currentColor;
    animation: blink 1s step-end infinite;
  }
  .stat-chip { font-variant-numeric: tabular-nums; }
  .streak { animation: streakPulse 1.4s ease-in-out infinite; }
  /* Bottom bar mirrors the CMD app's shell switcher: an inset black rail
     with full-width tabs that light up with an accent glow when active. */
  .lab-bar {
    background: rgba(7, 11, 20, 0.95);
    backdrop-filter: blur(12px);
    border-top: 1px solid rgba(255, 255, 255, 0.08);
  }
  .lab-tabs {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px;
    border-radius: 12px;
    background: rgba(0, 0, 0, 0.5);
    border: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: inset 0 1px 4px rgba(0, 0, 0, 0.5);
  }
  .lab-tab {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 38px;
    padding: 8px 12px;
    border-radius: 8px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--muted);
    font-family: var(--mono);
    font-size: 0.8rem;
    font-weight: 500;
    white-space: nowrap;
    cursor: pointer;
    transition: all 150ms ease;
  }
  .lab-tab:hover {
    color: var(--fg);
    background: rgba(255, 255, 255, 0.05);
  }
  .lab-tab:active { transform: scale(0.98); }
  .lab-tab.active-tab {
    background: var(--accent-soft);
    border-color: var(--accent);
    color: var(--accent);
    font-weight: 700;
    box-shadow: 0 0 14px var(--accent-soft);
  }
  .lab-tab-icon { font-size: 0.7rem; opacity: 0.8; }
  .tracking-wide { letter-spacing: 0.05em; }
  .shrink-0 { flex-shrink: 0; }
  @media (max-width: 560px) {
    .lab-tab { font-size: 0.72rem; gap: 4px; padding: 8px 6px; }
  }
  @keyframes blink {
    0%, 49% { opacity: 1; }
    50%, 100% { opacity: 0; }
  }
  @keyframes streakPulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.08); }
  }
  @media (max-width: 1100px) {
    .stat-chip { display: none; }
  }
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
