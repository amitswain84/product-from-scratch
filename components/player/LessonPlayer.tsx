'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { LessonStep, ParsedLessonDeck } from '@/lib/lesson-steps';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface LessonPlayerProps {
  deck: ParsedLessonDeck;
  backHref?: string;
}

const STEP_BADGE_LABELS: Record<LessonStep['type'], string> = {
  hook: 'HOOK',
  concept: 'CONCEPT',
  lab: 'LAB',
  case_study: 'CASE STUDY',
  capstone: 'CAPSTONE',
  quiz: 'CHECK',
  wrap_up: 'WRAP-UP',
};

function StepFallbackPreview({ step }: { step: LessonStep }) {
  switch (step.type) {
    case 'hook':
      return (
        <Card>
          <CardHeader>
            {step.goal && (
              <p className="font-mono text-[11px] uppercase tracking-wider text-fd-muted-foreground">
                {step.goal}
              </p>
            )}
            <CardTitle className="text-2xl font-bold sm:text-3xl">{step.title}</CardTitle>
            {step.subtitle && (
              <p className="text-sm leading-relaxed text-fd-muted-foreground sm:text-[15px]">
                {step.subtitle}
              </p>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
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
              <div className="whitespace-pre-line text-sm leading-relaxed text-fd-foreground/90 sm:text-[15px]">
                {step.introMarkdown}
              </div>
            )}
          </CardContent>
        </Card>
      );

    case 'concept':
      return (
        <Card>
          <CardHeader>
            <p className="font-mono text-[11px] uppercase tracking-wider text-fd-muted-foreground">
              {step.tabLabel}
            </p>
            <CardTitle>{step.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="whitespace-pre-line text-sm leading-relaxed text-fd-foreground/90 sm:text-[15px]">
              {step.markdown}
            </div>
          </CardContent>
        </Card>
      );

    case 'lab':
      return (
        <Card>
          <CardHeader>
            <CardTitle>{step.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-fd-muted-foreground">
            <p>
              Interactive flow simulation ({step.simConfig.nodes.length} nodes,{' '}
              {step.simConfig.steps.length} steps).
            </p>
          </CardContent>
        </Card>
      );

    case 'case_study':
    case 'capstone':
      return (
        <Card>
          <CardHeader>
            <CardTitle>{step.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="whitespace-pre-line text-sm leading-relaxed text-fd-foreground/90 sm:text-[15px]">
              {step.markdown}
            </div>
          </CardContent>
        </Card>
      );

    case 'quiz':
      return (
        <Card>
          <CardHeader>
            <p className="font-mono text-[11px] uppercase tracking-wider text-fd-muted-foreground">
              Question {step.questionIndex} of {step.totalQuestions}
            </p>
            <CardTitle>{step.question.prompt}</CardTitle>
            {step.question.scenario && (
              <p className="text-sm leading-relaxed text-fd-muted-foreground">
                {step.question.scenario}
              </p>
            )}
          </CardHeader>
          <CardContent className="space-y-2">
            {step.question.options.map((opt) => (
              <div
                key={opt.id}
                className="rounded-lg border border-fd-border px-3.5 py-2.5 text-sm text-fd-foreground"
              >
                {opt.text}
              </div>
            ))}
          </CardContent>
        </Card>
      );

    case 'wrap_up':
      return (
        <Card>
          <CardHeader>
            <CardTitle>{step.title}</CardTitle>
            {step.keyTakeaway && (
              <p className="text-sm leading-relaxed text-fd-muted-foreground sm:text-[15px]">
                {step.keyTakeaway}
              </p>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {step.cheatsheetMarkdown && (
              <div className="rounded-lg border border-fd-border bg-fd-muted/40 p-4">
                <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-fd-muted-foreground">
                  Cheatsheet Included
                </p>
                <div className="line-clamp-6 whitespace-pre-line text-sm text-fd-foreground/90">
                  {step.cheatsheetMarkdown}
                </div>
              </div>
            )}
            {step.artifactMarkdown && (
              <div className="rounded-lg border border-fd-border bg-fd-muted/40 p-4">
                <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-fd-muted-foreground">
                  Ship Artifact Included
                </p>
                <div className="line-clamp-6 whitespace-pre-line text-sm text-fd-foreground/90">
                  {step.artifactMarkdown}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      );
  }
}

export function LessonPlayer({ deck, backHref }: LessonPlayerProps) {
  const router = useRouter();
  const totalSteps = Math.max(1, deck.steps.length);
  const [stepIndex, setStepIndex] = useState(0);
  const [canProceed] = useState(true);
  const [completed, setCompleted] = useState(false);

  // Sync initial step from ?step=N (1-indexed) on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const raw = Number(params.get('step'));
    if (Number.isInteger(raw) && raw >= 1 && raw <= totalSteps) {
      setStepIndex(raw - 1);
    }
  }, [totalSteps]);

  // Keep ?step=N in sync via replaceState
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('step', String(stepIndex + 1));
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  }, [stepIndex]);

  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex === totalSteps - 1;
  const currentStep = deck.steps[stepIndex];
  const progressPercent = ((stepIndex + 1) / totalSteps) * 100;

  const handleBack = useCallback(() => {
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleComplete = useCallback(() => {
    try {
      window.localStorage.setItem(`pfs-completed:${deck.slug}`, 'true');
    } catch {
      // ignore storage quota errors
    }
    setCompleted(true);
    if (backHref) {
      router.push(backHref);
    }
  }, [backHref, deck.slug, router]);

  const handleNext = useCallback(() => {
    if (!canProceed) return;
    if (isLastStep) {
      handleComplete();
      return;
    }
    setStepIndex((prev) => Math.min(totalSteps - 1, prev + 1));
  }, [canProceed, handleComplete, isLastStep, totalSteps]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          target.isContentEditable
        ) {
          return;
        }
      }

      if (e.key === 'ArrowLeft') {
        if (!isFirstStep) {
          e.preventDefault();
          handleBack();
        }
      } else if (e.key === 'ArrowRight') {
        if (canProceed) {
          e.preventDefault();
          handleNext();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canProceed, handleBack, handleNext, isFirstStep]);

  const exitHref = backHref || '/courses';

  return (
    <div className="flex min-h-dvh flex-col overflow-x-hidden bg-fd-background text-fd-foreground">
      {/* Slim Sticky Top Bar */}
      <header className="sticky top-0 z-30 h-14 border-b border-fd-border bg-fd-background/95 backdrop-blur">
        <div className="mx-auto flex h-full w-full max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href={exitHref}
            aria-label="Exit lesson"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </Link>

          <div className="flex flex-1 items-center justify-center px-1 sm:px-4">
            <Progress value={progressPercent} className="max-w-md" />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="font-mono text-xs font-medium tabular-nums text-fd-muted-foreground">
              {stepIndex + 1} / {totalSteps}
            </span>
            <Badge variant="outline" className="hidden sm:inline-flex">
              {STEP_BADGE_LABELS[currentStep.type]}
            </Badge>
          </div>
        </div>
      </header>

      {/* Centered Single-Focus Viewport */}
      <main className="flex-1 overflow-y-auto">
        <div
          key={currentStep.id}
          className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-10 animate-[fadeIn_160ms_ease-out]"
        >
          <div className="mb-3 flex items-center justify-between sm:hidden">
            <Badge variant="outline">{STEP_BADGE_LABELS[currentStep.type]}</Badge>
            <span className="font-mono text-[11px] text-fd-muted-foreground">
              ~{deck.estimatedMinutes} min
            </span>
          </div>
          <StepFallbackPreview step={currentStep} />
        </div>
      </main>

      {/* Sticky Bottom Action Bar */}
      <footer className="sticky bottom-0 z-30 border-t border-fd-border bg-fd-background/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Button variant="outline" onClick={handleBack} disabled={isFirstStep}>
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
            Back
          </Button>

          <Button onClick={handleNext} disabled={!canProceed}>
            {isLastStep ? (completed ? 'Completed' : 'Complete Lesson') : 'Next'}
            {!isLastStep && (
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            )}
          </Button>
        </div>
      </footer>
    </div>
  );
}
