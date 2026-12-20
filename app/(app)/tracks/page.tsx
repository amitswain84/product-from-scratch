import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata = {
  title: 'Tracks | Product From Scratch',
};

export default function TracksPage() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader className="space-y-2">
        <CardTitle className="text-2xl font-bold tracking-tight">
          Tracks
        </CardTitle>
        <p className="text-sm leading-relaxed text-fd-muted-foreground">
          Skill tracks and visual learning paths coming in Step 3.
        </p>
      </CardHeader>
      <CardContent className="font-mono text-xs text-fd-muted-foreground">
        S1 – S8 · Product Foundations to AI-Native Execution
      </CardContent>
    </Card>
  );
}
