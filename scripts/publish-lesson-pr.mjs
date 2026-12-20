#!/usr/bin/env node
import { execFileSync, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function parseArgs(argv) {
  const args = { target: null, id: null, slug: null, dryRun: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--target' && argv[i + 1]) {
      args.target = argv[++i];
    } else if (arg.startsWith('--target=')) {
      args.target = arg.slice('--target='.length);
    } else if (arg === '--id' && argv[i + 1]) {
      args.id = argv[++i];
    } else if (arg.startsWith('--id=')) {
      args.id = arg.slice('--id='.length);
    } else if (arg === '--slug' && argv[i + 1]) {
      args.slug = argv[++i];
    } else if (arg.startsWith('--slug=')) {
      args.slug = arg.slice('--slug='.length);
    } else if (arg === '--dry-run') {
      args.dryRun = true;
    }
  }
  return args;
}

function runGit(args, options = {}) {
  return execFileSync('git', args, {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    ...options,
  }).trim();
}

function hasStagedChanges() {
  try {
    execFileSync('git', ['diff', '--cached', '--quiet'], { cwd: ROOT });
    return false;
  } catch {
    return true;
  }
}

function buildPrBody(id, critic) {
  const b = critic.breakdown || {};
  return [
    `## Lesson Bundle: \`${id}\``,
    '',
    '| Metric | Value |',
    '| --- | --- |',
    `| **Lesson ID** | \`${id}\` |`,
    `| **Critic Score** | **${critic.total_score}/100** |`,
    `| **Verdict** | \`${critic.verdict}\` |`,
    `| **Critic Model** | \`${critic.critic_model}\` |`,
    '',
    '### Rubric Breakdown',
    `- Hook & Clarity: \`${b.hook_clarity ?? '?'}/20\``,
    `- Accuracy & Depth: \`${b.accuracy_depth ?? '?'}/25\``,
    `- Voice & Micro-Learning: \`${b.voice_micro_learning ?? '?'}/20\``,
    `- Quiz, Diagram & Artifact: \`${b.quiz_diagram_artifact ?? '?'}/20\``,
    `- Schema Compliance: \`${b.schema_compliance ?? '?'}/15\``,
    '',
    '### Review Checklist',
    '- [ ] Verify Failure-First hook, `<DepthToggle>` blocks, and copy-ready artifact',
    '- [ ] Merge with **Merge Commit** or **Rebase** (never squash-merge — preserve 6 atomic commits)',
    '- [ ] Note: Auto-publish window is **24 hours** if unmerged/unflagged',
  ].join('\n');
}

function getRepoSlug() {
  if (process.env.GITHUB_REPOSITORY) return process.env.GITHUB_REPOSITORY;
  const remote = runGit(['remote', 'get-url', 'origin']);
  const match = remote.match(/github\.com[:/]([^/]+\/[^/.]+)(?:\.git)?$/i);
  if (!match) {
    throw new Error(`Could not parse GitHub owner/repo from origin URL: ${remote}`);
  }
  return match[1];
}

