#!/usr/bin/env node
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const MEMORY_DIR = path.join(ROOT, '.ai', 'memory');
const ENGINE_STATE_PATH = path.join(MEMORY_DIR, 'engine-state.json');
const HANDOFF_LOG_PATH = path.join(MEMORY_DIR, 'handoff-log.md');
const STYLE_INSTINCTS_PATH = path.join(MEMORY_DIR, 'style-instincts.md');
const SUMMARY_OUTPUT_PATH = path.join(MEMORY_DIR, 'last-sync-summary.json');

function runGit(cmd) {
  return execSync(cmd, { encoding: 'utf8', cwd: ROOT }).trim();
}

function commitExists(hash) {
  if (!hash) return false;
  try {
    runGit(`git cat-file -e ${hash}^{commit}`);
    return true;
  } catch {
    return false;
  }
}

function readTail(filePath, linesCount = 20) {
  if (!fs.existsSync(filePath)) return '';
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  return lines.slice(-linesCount).join('\n').trim();
}

function main() {
  const argv = process.argv.slice(2);
  const shouldUpdate = argv.includes('--update');
  const shouldWriteSummary = argv.includes('--write-summary');

  if (!fs.existsSync(ENGINE_STATE_PATH)) {
    console.error(`Missing ${path.relative(ROOT, ENGINE_STATE_PATH)}`);
    process.exit(1);
  }

  const engineState = JSON.parse(fs.readFileSync(ENGINE_STATE_PATH, 'utf8'));
  const previousCommit = engineState.last_synced_commit ?? null;
  const currentCommit = runGit('git rev-parse HEAD');

  let changedFiles = [];
  let recentCommits = [];

  if (previousCommit && commitExists(previousCommit)) {
    const diffOut = runGit(`git diff --name-status ${previousCommit}..HEAD`);
    changedFiles = diffOut ? diffOut.split(/\r?\n/).filter(Boolean) : [];
    const logOut = runGit(`git log --oneline ${previousCommit}..HEAD`);
    recentCommits = logOut ? logOut.split(/\r?\n/).filter(Boolean) : [];
  } else {
    const logOut = runGit('git log -n 5 --oneline');
    recentCommits = logOut ? logOut.split(/\r?\n/).filter(Boolean) : [];
  }

  const summary = {
    previous_commit: previousCommit,
    current_commit: currentCommit,
    changed_files: changedFiles,
    recent_commits: recentCommits,
    handoff_notes_excerpt: readTail(HANDOFF_LOG_PATH, 20),
    style_instincts_excerpt: readTail(STYLE_INSTINCTS_PATH, 20),
  };

  if (shouldWriteSummary) {
    fs.writeFileSync(SUMMARY_OUTPUT_PATH, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
  }

  if (shouldUpdate) {
    const updatedState = {
      ...engineState,
      last_synced_commit: currentCommit,
      last_run_at: new Date().toISOString(),
    };
    fs.writeFileSync(ENGINE_STATE_PATH, `${JSON.stringify(updatedState, null, 2)}\n`, 'utf8');
  }

  console.log(JSON.stringify(summary, null, 2));
}

main();
