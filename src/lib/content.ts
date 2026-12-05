import type { Task } from './courses';

const taskModules = import.meta.glob('/content/tasks/*.json', {
  eager: true,
  import: 'default'
}) as Record<string, Task>;

const referenceModules = import.meta.glob('/content/references/*.md', {
  eager: true,
  query: '?raw',
  import: 'default'
}) as Record<string, string>;

function fileNameFromPath(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1);
}

const tasksById = new Map<string, Task>();
for (const [path, task] of Object.entries(taskModules)) {
  tasksById.set(fileNameFromPath(path).replace(/\.json$/, ''), task);
  if (task.id) tasksById.set(task.id, task);
}

const referencesBySlug = new Map<string, string>();
for (const [path, markdown] of Object.entries(referenceModules)) {
  referencesBySlug.set(fileNameFromPath(path).replace(/\.md$/, ''), markdown);
}

/** Task content is bundled at build time, so it works at any base path. */
export function getTask(taskId: string): Task | null {
  return tasksById.get(taskId) ?? null;
}

/** Resolve a task reference such as "/ref/chmod" or "chmod" to its Markdown. */
export function getReference(url: string): string | null {
  const slug = url
    .replace(/^.*\/ref\//, '')
    .replace(/^\/?ref\//, '')
    .replace(/\.md$/, '')
    .replace(/[?#].*$/, '');
  return referencesBySlug.get(slug) ?? null;
}

export function getReferenceSlug(url: string): string {
  return url
    .replace(/^.*\/ref\//, '')
    .replace(/^\/?ref\//, '')
    .replace(/\.md$/, '')
    .replace(/[?#].*$/, '');
}

export function listTaskIds(): string[] {
  return [...new Set([...tasksById.keys()].filter((id) => /^task_\d+$/.test(id)))].sort();
}
