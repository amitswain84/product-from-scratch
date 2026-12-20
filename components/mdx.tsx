import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Callout as BaseCallout } from 'fumadocs-ui/components/callout';
import { ImageZoom, type ImageZoomProps } from 'fumadocs-ui/components/image-zoom';
import { Step, Steps } from 'fumadocs-ui/components/steps';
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

  const textTone = isWrong
    ? 'text-rose-700/85 dark:text-rose-200/80'
    : isRight
      ? 'text-emerald-700/85 dark:text-emerald-200/80'
      : '';

  return (
    <BaseTab {...props} className={`${textTone} ${props.className ?? ''}`.trim()}>
      {props.children}
    </BaseTab>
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

function MdxImage(props: ComponentProps<'img'>) {
  if (!props.src || typeof props.src !== 'string') {
    return null;
  }
  return <ImageZoom {...(props as ImageZoomProps)} />;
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
    img: MdxImage,
    input: MdxTaskCheckbox,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
