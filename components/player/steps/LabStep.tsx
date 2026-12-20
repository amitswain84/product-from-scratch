'use client';

import type { LabStep as LabStepData } from '@/lib/lesson-steps';
import { InteractiveFlowCanvas } from '@/components/lesson/InteractiveFlowCanvas';

export function LabStep({ step }: { step: LabStepData }) {
  return (
    <div className="w-full overflow-hidden rounded-xl [&_.react-flow]:!h-[420px] sm:[&_.react-flow]:!h-[480px]">
      <InteractiveFlowCanvas config={step.simConfig} />
    </div>
  );
}
