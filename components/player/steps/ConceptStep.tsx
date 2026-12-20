'use client';

import type { ConceptStep as ConceptStepData } from '@/lib/lesson-steps';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MarkdownLite } from '@/components/lesson/MarkdownLite';

export function ConceptStep({ step }: { step: ConceptStepData }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="space-y-1.5">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-fd-muted-foreground">
          {step.tabLabel}
        </p>
        <CardTitle className="text-xl font-semibold tracking-tight sm:text-2xl">
          {step.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="max-w-prose space-y-3 text-sm leading-7 text-fd-foreground/90 sm:text-[15px]">
          <MarkdownLite content={step.markdown} />
        </div>
      </CardContent>
    </Card>
  );
}
