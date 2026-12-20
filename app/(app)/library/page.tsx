import { Card, CardContent } from '@/components/ui/card';

export const metadata = {
  title: 'Library | Product From Scratch',
};

export default function LibraryPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-5">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Library</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Cheatsheets, templates, and saved references.
        </p>
      </div>
      <Card className="p-5">
        <CardContent className="p-0 text-sm text-muted-foreground">
          Cheatsheet &amp; Artifact library coming in Step 5.
        </CardContent>
      </Card>
    </div>
  );
}
