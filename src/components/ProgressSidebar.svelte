<script lang="ts">
  import { COURSES, getCourse, type Course } from '$lib/courses';
  import { db } from '$lib/db';
  import { onMount } from 'svelte';

  export let courses: Course[] = COURSES;
  export let currentCourse: Course | null = null;
  export let currentTask: any = null;
  export let onCourseSelect: (course: Course) => void = () => {};
  export let onTaskSelect: (taskId: string) => void = () => {};

  let courseProgress: Map<string, { completed: number; total: number }> = new Map();
  let expandedCourse: string | null = null;

  async function loadProgress() {
    for (const course of courses) {
      let completed = 0;
      for (const taskId of course.tasks) {
        const progress = await db.progress.where({ courseId: course.id, taskId }).first();
        if (progress?.status === 'completed') completed++;
      }
      courseProgress.set(course.id, { completed, total: course.tasks.length });
    }
  }

  function getProgress(courseId: string) {
    return courseProgress.get(courseId) || { completed: 0, total: 0 };
  }

  function getOverallProgress() {
    let total = 0;
    let completed = 0;
    for (const [, p] of courseProgress) {
      total += p.total;
      completed += p.completed;
    }
    return { total, completed, percent: total > 0 ? Math.round((completed / total) * 100) : 0 };
  }

  function toggleCourse(courseId: string) {
    expandedCourse = expandedCourse === courseId ? null : courseId;
  }

  onMount(() => {
    loadProgress();
  });
</script>

<div class="progress-sidebar w-80 border-r border-border bg-surface flex flex-col h-full overflow-hidden">
  <div class="p-4 border-b border-border">
    <div class="flex items-center justify-between mb-3">
      <h2 class="font-semibold">Your Progress</h2>
      <span class="badge badge-easy">{getOverallProgress().percent}%</span>
    </div>
    <div class="h-2 bg-surface-2 rounded-full overflow-hidden">
      <div 
        class="h-full bg-accent transition-all duration-300" 
        style="width: {getOverallProgress().percent}%"
      ></div>
    </div>
    <p class="text-xs text-muted mt-1">
      {getOverallProgress().completed} of {getOverallProgress().total} tasks completed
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
            onclick={() => { onCourseSelect(course); expandedCourse = course.id; }}
          >
            <div class="flex items-center gap-2 flex-1 min-w-0">
              <span class="text-xs font-medium text-muted">Week {course.week}</span>
              <span class="truncate font-medium">{course.title}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-xs text-muted">{getProgress(course.id).completed}/{course.tasks.length}</span>
              <svg class="w-4 h-4 text-muted transition-transform" class:rotate-180={expandedCourse === course.id}>
                <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 9l6 6 6-6"/>
              </svg>
            </div>
          </button>

          {#if expandedCourse === course.id}
            <div class="pl-8 mt-1 space-y-1 animate-fadeIn">
              {#each course.tasks as taskId}
                <button
                  class="w-full flex items-center justify-between px-2 py-1.5 rounded text-sm transition hover:bg-surface-2"
                  class:bg-accent-soft={currentTask?.id === taskId}
                  class:text-accent={currentTask?.id === taskId}
                  onclick={() => onTaskSelect(taskId)}
                >
                  <span class="truncate flex-1">{taskId}</span>
                  <span class="text-xs ml-2">
                    {#await db.progress.where({ courseId: course.id, taskId }).first()}
                      {#if status === 'completed'}✓{:else if status === 'failed'}✗{:else if status === 'in-progress'}⟳{/if}
                    {/await}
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
  .progress-sidebar { height: 100vh; max-height: 100vh; }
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
  .mb-1 { margin-bottom: 4px; }
  .mb-3 { margin-bottom: 12px; }
  .items-center { align-items: center; }
  .justify-between { justify-content: space-between; }
  .gap-2 { gap: 8px; }
  .w-full { width: 100%; }
  .h-2 { height: 8px; }
  .bg-surface-2 { background: var(--surface-2); }
  .rounded-full { border-radius: 9999px; }
  .bg-accent { background: var(--accent); }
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
  .animate-fadeIn { animation: fadeIn 0.2s ease; }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
  .space-y-1 > * + * { margin-top: 4px; }
</style>
