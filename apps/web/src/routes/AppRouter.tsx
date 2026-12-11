import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../lib/auth-context.tsx';
import { getHomeForRoles } from './roleRoutes.ts';
import ProtectedRoute from './ProtectedRoute.tsx';

// Auth pages
import LoginPage          from '../features/auth/LoginPage.tsx';
import FirstLoginPage     from '../features/auth/FirstLoginPage.tsx';
import ForgotPasswordPage from '../features/auth/ForgotPasswordPage.tsx';
import WelcomePage        from '../features/welcome/WelcomePage.tsx';

// Error pages
import Page403 from '../components/errors/Page403.tsx';
import Page404 from '../components/errors/Page404.tsx';
import Page500 from '../components/errors/Page500.tsx';

// Dashboard placeholders (Phase 1 stubs)
import DashboardShell from '../components/layout/DashboardShell.tsx';

function HomeRedirect() {
  const { user, isLoading } = useAuth();
  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-[#0d3f52]">
      <div className="w-8 h-8 rounded-full border-4 border-white/30 border-t-white animate-spin" />
    </div>
  );
  if (!user) return <Navigate to="/welcome" replace />;
  return <Navigate to={getHomeForRoles(user.roles)} replace />;
}

export default function AppRouter() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/welcome"         element={<WelcomePage />} />
      <Route path="/login"           element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/403"             element={<Page403 />} />
      <Route path="/404"             element={<Page404 />} />
      <Route path="/500"             element={<Page500 />} />

      {/* First-login (requires auth) */}
      <Route element={<ProtectedRoute />}>
        <Route path="/first-login" element={<FirstLoginPage />} />
      </Route>

      {/* Role-protected shells */}
      <Route element={<ProtectedRoute roles={['SA']} />}>
        <Route path="/admin/*" element={<DashboardShell role="SA" />} />
      </Route>
      <Route element={<ProtectedRoute roles={['CA']} />}>
        <Route path="/campus/*" element={<DashboardShell role="CA" />} />
      </Route>
      <Route element={<ProtectedRoute roles={['HOD']} />}>
        <Route path="/hod/*" element={<DashboardShell role="HOD" />} />
      </Route>
      <Route element={<ProtectedRoute roles={['FAC']} />}>
        <Route path="/faculty/*" element={<DashboardShell role="FAC" />} />
      </Route>
      <Route element={<ProtectedRoute roles={['STU']} />}>
        <Route path="/student/*" element={<DashboardShell role="STU" />} />
      </Route>
      <Route element={<ProtectedRoute roles={['SEC']} />}>
        <Route path="/security/*" element={<DashboardShell role="SEC" />} />
      </Route>
      <Route element={<ProtectedRoute roles={['MNT']} />}>
        <Route path="/maintenance/*" element={<DashboardShell role="MNT" />} />
      </Route>
      <Route element={<ProtectedRoute roles={['EC']} />}>
        <Route path="/events/coordinator/*" element={<DashboardShell role="EC" />} />
      </Route>
      <Route element={<ProtectedRoute roles={['WRD']} />}>
        <Route path="/warden/*" element={<DashboardShell role="WRD" />} />
      </Route>

      {/* Root redirect */}
      <Route path="/" element={<HomeRedirect />} />
      <Route path="*" element={<Page404 />} />
    </Routes>
  );
}
