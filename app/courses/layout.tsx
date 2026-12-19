import { coursesSource } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { baseOptions } from '@/lib/layout.shared';

type PageTreeRoot = ReturnType<typeof coursesSource.getPageTree>;
type PageTreeNode = PageTreeRoot['children'][number];

function flattenLessonFolders(nodes: PageTreeNode[]): PageTreeNode[] {
  return nodes.map((node) => {
    if (node.type !== 'folder') return node;

    const children = flattenLessonFolders(node.children);
    if (
      children.length === 1 &&
      children[0].type === 'page' &&
      children[0].url.endsWith('/lesson')
    ) {
      return {
        ...children[0],
        url: children[0].url.slice(0, -'/lesson'.length),
      };
    }

    return {
      ...node,
      children,
    };
  });
}

export default function Layout({ children }: LayoutProps<'/courses'>) {
  const rawTree = coursesSource.getPageTree();
  const tree: PageTreeRoot = {
    ...rawTree,
    children: flattenLessonFolders(rawTree.children),
  };

  return (
    <DocsLayout tree={tree} {...baseOptions()}>
      {children}
    </DocsLayout>
  );
}
