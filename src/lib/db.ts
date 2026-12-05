import Dexie, { type Table } from 'dexie';

export interface ProgressRecord {
  id?: number;
  courseId: string;
  taskId: string;
  status: 'not-started' | 'in-progress' | 'completed' | 'failed';
  startedAt: number;
  completedAt?: number;
  attempts: number;
  timeSpent: number;
  lastCommand?: string;
}

export interface TerminalHistoryRecord {
  id?: number;
  taskId: string;
  timestamp: number;
  command: string;
  output: string;
  exitCode: number;
  cwd: string;
}

export interface SettingsRecord {
  key: string;
  value: string | number | boolean | object;
}

export class AppDB extends Dexie {
  progress!: Table<ProgressRecord>;
  terminalHistory!: Table<TerminalHistoryRecord>;
  settings!: Table<SettingsRecord>;

  constructor() {
    super('LinuxAdminDB');
    // Version 1 shipped an unused AI rate-limit table. Version 2 dropped that
    // table, and version 3 adds the compound index used by progress lookups.
    this.version(3).stores({
      progress: '++id, courseId, taskId, [courseId+taskId], status, startedAt, completedAt',
      terminalHistory: '++id, taskId, timestamp',
      settings: 'key'
    });
  }
}

export const db = new AppDB();

export async function getSetting<T>(key: string, defaultValue: T): Promise<T> {
  const record = await db.settings.get(key);
  return record ? (record.value as T) : defaultValue;
}

export async function setSetting(
  key: string,
  value: string | number | boolean | object
): Promise<void> {
  await db.settings.put({ key, value });
}

export async function getProgress(
  courseId: string,
  taskId: string
): Promise<ProgressRecord | undefined> {
  return db.progress.where({ courseId, taskId }).first();
}

export async function updateProgress(
  data: Partial<ProgressRecord> & { courseId: string; taskId: string }
): Promise<void> {
  const existing = await getProgress(data.courseId, data.taskId);
  if (existing) {
    await db.progress.update(existing.id!, data);
  } else {
    await db.progress.add({
      status: 'not-started',
      startedAt: Date.now(),
      attempts: 0,
      timeSpent: 0,
      ...data
    });
  }
}

export async function recordTerminalHistory(
  record: Omit<TerminalHistoryRecord, 'id'>
): Promise<void> {
  await db.terminalHistory.add(record);
}

export async function getTerminalHistory(
  taskId: string,
  limit = 50
): Promise<TerminalHistoryRecord[]> {
  return db.terminalHistory.where('taskId').equals(taskId).reverse().limit(limit).toArray();
}

export async function exportAllData(): Promise<string> {
  const [progress, history, settings] = await Promise.all([
    db.progress.toArray(),
    db.terminalHistory.toArray(),
    db.settings.toArray()
  ]);
  return JSON.stringify({ version: 3, progress, history, settings, exportedAt: Date.now() }, null, 2);
}

export async function importAllData(json: string): Promise<void> {
  const data = JSON.parse(json);
  if (!data || typeof data !== 'object') throw new Error('Invalid progress file');
  await db.transaction('rw', db.progress, db.terminalHistory, db.settings, async () => {
    if (Array.isArray(data.progress)) await db.progress.bulkPut(data.progress);
    if (Array.isArray(data.history)) await db.terminalHistory.bulkPut(data.history);
    if (Array.isArray(data.settings)) await db.settings.bulkPut(data.settings);
  });
}

export async function clearAllData(): Promise<void> {
  await db.transaction('rw', db.progress, db.terminalHistory, db.settings, async () => {
    await Promise.all([db.progress.clear(), db.terminalHistory.clear(), db.settings.clear()]);
  });
}
