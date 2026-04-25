import { Button } from "@/components/ui/Button";

export const ErrorState = ({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) => (
  <div className="rounded-3xl border border-red-100 bg-red-50 p-6 text-red-700">
    <p className="font-semibold">Something needs attention</p>
    <p className="mt-2 text-sm">{message}</p>
    {onRetry ? (
      <Button className="mt-4" variant="secondary" onClick={onRetry}>
        Retry
      </Button>
    ) : null}
  </div>
);
