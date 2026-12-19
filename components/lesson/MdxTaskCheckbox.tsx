'use client';

import { useEffect, useId, useState, type InputHTMLAttributes } from 'react';
import { usePathname } from 'next/navigation';

export function MdxTaskCheckbox(props: InputHTMLAttributes<HTMLInputElement>) {
  const pathname = usePathname();
  const id = useId();
  const storageKey = `pfs:mdx-check:${pathname}:${id}`;

  const [checked, setChecked] = useState(Boolean(props.defaultChecked));
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved !== null) {
        setChecked(saved === 'true');
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, [storageKey]);

  if (props.type !== 'checkbox') {
    return <input {...props} />;
  }

  return (
    <input
      {...props}
      type="checkbox"
      disabled={false}
      checked={hydrated ? checked : Boolean(props.defaultChecked)}
      onChange={(e) => {
        const next = e.target.checked;
        setChecked(next);
        try {
          window.localStorage.setItem(storageKey, String(next));
        } catch {
          // ignore storage errors
        }
      }}
      className="mr-2 inline-block h-4 w-4 cursor-pointer align-middle accent-fd-foreground"
    />
  );
}
