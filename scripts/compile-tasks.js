#!/usr/bin/env node
/**
 * Validates the course map and task content before Vite builds the site.
 *
 * The important invariant is simple: every task ID listed in src/lib/courses.ts
 * must have a matching JSON file, every task file must be listed exactly once,
 * and every reference slug must resolve to a Markdown file. This runs from
 * `prebuild`, so a broken course map cannot be deployed.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const TASKS_DIR = path.join(ROOT, 'content/tasks');
const REFS_DIR = path.join(ROOT, 'content/references');
const COURSES_FILE = path.join(ROOT, 'src/lib/courses.ts');

const EXPECTED_WEEKS = 13;
const EXPECTED_TASKS_PER_WEEK = 4;
const VALID_DIFFICULTIES = new Set(['EASY', 'MEDIUM', 'HARD']);
const VALID_LAB_TYPES = new Set(['terminal', 'design']);
const VALID_CHECK_TYPES = new Set(['shell', 'file-exists', 'file-content']);

const errors = [];
const warnings = [];

function fail(message) {
  errors.push(message);
}

function warn(message) {
  warnings.push(message);
}

function readCourseMap() {
  const source = fs.readFileSync(COURSES_FILE, 'utf8');
  const blocks = [];
  const pattern = /\bid:\s*'([^']+)'[\s\S]*?\btasks:\s*\[([^\]]*)\]/g;

  for (const match of source.matchAll(pattern)) {
    const block = match[0];
    const taskIds = [...match[2].matchAll(/'(task_\d+)'/g)].map((m) => m[1]);
    const title = block.match(/title:\s*'([^']+)'/)?.[1] || '';
    const week = Number(block.match(/week:\s*(\d+)/)?.[1] || 0);
    blocks.push({ id: match[1], title, week, taskIds });
  }

  return blocks;
}

function validateTasks(courses) {
  const files = fs.readdirSync(TASKS_DIR).filter((file) => file.endsWith('.json'));
  const listed = new Map();

  for (const course of courses) {
    for (const taskId of course.taskIds) {
      if (listed.has(taskId)) {
        fail(`Task ${taskId} is listed in both ${listed.get(taskId)} and ${course.id}`);
      }
      listed.set(taskId, course.id);
    }
  }

  const fileIds = new Set(files.map((file) => file.replace(/\.json$/, '')));
  const expectedTotal = courses.length * EXPECTED_TASKS_PER_WEEK;
  const expectedIds = Array.from(
    { length: expectedTotal },
    (_, index) => `task_${String(index + 1).padStart(3, '0')}`
  );

  for (const taskId of expectedIds) {
    if (!fileIds.has(taskId)) {
      fail(`content/tasks/${taskId}.json is missing from the expected task sequence`);
    }
  }

  for (const [taskId, courseId] of listed) {
    if (!fileIds.has(taskId)) {
      fail(`courses.ts references ${taskId} (${courseId}) but content/tasks/${taskId}.json is missing`);
    }
  }

  for (const taskId of fileIds) {
    if (!listed.has(taskId)) {
      fail(`content/tasks/${taskId}.json exists but is not listed in courses.ts`);
    }
  }

  for (const file of files) {
    const filePath = path.join(TASKS_DIR, file);
    const expectedId = file.replace(/\.json$/, '');
    let task;

    try {
      task = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch (error) {
      fail(`${file}: invalid JSON (${error.message})`);
      continue;
    }

    const where = file;

    if (task.id !== expectedId) {
      fail(`${where}: id "${task.id}" does not match the file name`);
    }
    if (!listed.has(task.id)) {
      fail(`${where}: task is not referenced by courses.ts`);
    } else if (task.courseId !== listed.get(task.id)) {
      fail(`${where}: courseId "${task.courseId}" does not match the course that lists it`);
    }

    if ('aiContext' in task || 'ai' in task) {
      fail(`${where}: AI fields are no longer part of the content format`);
    }

    if (typeof task.title !== 'string' || task.title.trim() === '') {
      fail(`${where}: missing title`);
    }
    if (typeof task.description !== 'string' || task.description.trim() === '') {
      fail(`${where}: missing description`);
    }
    if (!VALID_DIFFICULTIES.has(task.difficulty)) {
      fail(`${where}: invalid difficulty "${task.difficulty}"`);
    }
    if (!Number.isInteger(task.estimatedMinutes) || task.estimatedMinutes <= 0) {
      fail(`${where}: estimatedMinutes must be a positive integer`);
    }
    if (!VALID_LAB_TYPES.has(task.labType)) {
      fail(`${where}: labType must be "terminal" or "design"`);
    }
    if (task.labType === 'design' && (typeof task.labNote !== 'string' || task.labNote.trim() === '')) {
      fail(`${where}: design labs need a labNote explaining what the browser cannot run`);
    }
    if (!Array.isArray(task.instructions) || task.instructions.length === 0) {
      fail(`${where}: instructions must be a non-empty array`);
    }
    if (!Array.isArray(task.hints) || task.hints.length === 0) {
      fail(`${where}: hints must be a non-empty array`);
    }
    if (!Array.isArray(task.skills) || task.skills.length === 0) {
      fail(`${where}: skills must be a non-empty array`);
    }

    if (!Array.isArray(task.references) || task.references.length === 0) {
      fail(`${where}: references must be a non-empty array`);
    } else {
      for (const reference of task.references) {
        if (typeof reference.title !== 'string' || typeof reference.url !== 'string') {
          fail(`${where}: malformed reference entry`);
          continue;
        }
        if (!reference.url.startsWith('/ref/')) {
          fail(`${where}: reference \"${reference.title}\" must use a /ref/<slug> URL`);
        }
        const slug = reference.url
          .replace(/^.*\/ref\//, '')
          .replace(/^\/?ref\//, '')
          .replace(/\.md$/, '')
          .replace(/[?#].*$/, '');
        if (!fs.existsSync(path.join(REFS_DIR, `${slug}.md`))) {
          fail(`${where}: reference "${reference.title}" points to missing content/references/${slug}.md`);
        }
      }
    }

    const check = task.check;
    if (!check || typeof check !== 'object' || !VALID_CHECK_TYPES.has(check.type)) {
      fail(`${where}: check must be one of ${[...VALID_CHECK_TYPES].join(', ')}`);
    } else if (check.type === 'shell') {
      if (typeof check.script !== 'string' || check.script.trim() === '') {
        fail(`${where}: shell check needs a script`);
      } else {
        if (!check.script.includes('echo PASS')) {
          fail(`${where}: shell check must print PASS on success`);
        }
        if (!check.script.includes('echo FAIL')) {
          fail(`${where}: shell check must print FAIL on failure`);
        }
      }
    } else if (typeof check.path !== 'string' || check.path.trim() === '') {
      fail(`${where}: ${check.type} check needs a path`);
    }

    if (typeof check.successMessage !== 'string' || check.successMessage.trim() === '') {
      fail(`${where}: check needs a successMessage`);
    }
    if (typeof check.failureMessage !== 'string' || check.failureMessage.trim() === '') {
      fail(`${where}: check needs a failureMessage`);
    }

    if (task.examQuestion) {
      const { marks, question, modelAnswer } = task.examQuestion;
      if (![2, 5, 10].includes(marks)) {
        fail(`${where}: examQuestion marks must be 2, 5, or 10`);
      }
      if (typeof question !== 'string' || question.trim() === '') {
        fail(`${where}: examQuestion is missing a question`);
      }
      if (typeof modelAnswer !== 'string' || modelAnswer.trim() === '') {
        fail(`${where}: examQuestion is missing a model answer`);
      }
    }

    if (task.initialState && typeof task.initialState !== 'object') {
      fail(`${where}: initialState must be an object`);
    } else if (task.initialState?.files) {
      for (const [filePath, content] of Object.entries(task.initialState.files)) {
        if (!filePath.startsWith('/')) {
          fail(`${where}: seeded file path "${filePath}" must be absolute`);
        }
        if (typeof content !== 'string') {
          fail(`${where}: seeded file "${filePath}" must contain a string`);
        }
      }
      if (
        task.initialState.commands !== undefined &&
        (!Array.isArray(task.initialState.commands) ||
          task.initialState.commands.some((command) => typeof command !== 'string'))
      ) {
        fail(`${where}: initialState.commands must be an array of strings`);
      }
    }
  }
}

function main() {
  if (!fs.existsSync(TASKS_DIR)) {
    console.error(`Missing task directory: ${TASKS_DIR}`);
    process.exit(1);
  }

  const courses = readCourseMap();

  if (courses.length !== EXPECTED_WEEKS) {
    fail(`courses.ts defines ${courses.length} courses; expected ${EXPECTED_WEEKS} syllabus weeks`);
  }

  const seenWeeks = new Set();
  for (const course of courses) {
    if (!course.title) {
      fail(`Course ${course.id} has no title`);
    }
    if (!Number.isInteger(course.week) || course.week < 1 || course.week > EXPECTED_WEEKS) {
      fail(`Course ${course.id} has invalid week ${course.week}`);
    } else if (seenWeeks.has(course.week)) {
      fail(`Week ${course.week} is defined more than once`);
    } else {
      seenWeeks.add(course.week);
    }
    if (course.taskIds.length !== EXPECTED_TASKS_PER_WEEK) {
      fail(`Course ${course.id} has ${course.taskIds.length} tasks; expected ${EXPECTED_TASKS_PER_WEEK}`);
    }
  }

  for (let week = 1; week <= EXPECTED_WEEKS; week++) {
    if (!seenWeeks.has(week)) {
      fail(`Week ${week} is not represented in courses.ts`);
    }
  }

  validateTasks(courses);

  for (const message of warnings) {
    console.warn(`warning: ${message}`);
  }

  if (errors.length > 0) {
    console.error(`\nTask validation failed with ${errors.length} error(s):`);
    for (const message of errors) console.error(`  - ${message}`);
    process.exit(1);
  }

  const taskCount = courses.reduce((total, course) => total + course.taskIds.length, 0);
  console.log(`Validated ${courses.length} weeks, ${taskCount} tasks, and their references.`);
}

main();
