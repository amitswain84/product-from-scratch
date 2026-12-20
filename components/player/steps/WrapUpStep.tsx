'use client';

import type { LessonItemKind } from '@/lib/progress-store';
import { XP_BY_ITEM_TYPE } from '@/lib/progress-store';
import type { WrapUpStep as WrapUpStepData } from '@/lib/lesson-steps';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheatsheetCard } from '@/components/lesson/CheatsheetCard';
import { ArtifactCard } from '@/components/lesson/ArtifactCard';

export interface CompletionFeedback {
  xpAwarded: number;
  totalXp: number;
  streakCount: number;
  alreadyCompleted: boolean;
}

interface WrapUpStepProps {
  step: WrapUpStepData;
  slug: string;
  itemType: LessonItemKind;
  hydrated: boolean;
  isCompleted: boolean;
  isBookmarked: boolean;
  xp: number;
  streakCount: number;
  completionFeedback: CompletionFeedback | null;
  onToggleBookmark: () => void;
}

export function WrapUpStep({
  step,
  slug,
  itemType,
  hydrated,
  isCompleted,
  isBookmarked,
  xp,
  streakCount,
  completionFeedback,
  onToggleBookmark,
}: WrapUpStepProps) {
  const potentialXp = XP_BY_ITEM_TYPE[itemType] ?? 50;
  const showCompletedState = hydrated && (isCompleted || Boolean(completionFeedback));

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">WRAP-UP</Badge>
              {hydrated && (
                <Badge variant="outline">
                  {showCompletedState
                    ? completionFeedback && !completionFeedback.alreadyCompleted
                      ? `+${completionFeedback.xpAwarded} XP`
                      : 'Already completed'
                    : `+${potentialXp} XP`}
                </Badge>
              )}
            </div>

            <Button
              variant={hydrated && isBookmarked ? 'default' : 'outline'}
              size="sm"
              onClick={onToggleBookmark}
              disabled={!hydrated}
              aria-pressed={hydrated ? isBookmarked : false}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill={hydrated && isBookmarked ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
              </svg>
              {hydrated && isBookmarked ? 'Bookmarked' : 'Save to Cheatsheets'}
            </Button>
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

        {hydrated && (
          <CardContent>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-fd-border bg-fd-muted/40 px-4 py-3 text-xs">
              <div className="flex items-center gap-4 font-mono">
                <span className="font-semibold text-fd-foreground tabular-nums">
                  {completionFeedback ? completionFeedback.totalXp : xp} XP total
                </span>
                <span className="text-fd-muted-foreground tabular-nums">
                  🔥 {completionFeedback ? completionFeedback.streakCount : streakCount} day streak
                </span>
              </div>
              {completionFeedback && (
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  {completionFeedback.alreadyCompleted ? 'Saved' : 'Progress Saved'}
                </span>
              )}
            </div>
          </CardContent>
        )}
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
