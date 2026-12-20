'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { LessonStep, ParsedLessonDeck } from '@/lib/lesson-steps';
import { useProgress } from '@/lib/progress-store';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { HookStep } from '@/components/player/steps/HookStep';
import { ConceptStep } from '@/components/player/steps/ConceptStep';
import { LabStep } from '@/components/player/steps/LabStep';
import { CaseStudyStep } from '@/components/player/steps/CaseStudyStep';
import { CapstoneStep } from '@/components/player/steps/CapstoneStep';
import { QuizStep } from '@/components/player/steps/QuizStep';
import {
  WrapUpStep,
  type CompletionFeedback,
} from '@/components/player/steps/WrapUpStep';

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

export function LessonPlayer({ deck, backHref }: LessonPlayerProps) {
  const router = useRouter();
  const totalSteps = Math.max(1, deck.steps.length);
  const [stepIndex, setStepIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [canProceed, setCanProceed] = useState(true);
  const [completionFeedback, setCompletionFeedback] =
    useState<CompletionFeedback | null>(null);

  const {
    progress,
    hydrated,
    markStepComplete,
    completeLesson,
    toggleBookmark,
  } = useProgress();

  // Sync initial step from ?step=N (1-indexed) on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const raw = Number(params.get('step'));
    if (Number.isInteger(raw) && raw >= 1 && raw <= totalSteps) {
      setStepIndex(raw - 1);
    }
  }, [totalSteps]);

  const currentStep = deck.steps[stepIndex];

  // Reset canProceed cleanly when switching steps (QuizStep locks until answered)
  useEffect(() => {
    if (currentStep.type === 'quiz') {
      setCanProceed(quizAnswers[currentStep.id] !== undefined);
    } else {
      setCanProceed(true);
    }
  }, [currentStep, quizAnswers]);

  // Keep ?step=N in sync via replaceState
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('step', String(stepIndex + 1));
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  }, [stepIndex]);

  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex === totalSteps - 1;
  const progressPercent = ((stepIndex + 1) / totalSteps) * 100;
  const exitHref = backHref || '/learn';

  const handleBack = useCallback(() => {
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleComplete = useCallback(() => {
    if (completionFeedback) {
      router.push(exitHref);
      return;
    }
    markStepComplete(deck.id, currentStep.id);
    const res = completeLesson(deck.id, deck.itemType);
    setCompletionFeedback({
      xpAwarded: res.xpAwarded,
      totalXp: res.state.xp,
      streakCount: res.state.streakCount,
      alreadyCompleted: res.alreadyCompleted,
    });
  }, [
    completeLesson,
    completionFeedback,
    currentStep.id,
    deck.id,
    deck.itemType,
    exitHref,
    markStepComplete,
    router,
  ]);

  const handleNext = useCallback(() => {
    if (!canProceed) return;
    if (isLastStep) {
      handleComplete();
      return;
    }
    markStepComplete(deck.id, currentStep.id);
    setStepIndex((prev) => Math.min(totalSteps - 1, prev + 1));
  }, [
    canProceed,
    currentStep.id,
    deck.id,
    handleComplete,
    isLastStep,
    markStepComplete,
    totalSteps,
  ]);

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

  const handleSelectQuizOption = useCallback((stepId: string, optionIndex: number) => {
    setQuizAnswers((prev) => ({ ...prev, [stepId]: optionIndex }));
  }, []);

  const renderStepContent = () => {
    switch (currentStep.type) {
      case 'hook':
        return (
          <HookStep
            step={currentStep}
            level={deck.level}
            skillId={deck.skillId}
            estimatedMinutes={deck.estimatedMinutes}
          />
        );
      case 'concept':
        return <ConceptStep step={currentStep} />;
      case 'lab':
        return <LabStep step={currentStep} />;
      case 'case_study':
        return <CaseStudyStep step={currentStep} slug={deck.slug} />;
      case 'capstone':
        return <CapstoneStep step={currentStep} slug={deck.slug} />;
      case 'quiz':
        return (
          <QuizStep
            step={currentStep}
            selectedOptionIndex={quizAnswers[currentStep.id] ?? null}
            onSelectOption={(idx) => handleSelectQuizOption(currentStep.id, idx)}
            onCanProceedChange={setCanProceed}
          />
        );
      case 'wrap_up':
        return (
          <WrapUpStep
            step={currentStep}
            slug={deck.slug}
            itemType={deck.itemType}
            hydrated={hydrated}
            isCompleted={Boolean(progress.completedLessons[deck.id])}
            isBookmarked={progress.bookmarks.includes(deck.id)}
            xp={progress.xp}
            streakCount={progress.streakCount}
            completionFeedback={completionFeedback}
            onToggleBookmark={() => toggleBookmark(deck.id)}
          />
        );
    }
  };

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
          {renderStepContent()}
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
            {isLastStep
              ? completionFeedback
                ? 'Done'
                : 'Complete Lesson'
              : 'Next'}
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
