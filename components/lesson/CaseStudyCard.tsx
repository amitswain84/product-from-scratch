'use client';

import { useState } from 'react';
import { MarkdownLite } from './MarkdownLite';

function downloadMarkdown(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function stripFrontmatter(raw: string): string {
  const match = raw.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?([\s\S]*)$/);
  return match ? match[1].trim() : raw.trim();
}

function splitSections(body: string) {
  const sections: Array<{ id: string; title: string; content: string }> = [];
  const parts = body.split(/^##\s+/m);
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const nl = trimmed.indexOf('\n');
    if (nl === -1) continue;
    const title = trimmed.slice(0, nl).trim();
    const content = trimmed.slice(nl + 1).trim();
    sections.push({
      id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title,
      content,
    });
  }
  return sections;
}

export function CaseStudyCard({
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

  const body = stripFrontmatter(markdown);
  const sections = splitSections(body);

  async function handleCopy() {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <section className="my-8 rounded-lg border border-fd-border bg-fd-card p-5 text-fd-foreground">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fd-border pb-4">
        <span className="rounded border border-fd-border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider text-fd-muted-foreground">
          CASE STUDY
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
            onClick={() => downloadMarkdown(`${slug}-case-study.md`, markdown)}
            className="rounded-md border border-fd-foreground bg-fd-foreground px-3 py-1.5 font-mono text-xs font-medium text-fd-background transition hover:opacity-90"
          >
            Download .md
          </button>
        </div>
      </div>

      {sections.length > 0 ? (
        <div className="mt-5 space-y-5">
          {sections.map((sec) => {
            const isRawInput = /raw input/i.test(sec.title);
            return (
              <div key={sec.id}>
                <h3 className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-fd-foreground">
                  {sec.title}
                </h3>
                <div
                  className={
                    isRawInput
                      ? 'rounded-lg border border-fd-border bg-fd-background p-4 font-mono text-xs'
                      : 'text-sm'
                  }
                >
                  <MarkdownLite content={sec.content} />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-4">
          <MarkdownLite content={body} />
        </div>
      )}
    </section>
  );
}
