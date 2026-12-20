'use client';

import * as React from 'react';

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number;
}

export const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ className = '', value = 0, ...props }, ref) => {
    const clamped = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
    return (
      <div
        ref={ref}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clamped)}
        className={[
          'relative h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      >
        <div
          className="h-full bg-zinc-900 transition-all duration-300 ease-out dark:bg-zinc-100"
          style={{ width: `${clamped}%` }}
        />
      </div>
    );
  }
);
Progress.displayName = 'Progress';
