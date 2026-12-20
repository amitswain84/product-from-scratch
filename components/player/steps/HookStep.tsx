'use client';

import type { HookStep as HookStepData } from '@/lib/lesson-steps';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MarkdownLite } from '@/components/lesson/MarkdownLite';

interface HookStepProps {
  step: HookStepData;
  level: string;
  skillId: string;
  estimatedMinutes: number;
}

export function HookStep({ step, level, skillId, estimatedMinutes }: HookStepProps) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {skillId && <Badge variant="secondary">{skillId}</Badge>}
          {level && <Badge variant="outline">{level}</Badge>}
          <span className="font-mono text-[11px] font-medium text-fd-muted-foreground">
            ~{estimatedMinutes} min
          </span>
        </div>
        <CardTitle className="text-2xl font-bold tracking-tight sm:text-3xl">
          {step.title}
        </CardTitle>
        {step.subtitle && (
          <p className="max-w-prose text-sm leading-relaxed text-fd-muted-foreground sm:text-[15px]">
            {step.subtitle}
          </p>
        )}
      </CardHeader>

      <CardContent className="space-y-5">
        {step.imageUrl && (
          <div className="aspect-video w-full overflow-hidden rounded-lg border border-fd-border bg-zinc-950">
            <img
              src={step.imageUrl}
              alt={`${step.title} visual`}
              className="block h-full w-full object-cover object-center"
            />
          </div>
        )}

        {step.introMarkdown && (
          <div className="max-w-prose text-sm leading-relaxed sm:text-[15px]">
            <MarkdownLite content={step.introMarkdown} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
