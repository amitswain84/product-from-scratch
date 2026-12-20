import type { ReactNode } from 'react';

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\])/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-fd-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="rounded border border-fd-border bg-fd-muted px-1 py-0.5 font-mono text-[12px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('[') && part.endsWith(']') && part.length > 2) {
      return (
        <span
          key={idx}
          className="inline-block rounded border border-fd-border bg-fd-muted px-1.5 py-0.5 font-mono text-[11px] font-medium text-fd-foreground"
        >
          {part}
        </span>
      );
    }
    return part;
  });
}

function parseTable(lines: string[], startIndex: number) {
  const rows: string[][] = [];
  let i = startIndex;
  while (i < lines.length && lines[i].trim().startsWith('|')) {
    const raw = lines[i].trim();
    const cells = raw
      .slice(1, raw.endsWith('|') ? -1 : undefined)
      .split('|')
      .map((c) => c.trim());
    // Skip separator row like |---|---|
    if (!cells.every((c) => /^:?-{2,}:?$/.test(c))) {
      rows.push(cells);
    }
    i += 1;
  }
  return { rows, nextIndex: i };
}

export function MarkdownLite({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const elements: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith('|')) {
      const { rows, nextIndex } = parseTable(lines, i);
      if (rows.length > 0) {
        const [header, ...body] = rows;
        elements.push(
          <div key={`tbl-${i}`} className="my-3 overflow-x-auto rounded-md border border-fd-border">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="border-b border-fd-border bg-fd-muted/50 font-mono uppercase tracking-wider text-fd-muted-foreground">
                <tr>
                  {header.map((cell, ci) => (
                    <th key={ci} className="px-3 py-2 font-medium">
                      {renderInline(cell)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-fd-border">
                {body.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-3 py-2 align-top text-fd-muted-foreground">
                        {renderInline(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      i = nextIndex;
      continue;
    }

    if (trimmed.startsWith('# ')) {
      elements.push(
        <h3 key={`h1-${i}`} className="mt-4 text-base font-semibold tracking-tight first:mt-0">
          {renderInline(trimmed.slice(2))}
        </h3>
      );
      i += 1;
      continue;
    }

    if (trimmed.startsWith('## ')) {
      elements.push(
        <h4
          key={`h2-${i}`}
          className="mt-5 border-b border-fd-border pb-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-fd-foreground first:mt-0"
        >
          {renderInline(trimmed.slice(3))}
        </h4>
      );
      i += 1;
      continue;
    }

    if (trimmed.startsWith('### ')) {
      elements.push(
        <h5 key={`h3-${i}`} className="mt-3 text-sm font-semibold">
          {renderInline(trimmed.slice(4))}
        </h5>
      );
      i += 1;
      continue;
    }

    if (trimmed.startsWith('- [ ] ') || trimmed.startsWith('- [x] ')) {
      const checked = trimmed.startsWith('- [x] ');
      elements.push(
        <div key={`chk-${i}`} className="my-1.5 flex items-start gap-2.5 text-sm text-fd-muted-foreground">
          <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border border-fd-border font-mono text-[10px]">
            {checked ? '✓' : ''}
          </span>
          <span>{renderInline(trimmed.slice(6))}</span>
        </div>
      );
      i += 1;
      continue;
    }

    if (/^(\d+\.|-)\s+/.test(trimmed)) {
      const isOrdered = /^\d+\./.test(trimmed);
      const text = trimmed.replace(/^(\d+\.|-)\s+/, '');
      const marker = isOrdered ? trimmed.match(/^(\d+\.)/)?.[1] : '•';
      elements.push(
        <div key={`li-${i}`} className="my-1.5 flex items-start gap-2 text-sm text-fd-muted-foreground">
          <span className="shrink-0 font-mono text-xs text-fd-foreground">{marker}</span>
          <span>{renderInline(text)}</span>
        </div>
      );
      i += 1;
      continue;
    }

    elements.push(
      <p key={`p-${i}`} className="my-2 text-sm leading-relaxed text-fd-muted-foreground">
        {renderInline(trimmed)}
      </p>
    );
    i += 1;
  }

  return <div>{elements}</div>;
}
