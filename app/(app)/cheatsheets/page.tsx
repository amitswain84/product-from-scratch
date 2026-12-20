import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function CheatsheetsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Saved Cheatsheets & Artifacts</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-fd-muted-foreground">
        Cheatsheet library coming in APP-06.
      </CardContent>
    </Card>
  );
}
