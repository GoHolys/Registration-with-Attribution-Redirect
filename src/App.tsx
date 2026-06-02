import type { ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './features/auth/AuthContext';
import { ModalProvider } from './features/modals/ModalProvider';
import { ToastProvider } from './features/toast/ToastProvider';
import { useAttributionCapture } from './hooks/useAttributionCapture';
import { AccountPage } from './pages/AccountPage';
import { HomePage } from './pages/HomePage';
import { Layout } from './pages/Layout';
import { RegisterPage } from './pages/RegisterPage';

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <ModalProvider>
          <AttributionCapture />
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/account"
                element={
                  <ProtectedRoute>
                    <AccountPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </ModalProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

function AttributionCapture() {
  const { isAuthenticated } = useAuth();
  useAttributionCapture({ isRegistered: isAuthenticated });
  return null;
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to={{ pathname: '/register', search: location.search }}
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return children;
}
