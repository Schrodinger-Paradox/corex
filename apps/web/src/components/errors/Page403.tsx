import { ShieldOff } from 'lucide-react';

export default function Page403() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-muted p-4">
      <div className="text-center max-w-sm">
        <ShieldOff className="w-16 h-16 text-primary mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-gray-900 mb-2">403</h1>
        <p className="font-semibold text-gray-700 mb-1">Access denied</p>
        <p className="text-sm text-gray-500 mb-6">
          You do not have permission to view this page. If you believe this is an error,
          contact your administrator.
        </p>
        <a href="/" className="btn-primary">Go to home</a>
      </div>
    </div>
  );
}
