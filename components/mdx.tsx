import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import type { ReactNode } from 'react';

function DepthToggle({
  level = 'beginner',
  children,
}: {
  level?: 'beginner' | 'practitioner' | 'staff' | string;
  children: ReactNode;
}) {
  return (
    <div className="my-4 rounded-md border border-fd-border bg-fd-card px-4 py-3 text-sm">
      <div className="mb-1 font-mono text-[11px] uppercase tracking-wider text-fd-muted-foreground">
        Depth · {level}
      </div>
      <div>{children}</div>
    </div>
  );
}

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    DepthToggle,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
