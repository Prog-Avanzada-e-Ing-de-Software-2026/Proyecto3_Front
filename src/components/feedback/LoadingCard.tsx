import { LoaderCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card } from '../ui/Card';

interface LoadingCardProps {
  message: string;
  children?: ReactNode;
}

export function LoadingCard({ message, children }: LoadingCardProps) {
  return (
    <Card className="w-full max-w-sm items-center px-6 py-7 text-center">
      {children}
      <output className="flex items-center gap-3 text-sm text-muted">
        <LoaderCircle
          aria-hidden="true"
          className="size-5 shrink-0 text-lime-accent motion-safe:animate-spin"
        />
        <span>{message}</span>
      </output>
    </Card>
  );
}
