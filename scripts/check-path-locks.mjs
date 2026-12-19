#!/usr/bin/env node
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, '.ai', 'engine-config.json');

function normalizePath(p) {
  return p.trim().replace(/\\/g, '/').replace(/^\.\//, '');
}

function loadWriteZones() {
  if (!fs.existsSync(CONFIG_PATH)) {
    console.error(`FAIL: Missing ${path.relative(ROOT, CONFIG_PATH)}`);
    process.exit(1);
  }
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  const zones = Array.isArray(config.write_zones) ? config.write_zones : [];
  if (zones.length === 0) {
    console.error('FAIL: No write_zones configured in .ai/engine-config.json');
    process.exit(1);
  }
  return zones.map(normalizePath);
}

function getChangedFilesFromArgs(argv) {
  const filesIdx = argv.indexOf('--files');
  if (filesIdx !== -1) {
    const rest = argv.slice(filesIdx + 1).filter((a) => !a.startsWith('--'));
    return rest.map(normalizePath).filter(Boolean);
  }
  return null;
}

function getChangedFilesFromStdin() {
  if (process.stdin.isTTY) return null;
  const raw = fs.readFileSync(0, 'utf8').trim();
  if (!raw) return null;
  return raw
    .split(/\r?\n/)
    .map(normalizePath)
    .filter(Boolean);
}

function getChangedFilesFromGit() {
  const out = execSync('git diff --name-only origin/main...HEAD', {
    encoding: 'utf8',
    cwd: ROOT,
  });
  return out
    .split(/\r?\n/)
    .map(normalizePath)
    .filter(Boolean);
}

function main() {
  const zones = loadWriteZones();

  let files = getChangedFilesFromArgs(process.argv.slice(2));
  if (!files) {
    files = getChangedFilesFromStdin();
  }
  if (!files) {
    try {
      files = getChangedFilesFromGit();
    } catch (err) {
      console.error(`FAIL: Could not run git diff against origin/main (${err.message})`);
      process.exit(1);
    }
  }

  const forbidden = files.filter(
    (file) => !zones.some((zone) => file.startsWith(zone))
  );

  if (forbidden.length > 0) {
    console.error('FAIL: Forbidden file modifications outside allowed AI write zones:');
    for (const file of forbidden) {
      console.error(`  - ${file}`);
    }
    process.exit(1);
  }

  console.log('PASS: All changed files are within allowed AI write zones.');
  process.exit(0);
}

main();
