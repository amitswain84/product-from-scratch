import { Card, CardContent } from '@/components/ui/card';

export const metadata = {
  title: 'Tracks | Product From Scratch',
};

export default function TracksPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-5">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Tracks</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          S1 – S8 · Product Foundations to AI-Native Execution
        </p>
      </div>
      <Card className="p-5">
        <CardContent className="p-0 text-sm text-muted-foreground">
          Full interactive Track Explorer coming next.
        </CardContent>
      </Card>
    </div>
  );
}
