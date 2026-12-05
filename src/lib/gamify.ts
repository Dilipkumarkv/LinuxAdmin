import { COURSES, type Task } from './courses';
import { getTask } from './content';
import { db } from './db';

export interface GamifyStats {
  xp: number;
  level: number;
  levelName: string;
  nextLevelXp: number | null;
  streak: number;
  completed: number;
  total: number;
  percent: number;
}

const LEVELS: Array<{ xp: number; name: string }> = [
  { xp: 0, name: 'Shell Cadet' },
  { xp: 100, name: 'Command Runner' },
  { xp: 250, name: 'Script Wrangler' },
  { xp: 450, name: 'Sysadmin Apprentice' },
  { xp: 700, name: 'Root Operator' },
  { xp: 1000, name: 'Kernel Explorer' },
  { xp: 1400, name: 'Infrastructure Pro' }
];

export function xpForTask(task: Task | null): number {
  switch (task?.difficulty) {
    case 'EASY':
      return 10;
    case 'MEDIUM':
      return 20;
    case 'HARD':
      return 30;
    default:
      return 10;
  }
}

function levelForXp(xp: number): { level: number; levelName: string; nextLevelXp: number | null } {
  let current = LEVELS[0];
  let index = 0;
  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].xp) {
      current = LEVELS[i];
      index = i;
    } else {
      break;
    }
  }
  return {
    level: index + 1,
    levelName: current.name,
    nextLevelXp: index + 1 < LEVELS.length ? LEVELS[index + 1].xp : null
  };
}

function dateKey(timestamp: number): string {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function computeStreak(days: Set<string>): number {
  if (days.size === 0) return 0;
  const cursor = new Date();
  // A streak is still alive if the last activity was yesterday.
  if (!days.has(dateKey(cursor.getTime()))) cursor.setDate(cursor.getDate() - 1);

  let streak = 0;
  while (days.has(dateKey(cursor.getTime()))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/**
 * Progress/gamification is derived from the same local progress records the
 * sidebar uses, so export/import and Reset Progress keep working unchanged.
 */
export async function loadGamifyStats(): Promise<GamifyStats> {
  const records = await db.progress.where('status').equals('completed').toArray();

  let xp = 0;
  const days = new Set<string>();
  for (const record of records) {
    xp += xpForTask(getTask(record.taskId));
    if (record.completedAt) days.add(dateKey(record.completedAt));
  }

  const total = COURSES.reduce((sum, course) => sum + course.tasks.length, 0);
  const completed = records.length;
  const level = levelForXp(xp);

  return {
    xp,
    level: level.level,
    levelName: level.levelName,
    nextLevelXp: level.nextLevelXp,
    streak: computeStreak(days),
    completed,
    total,
    percent: total > 0 ? Math.round((completed / total) * 100) : 0
  };
}
