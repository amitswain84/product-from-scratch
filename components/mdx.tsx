import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Callout } from 'fumadocs-ui/components/callout';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import { Card, Cards } from 'fumadocs-ui/components/card';
import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';
import type { MDXComponents } from 'mdx/types';
import type { ReactNode } from 'react';
import { MdxTaskCheckbox } from '@/components/lesson/MdxTaskCheckbox';
import { InteractiveChecklist } from '@/components/lesson/InteractiveChecklist';

function DepthToggle({
  level = 'beginner',
  children,
}: {
  level?: 'beginner' | 'practitioner' | 'staff' | string;
  children: ReactNode;
}) {
  return (
    <details className="my-3 rounded-md border border-fd-border bg-fd-card/60 px-3.5 py-2.5 text-sm">
      <summary className="cursor-pointer select-none font-mono text-[11px] uppercase tracking-wider text-fd-muted-foreground hover:text-fd-foreground">
        Go Deeper · {level}
      </summary>
      <div className="mt-2.5 border-t border-fd-border pt-2.5 text-fd-muted-foreground">
        {children}
      </div>
    </details>
  );
}

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Callout,
    Steps,
    Step,
    Tabs,
    Tab,
    Cards,
    Card,
    Accordions,
    Accordion,
    DepthToggle,
    InteractiveChecklist,
    input: MdxTaskCheckbox,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
