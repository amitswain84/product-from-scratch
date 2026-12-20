'use client';

import type { WrapUpStep as WrapUpStepData } from '@/lib/lesson-steps';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { CheatsheetCard } from '@/components/lesson/CheatsheetCard';
import { ArtifactCard } from '@/components/lesson/ArtifactCard';

interface WrapUpStepProps {
  step: WrapUpStepData;
  slug: string;
  completed: boolean;
}

export function WrapUpStep({ step, slug, completed }: WrapUpStepProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="secondary">WRAP-UP</Badge>
            {completed && (
              <Badge className="bg-emerald-600 text-white dark:bg-emerald-500 dark:text-zinc-950">
                Completed!
              </Badge>
            )}
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">
            {step.title}
          </CardTitle>
          {step.keyTakeaway && (
            <p className="max-w-prose text-sm leading-relaxed text-fd-muted-foreground sm:text-[15px]">
              {step.keyTakeaway}
            </p>
          )}
        </CardHeader>
      </Card>

      {step.cheatsheetMarkdown && (
        <CheatsheetCard markdown={step.cheatsheetMarkdown} slug={slug} />
      )}

      {step.artifactMarkdown && (
        <ArtifactCard markdown={step.artifactMarkdown} slug={slug} />
      )}
    </div>
  );
}
