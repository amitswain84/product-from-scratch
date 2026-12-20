'use client';

import type { CaseStudyStep as CaseStudyStepData } from '@/lib/lesson-steps';
import { CaseStudyCard } from '@/components/lesson/CaseStudyCard';

export function CaseStudyStep({ step, slug }: { step: CaseStudyStepData; slug: string }) {
  return (
    <div className="w-full overflow-hidden">
      <CaseStudyCard markdown={step.markdown} slug={slug} />
    </div>
  );
}