function isGhAvailable() {
  try {
    execSync('gh auth status', { cwd: ROOT, stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

async function createDraftPrViaApi({ repoSlug, branch, title, body, labels }) {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (!token) {
    throw new Error('Neither authenticated gh CLI nor GITHUB_TOKEN/GH_TOKEN is available to create PR.');
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  const prRes = await fetch(`https://api.github.com/repos/${repoSlug}/pulls`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      title,
      head: branch,
      base: 'main',
      body,
      draft: true,
    }),
  });

  if (!prRes.ok) {
    const text = await prRes.text();
    throw new Error(`GitHub API PR creation failed (${prRes.status}): ${text}`);
  }

  const pr = await prRes.json();
  console.log(`Created Draft PR #${pr.number}: ${pr.html_url}`);

  if (labels.length > 0) {
    const labelRes = await fetch(
      `https://api.github.com/repos/${repoSlug}/issues/${pr.number}/labels`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify({ labels }),
      }
    );
    if (!labelRes.ok) {
      console.warn(`Warning: Failed to assign labels (${labelRes.status}); continuing.`);
    }
  }
}

function createDraftPrViaGh({ branch, title, body, labels }) {
  const args = ['pr', 'create', '--draft', '--base', 'main', '--head', branch, '--title', title, '--body', body];
  const url = execFileSync('gh', args, { cwd: ROOT, encoding: 'utf8' }).trim();
  console.log(`Created Draft PR: ${url}`);

  if (labels.length > 0) {
    try {
      execFileSync('gh', ['pr', 'edit', url, '--add-label', labels.join(',')], {
        cwd: ROOT,
        stdio: 'pipe',
      });
    } catch (err) {
      console.warn(`Warning: Could not assign labels (${err.message}); continuing.`);
    }
  }
}

async function main() {
  const { target, id, slug, dryRun } = parseArgs(process.argv.slice(2));
  if (!target || !id || !slug) {
    console.error('Usage: node scripts/publish-lesson-pr.mjs --id <id> --slug <slug> --target <folder> [--dry-run]');
    process.exit(1);
  }

  // 1. Validate content bundle
  try {
    execFileSync(
      process.execPath,
      [path.join(ROOT, 'scripts', 'validate-content.mjs'), '--target', target],
      { cwd: ROOT, stdio: 'inherit' }
    );
  } catch {
    console.error(`FAIL: Content validation failed for ${target}`);
    process.exit(1);
  }

  // 2. Check critic-report.json
  const criticPath = path.resolve(ROOT, target, 'critic-report.json');
  if (!fs.existsSync(criticPath)) {
    console.error(`FAIL: Missing critic-report.json at ${criticPath}`);
    process.exit(1);
  }
  const criticReport = JSON.parse(fs.readFileSync(criticPath, 'utf8'));
  if (criticReport.verdict !== 'PASS') {
    console.error(`FAIL: Critic verdict is "${criticReport.verdict}", expected "PASS".`);
    process.exit(1);
  }

  // 3. Load labels from engine-config.json
  const configPath = path.join(ROOT, '.ai', 'engine-config.json');
  const engineConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const labels = [
    engineConfig.labels?.draft || 'ai-draft',
    engineConfig.labels?.awaiting_review || 'awaiting-review',
  ].filter(Boolean);

  const normTarget = target.replace(/\\/g, '/').replace(/\/+$/, '');
  const branch = `ai/lesson-${id}-${slug}`;
  const prTitle = `feat(lesson): ${id} — ${slug}`;
  const prBody = buildPrBody(id, criticReport);

  const atomicCommits = [
    {
      message: `content(${id}): add lesson.mdx draft`,
      files: [`${normTarget}/lesson.mdx`],
    },
    {
      message: `content(${id}): add interactive sim-config.json`,
      files: [`${normTarget}/sim-config.json`],
    },
    {
      message: `content(${id}): add scenario quiz.json`,
      files: [`${normTarget}/quiz.json`],
    },
    {
      message: `content(${id}): add cheatsheet, artifact, case study, and capstone`,
      files: [
        `${normTarget}/cheatsheet.md`,
        `${normTarget}/artifact.md`,
        `${normTarget}/case-study.md`,
        `${normTarget}/capstone.md`,
      ],
    },
    {
      message: `content(${id}): add diagram visual`,
      files: [`public/diagrams/${slug}.svg`, `public/diagrams/${slug}.png`],
    },
    {
      message: `chore(memory): log critic report for ${id}`,
      files: [
        `${normTarget}/critic-report.json`,
        `${normTarget}/asset-plan.json`,
        '.ai/memory/covered-concepts.json',
        '.ai/memory/engine-state.json',
      ],
    },
  ];

  if (dryRun) {
    console.log(
      JSON.stringify(
        {
          mode: 'dry-run',
          branch,
          atomic_commits: atomicCommits,
          pr: {
            title: prTitle,
            draft: true,
            labels,
            body: prBody,
          },
        },
        null,
        2
      )
    );
    process.exit(0);
  }

  // 4. Create & switch to branch
  runGit(['checkout', '-b', branch]);

  // 5. Stage and create 6 atomic commits
  for (const commit of atomicCommits) {
    const existingFiles = commit.files.filter((f) => fs.existsSync(path.resolve(ROOT, f)));
    if (existingFiles.length === 0) {
      console.log(`Skipping commit "${commit.message}" (no matching files).`);
      continue;
    }
    runGit(['add', ...existingFiles]);
    if (!hasStagedChanges()) {
      console.log(`Skipping commit "${commit.message}" (no staged changes).`);
      continue;
    }
    runGit(['commit', '-m', commit.message]);
    console.log(`Committed: ${commit.message}`);
  }

  // 6. Verify path locks
  execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'check-path-locks.mjs')], {
    cwd: ROOT,
    stdio: 'inherit',
  });

  // 7. Push branch and open Draft PR
  runGit(['push', '-u', 'origin', branch]);

  if (isGhAvailable()) {
    createDraftPrViaGh({ branch, title: prTitle, body: prBody, labels });
  } else {
    const repoSlug = getRepoSlug();
    await createDraftPrViaApi({ repoSlug, branch, title: prTitle, body: prBody, labels });
  }
}

main().catch((err) => {
  console.error('publish-lesson-pr failed:', err?.message || err);
  process.exit(1);
});
