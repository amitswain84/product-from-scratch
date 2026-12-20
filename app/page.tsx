import Link from 'next/link';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Product From Scratch — Interactive PM & Design Learning',
  description:
    'Open-source, failure-first micro-learning platform for Product Managers and Product Designers.',
};

export default function HomePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-fd-background px-4 py-16 text-fd-foreground">
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        <Badge variant="outline" className="mb-6">
          Open Source · MIT
        </Badge>

        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
          Product From Scratch
        </h1>

        <p className="mt-4 max-w-xl text-sm leading-relaxed text-fd-muted-foreground sm:text-base">
          Learn Product Management and Product Design through failure-first
          interactive lessons, real-world case studies, and zero textbook fluff.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/dashboard">
            <Button>
              Start Learning
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>

          <a
            href="https://github.com/amitswain84/product-from-scratch"
            target="_blank"
            rel="noreferrer"
          >
            <Button variant="outline">
              <ExternalLink className="h-4 w-4" />
              GitHub
            </Button>
          </a>
        </div>
      </div>
    </main>
  );
}
