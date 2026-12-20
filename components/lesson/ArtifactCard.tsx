'use client';

import { useState } from 'react';
import { MarkdownLite } from './MarkdownLite';

interface ArtifactMeta {
  title: string;
  type: string;
  roleTags: string[];
  body: string;
}

function parseArtifactFrontmatter(raw: string): ArtifactMeta {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { title: 'Ship Artifact', type: 'template', roleTags: [], body: raw };
  }

  const fm = match[1];
  const body = match[2].trim();
  const titleMatch = fm.match(/^title:\s*["']?(.+?)["']?$/m);
  const typeMatch = fm.match(/^type:\s*["']?(.+?)["']?$/m);

  const roleTags: string[] = [];
  const inlineTags = fm.match(/^role_tags:\s*\[([^\]]*)\]/m);
  if (inlineTags) {
    roleTags.push(
      ...inlineTags[1]
        .split(',')
        .map((t) => t.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean)
    );
  } else {
    const blockMatch = fm.match(/^role_tags:\s*\r?\n((?:\s*-\s*.+\r?\n?)+)/m);
    if (blockMatch) {
      roleTags.push(
        ...blockMatch[1]
          .split(/\r?\n/)
          .map((l) => l.replace(/^\s*-\s*/, '').trim().replace(/^["']|["']$/g, ''))
          .filter(Boolean)
      );
    }
  }

  return {
    title: titleMatch?.[1] || 'Ship Artifact',
    type: typeMatch?.[1] || 'template',
    roleTags,
    body,
  };
}

function splitArtifactSections(body: string) {
  const sections: Array<{ id: string; label: string; content: string }> = [];
  const parts = body.split(/^##\s+/m);

  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const newlineIdx = trimmed.indexOf('\n');
    if (newlineIdx === -1) continue;
    const heading = trimmed.slice(0, newlineIdx).trim();
    const content = trimmed.slice(newlineIdx + 1).trim();
    sections.push({
      id: heading.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      label: heading,
      content,
    });
  }
  return sections;
}

function downloadMarkdown(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ArtifactCard({
  markdown,
  slug,
}: {
  markdown: string;
  slug: string;
}) {
  const meta = parseArtifactFrontmatter(markdown);
  const sections = splitArtifactSections(meta.body);
  const [activeTab, setActiveTab] = useState(sections[0]?.id ?? 'all');
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(meta.body);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const currentSection = sections.find((s) => s.id === activeTab);

  return (
    <section className="my-8 rounded-lg border border-fd-border bg-fd-card p-5 text-fd-foreground">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-fd-border pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded border border-fd-border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-fd-muted-foreground">
              Artifact · {meta.type}
            </span>
            {meta.roleTags.map((tag) => (
              <span
                key={tag}
                className="rounded border border-fd-border px-2 py-0.5 font-mono text-[10px] uppercase text-fd-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
          <h3 className="mt-2 text-base font-semibold tracking-tight">{meta.title}</h3>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-md border border-fd-border px-3 py-1.5 font-mono text-xs transition hover:bg-fd-accent"
          >
            {copied ? 'COPIED' : 'Copy Template'}
          </button>
          <button
            type="button"
            onClick={() => downloadMarkdown(`${slug}-artifact.md`, markdown)}
            className="rounded-md border border-fd-foreground bg-fd-foreground px-3 py-1.5 font-mono text-xs font-medium text-fd-background transition hover:opacity-90"
          >
            Download .md
          </button>
        </div>
      </div>

      {/* Section Tabs */}
      {sections.length > 0 ? (
        <div className="mt-4">
          <div className="flex flex-wrap gap-1.5 border-b border-fd-border pb-3">
            {sections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveTab(sec.id)}
                className={
                  activeTab === sec.id
                    ? 'rounded-md border border-fd-foreground bg-fd-foreground px-3 py-1 font-mono text-xs font-medium text-fd-background'
                    : 'rounded-md border border-fd-border bg-fd-background px-3 py-1 font-mono text-xs text-fd-muted-foreground hover:bg-fd-accent'
                }
              >
                {sec.label}
              </button>
            ))}
          </div>
          <div className="mt-4 rounded-lg border border-fd-border bg-fd-background p-4 sm:p-5">
            <MarkdownLite content={currentSection ? currentSection.content : meta.body} />
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-lg border border-fd-border bg-fd-background p-4 sm:p-5">
          <MarkdownLite content={meta.body} />
        </div>
      )}
    </section>
  );
}
