import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata = {
  title: 'Dashboard | Product From Scratch',
};

export default function DashboardPage() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader className="space-y-2">
        <CardTitle className="text-2xl font-bold tracking-tight">
          Dashboard
        </CardTitle>
        <p className="text-sm leading-relaxed text-fd-muted-foreground">
          UI shell ready — App navigation, Track cards, and Lesson Player next
        </p>
      </CardHeader>
      <CardContent>
        <Link href="/">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
