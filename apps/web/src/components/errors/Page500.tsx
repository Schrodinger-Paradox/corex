import { ServerCrash } from 'lucide-react';

export default function Page500() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-muted p-4">
      <div className="text-center max-w-sm">
        <ServerCrash className="w-16 h-16 text-status-error mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-gray-900 mb-2">500</h1>
        <p className="font-semibold text-gray-700 mb-1">Something went wrong</p>
        <p className="text-sm text-gray-500 mb-6">
          An unexpected error occurred. The team has been notified. Please try again in a few minutes.
        </p>
        <a href="/" className="btn-primary">Go to home</a>
      </div>
    </div>
  );
}
