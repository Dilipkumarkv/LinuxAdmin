#!/usr/bin/env node
/**
 * Task Compiler - Validates and compiles task JSON files
 * Run: npm run task:compile
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TASKS_DIR = path.join(__dirname, '../content/tasks');

const REQUIRED_FIELDS = [
  'id', 'courseId', 'title', 'difficulty', 'estimatedMinutes',
  'description', 'instructions', 'references', 'skills',
  'initialState', 'check', 'hints', 'aiContext'
];

const VALID_DIFFICULTIES = ['EASY', 'MEDIUM', 'HARD'];
const VALID_CHECK_TYPES = ['shell', 'file-exists', 'file-content', 'service-running', 'port-listening', 'custom'];

function validateTask(task, filepath) {
  const errors = [];
  const warnings = [];

  // Required fields
  for (const field of REQUIRED_FIELDS) {
    if (!(field in task)) {
      errors.push(`Missing required field: ${field}`);
    }
  }

  // ID format
  if (task.id && !/^task_\d+$/.test(task.id)) {
    warnings.push(`Task ID should match pattern "task_XXX": ${task.id}`);
  }

  // Difficulty
  if (task.difficulty && !VALID_DIFFICULTIES.includes(task.difficulty)) {
    errors.push(`Invalid difficulty: ${task.difficulty}. Must be one of: ${VALID_DIFFICULTIES.join(', ')}`);
  }

  // Check configuration
  if (task.check) {
    if (typeof task.check === 'string') {
      // Shell check shorthand - valid
    } else if (task.check.type) {
      if (!VALID_CHECK_TYPES.includes(task.check.type)) {
        errors.push(`Invalid check type: ${task.check.type}`);
      }
      // Type-specific validation
      switch (task.check.type) {
        case 'file-exists':
        case 'file-content':
          if (!task.check.path) errors.push(`${task.check.type} check requires "path"`);
          break;
        case 'service-running':
          if (!task.check.service) errors.push('service-running check requires "service"');
          break;
        case 'port-listening':
          if (!task.check.port) errors.push('port-listening check requires "port"');
          break;
        case 'shell':
          if (!task.check.script) errors.push('shell check requires "script"');
          break;
      }
    } else {
      errors.push('Check object must have "type" field');
    }
  }

  // References
  if (task.references && Array.isArray(task.references)) {
    for (const ref of task.references) {
      if (!ref.title || !ref.url) {
        warnings.push('Reference missing title or url');
      }
    }
  }

  // AI Context
  if (task.aiContext) {
    if (!Array.isArray(task.aiContext.allowedCommands)) {
      warnings.push('aiContext.allowedCommands should be an array');
    }
  }

  // Exam Question
  if (task.examQuestion) {
    if (!task.examQuestion.marks || ![2, 5, 10].includes(task.examQuestion.marks)) {
      warnings.push('examQuestion.marks should be 2, 5, or 10');
    }
    if (!task.examQuestion.question) {
      warnings.push('examQuestion missing question');
    }
    if (!task.examQuestion.modelAnswer) {
      warnings.push('examQuestion missing modelAnswer');
    }
  }

  return { errors, warnings };
}

function main() {
  console.log('🔍 Compiling tasks...\n');
  console.log('TASKS_DIR:', TASKS_DIR);

  const files = fs.readdirSync(TASKS_DIR).filter(f => f.endsWith('.json'));
  console.log('Found files:', files.length);
  let totalErrors = 0;
  let totalWarnings = 0;
  const taskIds = [];

  for (const file of files) {
    console.log('Processing:', file);
    const filepath = path.join(TASKS_DIR, file);
    let task;
    
    try {
      const content = fs.readFileSync(filepath, 'utf-8');
      task = JSON.parse(content);
      console.log('  Parsed:', task.id);
    } catch (e) {
      console.error(`❌ ${file}: Invalid JSON - ${e.message}`);
      totalErrors++;
      continue;
    }

    const { errors, warnings } = validateTask(task, filepath);
    
    if (errors.length > 0) {
      console.error(`❌ ${file}:`);
      for (const err of errors) console.error(`  - ${err}`);
      totalErrors += errors.length;
    } else {
      console.log(`✅ ${file} (${task.difficulty}, ~${task.estimatedMinutes}min)`);
    }

    for (const warn of warnings) {
      console.warn(`  ⚠️  ${warn}`);
      totalWarnings++;
    }

    if (task.id) taskIds.push(task.id);
  }

  // Check for duplicate IDs
  const duplicates = taskIds.filter((id, i) => taskIds.indexOf(id) !== i);
  if (duplicates.length > 0) {
    console.error('\n❌ Duplicate task IDs:', [...new Set(duplicates)].join(', '));
    totalErrors += duplicates.length;
  }

  console.log(`\n📊 Summary: ${files.length} tasks, ${totalErrors} errors, ${totalWarnings} warnings`);

  if (totalErrors > 0) {
    console.error('\n❌ Compilation failed');
    process.exit(1);
  } else {
    console.log('\n✅ All tasks valid!');
  }
}

main();
