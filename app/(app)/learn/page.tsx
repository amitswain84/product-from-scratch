import Link from 'next/link';
import { getSearchIndex } from '@/lib/search-index';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function LearnPathPage() {
  const ready = getSearchIndex().filter((i) => i.status === 'ready');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Learn Path</h1>
        <p className="mt-1 text-sm text-fd-muted-foreground">
          Interactive micro-step lessons and case studies.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {ready.map((item) => (
          <Link key={item.id} href={item.href} className="block">
            <Card className="h-full transition-colors hover:border-zinc-500">
              <CardHeader className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="secondary">{item.type.replace('_', ' ')}</Badge>
                  <span className="font-mono text-[11px] text-fd-muted-foreground">
                    {item.id}
                  </span>
                </div>
                <CardTitle className="text-lg">{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-mono text-xs text-fd-muted-foreground">
                  {item.skillTitle} · {item.level}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
