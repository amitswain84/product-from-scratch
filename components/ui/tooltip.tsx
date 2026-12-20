'use client';

import * as React from 'react';

export function Tooltip({
  label,
  enabled = true,
  children,
}: {
  label: string;
  enabled?: boolean;
  children: React.ReactNode;
}) {
  if (!enabled) return <>{children}</>;

  return (
    <div className="group relative flex items-center">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute left-full z-50 ml-2 hidden whitespace-nowrap rounded-md border border-fd-border bg-fd-popover px-2 py-1 font-mono text-[11px] font-medium text-fd-popover-foreground shadow-md group-hover:block"
      >
        {label}
      </span>
    </div>
  );
}
