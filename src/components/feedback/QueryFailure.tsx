import { CircleAlert } from 'lucide-react';
import { Alert } from '../ui/Alert';
import { Button } from '../ui/Button';

interface QueryFailureProps {
  message: string;
  onRetry?: () => void;
}

export function QueryFailure({ message, onRetry }: QueryFailureProps) {
  return (
    <Alert className="flex flex-wrap items-center justify-between gap-3">
      <CircleAlert aria-hidden="true" className="text-red-300" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>{message}</p>
        {onRetry && (
          <Button variant="outline" onClick={onRetry}>
            Reintentar
          </Button>
        )}
      </div>
    </Alert>
  );
}
