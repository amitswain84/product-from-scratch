'use client';

import type { CapstoneStep as CapstoneStepData } from '@/lib/lesson-steps';
import { CapstoneCard } from '@/components/lesson/CapstoneCard';

export function CapstoneStep({ step, slug }: { step: CapstoneStepData; slug: string }) {
  return (
    <div className="w-full overflow-hidden">
      <CapstoneCard markdown={step.markdown} slug={slug} />
    </div>
  );
}
