<script lang="ts">
  import { COURSES, type Course } from '$lib/courses';
  import { db } from '$lib/db';
  import { getTask } from '$lib/content';

  export let courses: Course[] = COURSES;
  export let currentCourse: Course | null = null;
  export let currentTask: any = null;
  export let progressVersion = 0;
  export let onCourseSelect: (course: Course) => void = () => {};
  export let onTaskSelect: (taskId: string) => void = () => {};

  let courseProgress: Map<string, { completed: number; total: number }> = new Map();
  let taskStatus: Map<string, string> = new Map();
  let expandedCourse: string | null = null;
  let lastCourseId = '';

  async function loadProgress() {
    const records = await db.progress.toArray();
    const statusByTask = new Map(
      records.map((record) => [`${record.courseId}:${record.taskId}`, record.status])
    );

    const nextCourseProgress = new Map<string, { completed: number; total: number }>();
    const nextTaskStatus = new Map<string, string>();

    for (const course of courses) {
      let completed = 0;
      for (const taskId of course.tasks) {
        const status = statusByTask.get(`${course.id}:${taskId}`) || 'not-started';
        nextTaskStatus.set(taskId, status);
        if (status === 'completed') completed++;
      }
      nextCourseProgress.set(course.id, { completed, total: course.tasks.length });
    }

    courseProgress = nextCourseProgress;
    taskStatus = nextTaskStatus;
  }

  // Refresh when the selected task changes or a check completes.
  $: {
    currentTask;
    progressVersion;
    if (courses.length > 0) void loadProgress();
  }

  // Keep the current week expanded, but let the student collapse it manually.
  $: if (currentCourse && currentCourse.id !== lastCourseId) {
    lastCourseId = currentCourse.id;
    expandedCourse = currentCourse.id;
  }

  function getProgress(
    progressMap: Map<string, { completed: number; total: number }>,
    courseId: string
  ) {
    return progressMap.get(courseId) || { completed: 0, total: 0 };
  }

  function getOverallProgress(progressMap: Map<string, { completed: number; total: number }>) {
    let total = 0;
    let completed = 0;
    for (const [, p] of progressMap) {
      total += p.total;
      completed += p.completed;
    }
    return { total, completed, percent: total > 0 ? Math.round((completed / total) * 100) : 0 };
  }

  function coursePercent(
    progressMap: Map<string, { completed: number; total: number }>,
    courseId: string
  ): number {
    const progress = getProgress(progressMap, courseId);
    return progress.total > 0 ? progress.completed / progress.total : 0;
  }

  const RING_CIRCUMFERENCE = 2 * Math.PI * 11;

  function ringOffset(ratio: number): number {
    return RING_CIRCUMFERENCE * (1 - Math.max(0, Math.min(1, ratio)));
  }

  function statusClass(status: string | undefined): string {
    if (status === 'completed') return 'status-ok';
    if (status === 'failed') return 'status-err';
    if (status === 'in-progress') return 'status-warn';
    return 'status-idle';
  }

  function toggleCourse(courseId: string) {
    expandedCourse = expandedCourse === courseId ? null : courseId;
  }
</script>

