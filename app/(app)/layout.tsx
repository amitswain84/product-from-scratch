import type { ReactNode } from 'react';
import { AppShell } from '@/components/app/AppShell';
import { getSearchIndex } from '@/lib/search-index';

export default function AppGroupLayout({ children }: { children: ReactNode }) {
  const searchItems = getSearchIndex();
  return <AppShell searchItems={searchItems}>{children}</AppShell>;
}
