'use client';

import { useState } from 'react';
import { MarkdownLite } from './MarkdownLite';
import { InteractiveChecklist } from './InteractiveChecklist';

function downloadMarkdown(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function splitChecklistFromMarkdown(markdown: string) {
  const lines = markdown.split(/\r?\n/);
  const bodyLines: string[] = [];
  const checklistItems: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('- [ ] ') || trimmed.startsWith('- [x] ')) {
      checklistItems.push(trimmed.slice(6).trim());
    } else if (trimmed === '## Quick Action Checklist') {
      // InteractiveChecklist renders its own section header
      continue;
    } else {
      bodyLines.push(line);
    }
  }

  return {
    bodyMarkdown: bodyLines.join('\n').trim(),
    checklistItems,
  };
}

export function CheatsheetCard({
  markdown,
  slug,
}: {
  markdown: string;
  slug: string;
}) {
  const [copied, setCopied] = useState(false);

  if (!markdown || markdown.trim() === '') {
    return null;
  }

  const { bodyMarkdown, checklistItems } = splitChecklistFromMarkdown(markdown);

  async function handleCopy() {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <section className="my-8 rounded-lg border border-fd-border bg-fd-card p-5 text-fd-foreground">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fd-border pb-4">
        <span className="rounded border border-fd-border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-fd-muted-foreground">
          CHEATSHEET
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-md border border-fd-border px-3 py-1.5 font-mono text-xs transition hover:bg-fd-accent"
          >
            {copied ? 'COPIED' : 'Copy Markdown'}
          </button>
          <button
            type="button"
            onClick={() => downloadMarkdown(`${slug}-cheatsheet.md`, markdown)}
            className="rounded-md border border-fd-foreground bg-fd-foreground px-3 py-1.5 font-mono text-xs font-medium text-fd-background transition hover:opacity-90"
          >
            Download .md
          </button>
        </div>
      </div>

      {bodyMarkdown && (
        <div className="mt-4">
          <MarkdownLite content={bodyMarkdown} />
        </div>
      )}

      {checklistItems.length > 0 && (
        <InteractiveChecklist
          storageKey={`pfs-cheatsheet:${slug}`}
          items={checklistItems}
          title="Quick Action Checklist"
        />
      )}
    </section>
  );
}
