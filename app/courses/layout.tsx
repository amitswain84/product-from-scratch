import { coursesSource } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions } from '@/lib/layout.shared';

export default function Layout({ children }: LayoutProps<'/courses'>) {
  return (
    <DocsLayout tree={coursesSource.getPageTree()} {...baseOptions()}>
      {children}
    </DocsLayout>
  );
}
