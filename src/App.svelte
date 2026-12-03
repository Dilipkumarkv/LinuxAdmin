<script lang="ts">
  import { onMount } from 'svelte';
  import Terminal from '$components/Terminal.svelte';
  import TaskPanel from '$components/TaskPanel.svelte';
  import ReferencePanel from '$components/ReferencePanel.svelte';
  import ProgressSidebar from '$components/ProgressSidebar.svelte';
  import AIAssistant from '$components/AIAssistant.svelte';
  import LanguageSwitcher from '$components/LanguageSwitcher.svelte';
  import { COURSES, getCourse, getTasksForCourse } from '$lib/courses';
  import { initializeVM, getVMStatus } from '$lib/webvm';
  import { db, exportAllData, importAllData } from '$lib/db';
  import { t, getLocale } from '$lib/i18n';
  import type { Course, Task } from '$lib/courses';

  let currentCourse: Course | null = null;
  let currentTask: Task | null = null;
  let selectedCourseId = '';
  let vmStatus = 'idle';
  let showReferences = true;
  let showAI = false;
  let showProgress = true;
  let loading = true;
  let error: string | null = null;
  let importInput: HTMLInputElement | null = null;

  async function init() {
    try {
      loading = true;
      
      const savedCourse = await db.settings.get('currentCourse');
      const savedTask = await db.settings.get('currentTask');
      
      if (savedCourse) {
        currentCourse = getCourse(savedCourse.value as string) || null;
        if (currentCourse) {
          selectedCourseId = currentCourse.id;
          if (savedTask) {
            currentTask = await loadTask(currentCourse.id, savedTask.value as string);
          }
        }
      }
      
      if (!currentCourse) {
        currentCourse = COURSES[0];
        selectedCourseId = currentCourse.id;
        currentTask = await loadTask(currentCourse.id, currentCourse.tasks[0]);
      }
    } catch (e) {
      error = e instanceof Error ? e.message : 'Failed to initialize';
    } finally {
      loading = false;
      // Boot the VM in the background so the course content renders
      // immediately; the terminal shows its own progress.
      initializeVM()
        .then(() => {
          vmStatus = 'ready';
        })
        .catch((e) => {
          vmStatus = 'error';
          console.error('[App] VM initialization failed:', e);
        });
    }
  }

  async function loadTask(courseId: string, taskId: string): Promise<Task | null> {
    try {
      const base = import.meta.env.BASE_URL;
      const response = await fetch(`${base}content/tasks/${taskId}.json`);
      if (!response.ok) return null;
      const task = await response.json();
      return task;
    } catch {
      return null;
    }
  }

  async function selectCourse(course: Course) {
    currentCourse = course;
    selectedCourseId = course.id;
    currentTask = await loadTask(course.id, course.tasks[0]);
    await db.settings.put({ key: 'currentCourse', value: course.id });
    await db.settings.put({ key: 'currentTask', value: currentTask?.id || '' });
  }

  async function selectTask(taskId: string) {
    if (!currentCourse) return;
    currentTask = await loadTask(currentCourse.id, taskId);
    await db.settings.put({ key: 'currentTask', value: taskId });
  }

  function handleTaskComplete(taskId: string) {
    if (currentCourse && currentTask) {
      const taskIndex = currentCourse.tasks.indexOf(taskId);
      if (taskIndex >= 0 && taskIndex + 1 < currentCourse.tasks.length) {
        selectTask(currentCourse.tasks[taskIndex + 1]);
      }
    }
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
    const text = await input.files[0].text();
    await importAllData(text);
    location.reload();
  }

  onMount(() => {
    // Keep the terminal usable on laptop-sized screens: the side panels are
    // optional and can still be reopened from the header.
    if (window.innerWidth < 1280) showReferences = false;
    if (window.innerWidth < 1024) showProgress = false;
    init();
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
        <button class="btn btn-primary" onclick={init}>{t('app.error.retry')}</button>
      </div>
    </div>
  {:else}
    <header class="border-b border-border bg-surface px-4 py-3 sticky top-0 z-10">
      <div class="container flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <a href={import.meta.env.BASE_URL} class="text-xl font-mono font-bold text-accent">>_ LinuxAdmin</a>
          <span class="hidden sm:inline px-2 py-1 text-xs bg-accent-soft text-accent rounded">DTE 25CS41I</span>
        </div>
        
        <div class="flex-1 max-w-md mx-4">
          <select 
            bind:value={selectedCourseId}
            onchange={() => { const c = getCourse(selectedCourseId); if (c) selectCourse(c); }}
            class="input w-full text-sm"
          >
            {#each COURSES as course}
              <option value={course.id}>Week {course.week}: {course.title}</option>
            {/each}
          </select>
        </div>

        <div class="flex items-center gap-2">
          <LanguageSwitcher />
          <div class="w-px h-6 bg-border mx-2"></div>
          <button class="btn btn-ghost btn-sm" onclick={handleExport} title={t('nav.export')}>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
          </button>
          <input type="file" accept=".json" onchange={handleImport} class="sr-only" id="import-file" bind:this={importInput} />
          <button class="btn btn-ghost btn-sm" onclick={() => importInput?.click()} title={t('nav.import')}>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
          </button>
          <div class="w-px h-6 bg-border mx-2"></div>
          <button class="btn btn-ghost btn-sm" onclick={() => showProgress = !showProgress} title={t('nav.progress')} class:active={showProgress}>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
          </button>
          <button class="btn btn-ghost btn-sm" onclick={() => showReferences = !showReferences} title={t('nav.references')} class:active={showReferences}>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
          </button>
          <button class="btn btn-ghost btn-sm" onclick={() => showAI = !showAI} title={t('nav.ai')} class:active={showAI}>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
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
          onCourseSelect={selectCourse}
          onTaskSelect={selectTask}
        />
      {/if}

      <div class="flex-1 flex flex-col overflow-hidden">
        <div class="flex-1 flex overflow-hidden">
          <Terminal 
            task={currentTask}
            onCommand={(cmd, out, code) => currentTask && handleCommand(currentTask.id, cmd, out, code)}
          />

          <div class="w-96 flex flex-col border-l border-border bg-surface overflow-hidden">
            <TaskPanel 
              task={currentTask}
              onComplete={handleTaskComplete}
            />
          </div>
        </div>

        <div class="border-t border-border bg-surface-2">
          <div class="flex overflow-x-auto px-4 py-2 gap-2" role="tablist">
            {#each currentCourse?.tasks || [] as taskId}
              <button 
                role="tab"
                class="px-3 py-1 text-sm rounded border border-border bg-surface whitespace-nowrap hover:bg-surface-2 transition"
                class:active={currentTask?.id === taskId}
                class:bg-accent-soft={currentTask?.id === taskId}
                class:border-accent={currentTask?.id === taskId}
                onclick={() => selectTask(taskId)}
              >
                {taskId}
              </button>
            {/each}
          </div>
        </div>
      </div>

      {#if showReferences && currentTask}
        <ReferencePanel references={currentTask.references} />
      {/if}

      {#if showAI && currentTask}
        <AIAssistant task={currentTask} />
      {/if}
    </main>
  {/if}
</div>

<script lang="ts" context="module">
  import { recordTerminalHistory } from '$lib/db';
  
  export async function handleCommand(taskId: string, command: string, output: string, exitCode: number) {
    await recordTerminalHistory({ taskId, timestamp: Date.now(), command, output, exitCode, cwd: '/root' });
  }
</script>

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
  .my-4 { margin-top: 16px; margin-bottom: 16px; }
  .mb-4 { margin-bottom: 16px; }
  .mt-2 { margin-top: 8px; }
  .mb-2 { margin-bottom: 8px; }
  .ml-2 { margin-left: 8px; }
  .w-96 { width: 384px; }
  .w-12 { width: 48px; }
  .h-12 { height: 48px; }
  .w-5 { width: 20px; }
  .h-5 { height: 20px; }
  .w-px { width: 1px; }
  .h-6 { height: 24px; }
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
  .border-r { border-right: 1px solid var(--border); }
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
  .sm\:inline { display: inline; }
  @media (min-width: 640px) { .sm\:inline { display: inline; } }
  .container { width: 100%; max-width: 1400px; margin: 0 auto; padding: 0 16px; }
  .btn-sm { padding: 6px 12px; font-size: 0.8rem; }
  .animate-spin { animation: spin 1s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
</style>
