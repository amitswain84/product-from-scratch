import * as React from 'react';

export interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical';
}

export function Separator({
  className = '',
  orientation = 'horizontal',
  ...props
}: SeparatorProps) {
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      className={[
        'shrink-0 bg-fd-border',
        orientation === 'horizontal' ? 'h-px w-full' : 'h-full w-px',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    />
  );
}
