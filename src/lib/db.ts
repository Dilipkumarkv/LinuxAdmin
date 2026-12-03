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

export interface AIUsageRecord {
  id?: number;
  date: string;
  timestamp: number;
  tokensUsed: number;
  model: string;
  taskId: string;
}

export class AppDB extends Dexie {
  progress!: Table<ProgressRecord>;
  terminalHistory!: Table<TerminalHistoryRecord>;
  settings!: Table<SettingsRecord>;
  aiUsage!: Table<AIUsageRecord>;

  constructor() {
    super('LinuxAdminDB');
    this.version(1).stores({
      progress: '++id, courseId, taskId, status, startedAt, completedAt',
      terminalHistory: '++id, taskId, timestamp',
      settings: 'key',
      aiUsage: '++id, date, timestamp, taskId'
    });
  }
}

export const db = new AppDB();

export async function getSetting<T>(key: string, defaultValue: T): Promise<T> {
  const record = await db.settings.get(key);
  return record ? (record.value as T) : defaultValue;
}

export async function setSetting(key: string, value: string | number | boolean | object): Promise<void> {
  await db.settings.put({ key, value });
}

export async function getProgress(courseId: string, taskId: string): Promise<ProgressRecord | undefined> {
  return db.progress.where({ courseId, taskId }).first();
}

export async function updateProgress(data: Partial<ProgressRecord> & { courseId: string; taskId: string }): Promise<void> {
  const existing = await getProgress(data.courseId, data.taskId);
  if (existing) {
    await db.progress.update(existing.id!, data);
  } else {
    await db.progress.add({
      courseId: data.courseId,
      taskId: data.taskId,
      status: 'not-started',
      startedAt: Date.now(),
      attempts: 0,
      timeSpent: 0,
      ...data
    });
  }
}

export async function recordTerminalHistory(record: Omit<TerminalHistoryRecord, 'id'>): Promise<void> {
  await db.terminalHistory.add(record);
}

export async function getTerminalHistory(taskId: string, limit = 50): Promise<TerminalHistoryRecord[]> {
  return db.terminalHistory
    .where('taskId')
    .equals(taskId)
    .reverse()
    .limit(limit)
    .toArray();
}

export async function recordAIUsage(data: Omit<AIUsageRecord, 'id'>): Promise<void> {
  await db.aiUsage.add(data);
}

export async function getAIUsageToday(): Promise<number> {
  const today = new Date().toISOString().split('T')[0];
  const records = await db.aiUsage.where('date').equals(today).toArray();
  return records.reduce((sum, r) => sum + r.tokensUsed, 0);
}

export async function exportAllData(): Promise<string> {
  const [progress, history, settings, aiUsage] = await Promise.all([
    db.progress.toArray(),
    db.terminalHistory.toArray(),
    db.settings.toArray(),
    db.aiUsage.toArray()
  ]);
  return JSON.stringify({ progress, history, settings, aiUsage, exportedAt: Date.now() }, null, 2);
}

export async function importAllData(json: string): Promise<void> {
  const data = JSON.parse(json);
  await db.transaction('rw', db.progress, db.terminalHistory, db.settings, db.aiUsage, async () => {
    if (data.progress) await db.progress.bulkPut(data.progress);
    if (data.history) await db.terminalHistory.bulkPut(data.history);
    if (data.settings) await db.settings.bulkPut(data.settings);
    if (data.aiUsage) await db.aiUsage.bulkPut(data.aiUsage);
  });
}

export async function clearAllData(): Promise<void> {
  await db.transaction('rw', db.progress, db.terminalHistory, db.settings, db.aiUsage, async () => {
    await Promise.all([
      db.progress.clear(),
      db.terminalHistory.clear(),
      db.settings.clear(),
      db.aiUsage.clear()
    ]);
  });
}
