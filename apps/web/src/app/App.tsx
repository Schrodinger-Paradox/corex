import { AuthProvider } from '../lib/auth-context.tsx';
import AppRouter from '../routes/AppRouter.tsx';

export default function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
}