<div class="progress-sidebar w-80 border-r border-border bg-surface flex flex-col h-full overflow-hidden">
  <div class="p-4 border-b border-border">
    <div class="flex items-center justify-between mb-3">
      <h2 class="font-semibold">Your Progress</h2>
      <span class="badge badge-easy">{getOverallProgress(courseProgress).percent}%</span>
    </div>
    <div class="h-2 bg-surface-2 rounded-full overflow-hidden">
      <div 
        class="h-full bg-accent transition-all duration-300" 
        style="width: {getOverallProgress(courseProgress).percent}%"
      ></div>
    </div>
    <p class="text-xs text-muted mt-1">
      {getOverallProgress(courseProgress).completed} of {getOverallProgress(courseProgress).total} tasks completed
    </p>
  </div>

  <div class="flex-1 overflow-y-auto">
    <nav class="p-2 space-y-1">
      {#each courses as course}
        <div class="course-item">
          <button 
            class="w-full flex items-center justify-between p-2 rounded transition hover:bg-surface-2"
            class:bg-accent-soft={currentCourse?.id === course.id}
            class:border-accent={currentCourse?.id === course.id}
            class:border={currentCourse?.id === course.id}
            on:click={() => { onCourseSelect(course); expandedCourse = course.id; }}
          >
            <div class="flex items-center gap-2 flex-1 min-w-0">
              <span class="text-xs font-medium text-muted">Week {course.week}</span>
              <span class="truncate font-medium">{course.title}</span>
            </div>
            <div class="flex items-center gap-2">
              <svg
                class="progress-ring"
                viewBox="0 0 26 26"
                aria-hidden="true"
                aria-label={`Week ${course.week} progress`}
              >
                <circle class="track" cx="13" cy="13" r="11"></circle>
                <circle
                  class="value"
                  cx="13"
                  cy="13"
                  r="11"
                  stroke-dasharray={RING_CIRCUMFERENCE}
                  stroke-dashoffset={ringOffset(coursePercent(courseProgress, course.id))}
                ></circle>
              </svg>
              <span class="text-xs text-muted tabular-nums">{getProgress(courseProgress, course.id).completed}/{course.tasks.length}</span>
              <svg class="w-4 h-4 text-muted transition-transform" class:rotate-180={expandedCourse === course.id}>
                <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 9l6 6 6-6"/>
              </svg>
            </div>
          </button>

          {#if expandedCourse === course.id}
            <div class="pl-8 mt-1 space-y-1 animate-fadeIn">
              {#each course.tasks as taskId, index}
                <button
                  class="w-full flex items-center justify-between px-2 py-1.5 rounded text-sm transition hover:bg-surface-2"
                  class:bg-accent-soft={currentTask?.id === taskId}
                  class:text-accent={currentTask?.id === taskId}
                  title={getTask(taskId)?.title || taskId}
                  on:click={() => onTaskSelect(taskId)}
                >
                  <span class="truncate flex-1">Lab {index + 1}</span>
                  <span class="text-xs ml-2 {statusClass(taskStatus.get(taskId))}">
                    {#if taskStatus.get(taskId) === 'completed'}✓
                    {:else if taskStatus.get(taskId) === 'failed'}✗
                    {:else if taskStatus.get(taskId) === 'in-progress'}⟳
                    {/if}
                  </span>
                </button>
              {/each}
            </div>
          {/if}
        </div>
      {/each}
    </nav>
  </div>

  <div class="p-4 border-t border-border">
    <p class="text-xs text-muted text-center">
      DTE Karnataka 25CS41I · Semester IV
    </p>
  </div>
</div>

<style>
  .progress-sidebar { height: 100%; max-height: 100%; }
  .w-80 { width: 320px; }
  .border-r { border-right: 1px solid var(--border); }
  .bg-surface { background: var(--surface); }
  .flex { display: flex; }
  .flex-col { flex-direction: column; }
  .h-full { height: 100%; }
  .overflow-hidden { overflow: hidden; }
  .overflow-y-auto { overflow-y: auto; }
  .p-2 { padding: 8px; }
  .p-4 { padding: 16px; }
  .pl-8 { padding-left: 32px; }
  .mt-1 { margin-top: 4px; }
  .mb-3 { margin-bottom: 12px; }
  .items-center { align-items: center; }
  .justify-between { justify-content: space-between; }
  .gap-2 { gap: 8px; }
  .w-full { width: 100%; }
  .h-2 { height: 8px; }
  .bg-surface-2 { background: var(--surface-2); }
  .rounded-full { border-radius: 9999px; }
  .bg-accent {
    background: linear-gradient(90deg, var(--accent), color-mix(in srgb, var(--accent) 55%, var(--fg)));
    box-shadow: 0 0 14px var(--accent-soft);
  }
  .course-item > button {
    border: 1px solid transparent;
  }
  .course-item > button.bg-accent-soft {
    border-color: var(--accent-soft);
    box-shadow: 0 0 0 1px var(--accent-soft), 0 10px 26px var(--accent-soft);
  }
  .pl-8 button {
    border-left: 2px solid transparent;
  }
  .pl-8 button:hover {
    transform: translateX(2px);
  }
  .pl-8 button.bg-accent-soft {
    border-left-color: var(--accent);
  }
  .bg-accent-soft { background: var(--accent-soft); }
  .border { border: 1px solid var(--border); }
  .border-t { border-top: 1px solid var(--border); }
  .border-b { border-bottom: 1px solid var(--border); }
  .text-xs { font-size: 0.75rem; }
  .text-sm { font-size: 0.875rem; }
  .font-medium { font-weight: 500; }
  .font-semibold { font-weight: 600; }
  .text-muted { color: var(--muted); }
  .text-accent { color: var(--accent); }
  .rounded { border-radius: var(--radius); }
  .hover\:bg-surface-2:hover { background: var(--surface-2); }
  .transition { transition: all var(--transition); }
  .transition-all { transition: all var(--transition); }
  .duration-300 { transition-duration: 300ms; }
  .truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .min-w-0 { min-width: 0; }
  .flex-1 { flex: 1; }
  .ml-2 { margin-left: 8px; }
  .w-4 { width: 16px; }
  .h-4 { height: 16px; }
  .rotate-180 { transform: rotate(180deg); }
  .tabular-nums { font-variant-numeric: tabular-nums; }
  .status-ok { color: var(--success); }
  .status-err { color: var(--danger); }
  .status-warn { color: var(--warning); }
  .status-idle { color: var(--muted); }
  .animate-fadeIn { animation: fadeIn 0.2s ease; }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
  .space-y-1 > * + * { margin-top: 4px; }
</style>
