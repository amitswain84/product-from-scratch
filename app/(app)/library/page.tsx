import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata = {
  title: 'Library | Product From Scratch',
};

export default function LibraryPage() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader className="space-y-2">
        <CardTitle className="text-2xl font-bold tracking-tight">
          Library
        </CardTitle>
        <p className="text-sm leading-relaxed text-fd-muted-foreground">
          Cheatsheets, templates, and saved references coming in Step 5.
        </p>
      </CardHeader>
      <CardContent className="font-mono text-xs text-fd-muted-foreground">
        Local-first · Bookmarks &amp; Markdown exports
      </CardContent>
    </Card>
  );
}
