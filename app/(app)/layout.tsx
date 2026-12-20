import type { ReactNode } from 'react';
import { AppShell } from '@/components/shell/AppShell';
import { getSearchIndex } from '@/lib/curriculum-index';

export default function AppGroupLayout({ children }: { children: ReactNode }) {
  const searchItems = getSearchIndex();
  return <AppShell searchItems={searchItems}>{children}</AppShell>;
}
