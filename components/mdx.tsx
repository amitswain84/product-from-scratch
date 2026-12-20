import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Callout as BaseCallout } from 'fumadocs-ui/components/callout';
import { Step, Steps as BaseSteps } from 'fumadocs-ui/components/steps';
import { Tab as BaseTab, Tabs } from 'fumadocs-ui/components/tabs';
import { Card, Cards } from 'fumadocs-ui/components/card';
import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';
import type { MDXComponents } from 'mdx/types';
import type { ComponentProps, ReactNode } from 'react';
import { MdxTaskCheckbox } from '@/components/lesson/MdxTaskCheckbox';
import { InteractiveChecklist } from '@/components/lesson/InteractiveChecklist';

function Tab(props: ComponentProps<typeof BaseTab>) {
  const val = String(props.value ?? '').toLowerCase();
  const isWrong = /\b(wrong|avoid|before|anti-pattern|trap)\b/.test(val);
  const isRight = /\b(right|do this|after|fix|solution)\b/.test(val);

  const toneClass = isWrong
    ? 'rounded-xl border border-fd-border border-l-2 border-l-rose-500/70 bg-fd-card p-4 sm:p-5'
    : isRight
      ? 'rounded-xl border border-fd-border border-l-2 border-l-emerald-500/70 bg-fd-card p-4 sm:p-5'
      : 'rounded-xl border border-fd-border bg-fd-card p-4 sm:p-5';

  return (
    <BaseTab {...props} className={`${toneClass} ${props.className ?? ''}`.trim()}>
      {(isWrong || isRight) && (
        <div
          className={`mb-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider ${
            isWrong ? 'text-rose-500' : 'text-emerald-500'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isWrong ? 'bg-rose-500' : 'bg-emerald-500'
            }`}
          />
          {isWrong ? 'BAD PRACTICE' : 'BETTER APPROACH'}
        </div>
      )}
      {props.children}
    </BaseTab>
  );
}

function Steps({ children, ...props }: ComponentProps<typeof BaseSteps>) {
  return (
    <div className="my-5 rounded-xl border border-fd-border bg-fd-card p-5 sm:p-6">
      <BaseSteps {...props}>{children}</BaseSteps>
    </div>
  );
}

function Callout(props: ComponentProps<typeof BaseCallout>) {
  return (
    <BaseCallout
      {...props}
      className={`my-5 rounded-xl border border-fd-border border-l-2 border-l-fd-foreground/80 bg-fd-card shadow-none ${props.className ?? ''}`.trim()}
    />
  );
}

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
