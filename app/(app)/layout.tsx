import type { ReactNode } from 'react';
import { AppShell } from '@/components/shell/AppShell';
import { getSearchIndex } from '@/lib/curriculum-index';
import { getDashboardData } from '@/lib/dashboard-data';

export default function AppGroupLayout({ children }: { children: ReactNode }) {
  const searchItems = getSearchIndex();
  const { tracks } = getDashboardData();
  const trackCounts = Object.fromEntries(
    tracks.map((t) => [t.slug, { generated: t.generatedCount, total: t.totalCount }])
  );

  return (
    <AppShell searchItems={searchItems} trackCounts={trackCounts}>
      {children}
    </AppShell>
  );
}
