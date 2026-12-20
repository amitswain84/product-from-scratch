import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ProgressPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Progress</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-fd-muted-foreground">
        Progress dashboard coming in APP-06.
      </CardContent>
    </Card>
  );
}
