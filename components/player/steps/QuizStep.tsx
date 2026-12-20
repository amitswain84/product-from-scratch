'use client';

import { useEffect } from 'react';
import type { QuizStep as QuizStepData } from '@/lib/lesson-steps';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface QuizStepProps {
  step: QuizStepData;
  selectedOptionIndex: number | null;
  onSelectOption: (optionIndex: number) => void;
  onCanProceedChange: (canProceed: boolean) => void;
}

export function QuizStep({
  step,
  selectedOptionIndex,
  onSelectOption,
  onCanProceedChange,
}: QuizStepProps) {
  const isAnswered = selectedOptionIndex !== null;
  const options = step.question.options ?? [];

  useEffect(() => {
    onCanProceedChange(isAnswered);
  }, [isAnswered, onCanProceedChange]);

  // Optional 1-4 keyboard shortcuts to pick an option when unanswered
  useEffect(() => {
    if (isAnswered) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
          return;
        }
      }
      const num = Number(e.key);
      if (num >= 1 && num <= Math.min(4, options.length)) {
        e.preventDefault();
        onSelectOption(num - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAnswered, onSelectOption, options.length]);

  const selectedOption = isAnswered ? options[selectedOptionIndex] : null;
  const isCorrectSelection = Boolean(selectedOption?.is_correct);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="space-y-2">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-fd-muted-foreground">
          Check {step.questionIndex} of {step.totalQuestions}
        </p>
        <CardTitle className="text-lg font-semibold leading-snug sm:text-xl">
          {step.question.prompt}
        </CardTitle>
        {step.question.scenario && (
          <p className="rounded-lg border border-fd-border bg-fd-muted/40 p-3 text-sm leading-relaxed text-fd-muted-foreground">
            {step.question.scenario}
          </p>
        )}
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="space-y-2.5">
          {options.map((opt, idx) => {
            const isSelected = selectedOptionIndex === idx;
            const showCorrectHighlight = isAnswered && opt.is_correct;
            const showWrongHighlight = isAnswered && isSelected && !opt.is_correct;

            let borderClasses =
              'border-fd-border bg-fd-background hover:border-zinc-500 hover:bg-fd-accent/40';
            if (showCorrectHighlight) {
              borderClasses =
                'border-emerald-500/80 bg-emerald-500/10 ring-1 ring-emerald-500/40';
            } else if (showWrongHighlight) {
              borderClasses = 'border-rose-500/80 bg-rose-500/10 ring-1 ring-rose-500/40';
            } else if (isAnswered) {
              borderClasses = 'border-fd-border/60 bg-fd-background opacity-60';
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={isAnswered}
                onClick={() => onSelectOption(idx)}
                className={[
                  'flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-all',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring',
                  isAnswered ? 'cursor-default' : 'cursor-pointer',
                  borderClasses,
                ].join(' ')}
              >
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-fd-border bg-fd-muted/60 font-mono text-[11px] font-semibold text-fd-muted-foreground">
                  {idx + 1}
                </span>
                <span className="flex-1 text-sm leading-relaxed text-fd-foreground sm:text-[15px]">
                  {opt.text}
                </span>
                {showCorrectHighlight && (
                  <span className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Correct
                  </span>
                )}
                {showWrongHighlight && (
                  <span className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                    Wrong
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div
            className={[
              'mt-4 rounded-xl border p-4 text-sm leading-relaxed animate-[fadeIn_160ms_ease-out]',
              isCorrectSelection
                ? 'border-emerald-500/40 bg-emerald-500/5 text-fd-foreground'
                : 'border-amber-500/40 bg-amber-500/5 text-fd-foreground',
            ].join(' ')}
          >
            <p className="mb-1 font-mono text-[11px] font-semibold uppercase tracking-wider">
              {isCorrectSelection ? 'Nailed it' : 'Not quite'}
            </p>
            <p className="text-fd-muted-foreground">
              {isCorrectSelection
                ? 'You identified the core product principle cleanly.'
                : selectedOption?.tempting_wrong_reason ||
                  'Review the highlighted correct option above.'}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
