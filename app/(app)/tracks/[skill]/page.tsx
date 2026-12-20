import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default async function TrackSkillPage({
  params,
}: {
  params: Promise<{ skill: string }>;
}) {
  const { skill } = await params;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl capitalize">
            {skill.replace(/-/g, ' ')}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track progression view coming in the next step.
          </p>
        </div>
        <Link href="/dashboard">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Back to Overview
          </Button>
        </Link>
      </div>

      <Card className="p-5">
        <CardContent className="p-0 text-sm text-muted-foreground">
          Selected track: <span className="font-mono text-foreground">{skill}</span>
        </CardContent>
      </Card>
    </div>
  );
}
