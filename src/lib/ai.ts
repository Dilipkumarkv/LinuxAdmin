import { recordAIUsage, getAIUsageToday } from './db';

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIContext {
  taskDescription: string;
  allowedCommands: string[];
  terminalHistory: Array<{ command: string; output: string; exitCode: number }>;
  currentDirectory: string;
}

const WORKER_URL = import.meta.env.VITE_AI_WORKER_URL || '/api/ai';
const MAX_TOKENS_PER_DAY = 50000;
const MAX_HINTS_PER_TASK = 10;

const SYSTEM_PROMPT = `You are a Linux teaching assistant for diploma students in Karnataka.
Your role: Give ONE concrete hint — the next command or concept to try.
NEVER give the full solution, never write the answer file for them.
Speak in simple English. Use Kannada terms in parentheses where helpful.
Keep responses under 3 sentences.
Focus on guiding, not solving.`;

export async function canUseAI(taskId: string): Promise<{ allowed: boolean; reason?: string }> {
  const usedToday = await getAIUsageToday();
  if (usedToday >= MAX_TOKENS_PER_DAY) {
    return { allowed: false, reason: 'Daily AI limit reached. Try again tomorrow.' };
  }

  const history = await getAIHintsForTask(taskId);
  if (history.length >= MAX_HINTS_PER_TASK) {
    return { allowed: false, reason: 'Maximum hints for this task reached. Try solving with what you have.' };
  }

  return { allowed: true };
}

async function getAIHintsForTask(taskId: string): Promise<number> {
  const { db } = await import('./db');
  const records = await db.aiUsage.where('taskId').equals(taskId).toArray();
  return records.length;
}

export async function getHint(context: AIContext): Promise<string> {
  const { allowed, reason } = await canUseAI(context.taskDescription);
  if (!allowed) {
    throw new Error(reason);
  }

  const historyText = context.terminalHistory
    .slice(-10)
    .map(h => `$ ${h.command}\n${h.output || '(no output)'} [exit: ${h.exitCode}]`)
    .join('\n\n');

  const userPrompt = `Task: ${context.taskDescription}
Current directory: ${context.currentDirectory}
Allowed commands: ${context.allowedCommands.join(', ')}

Recent terminal history (newest last):
${historyText || '(no history yet)'}

Give ONE hint only. What should the student try next?`;

  const messages: AIMessage[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: userPrompt }
  ];

  try {
    const response = await fetch(WORKER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages,
        max_tokens: 300,
        temperature: 0.3,
        model: 'gpt-4o-mini'
      })
    });

    if (!response.ok) {
      throw new Error(`AI request failed: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || 'Try exploring the directory structure with ls.';

    await recordAIUsage({
      date: new Date().toISOString().split('T')[0],
      timestamp: Date.now(),
      tokensUsed: data.usage?.total_tokens || 100,
      model: 'gpt-4o-mini',
      taskId: context.taskDescription
    });

    return content.trim();
  } catch (error) {
    console.error('AI hint error:', error);
    return 'Try using ls to see what files are in the current directory, then cat any readable files.';
  }
}

export async function explainCommand(command: string): Promise<string> {
  const prompt = `Explain the Linux command "${command}" in simple terms for a beginner student.
Include: what it does, common options, and a practical example.
Keep it under 5 lines. Use simple English.`;

  try {
    const response = await fetch(WORKER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: 'You are a helpful Linux teacher.' },
          { role: 'user', content: prompt }
        ],
        max_tokens: 200,
        temperature: 0.2,
        model: 'gpt-4o-mini'
      })
    });

    const data = await response.json();
    return data.choices?.[0]?.message?.content || `The \`${command}\` command is a standard Linux utility.`;
  } catch {
    return `The \`${command}\` command is a standard Linux utility. Check the reference panel for details.`;
  }
}
