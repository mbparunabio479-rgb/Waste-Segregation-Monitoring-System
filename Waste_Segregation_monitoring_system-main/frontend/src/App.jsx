import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Spin } from 'antd';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AuthPage from './pages/AuthPage';
import LandingPage from './pages/LandingPage';
import CitizenDashboard from './pages/CitizenDashboard';
import WorkerDashboard from './pages/WorkerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import CitizenLayout from './layouts/CitizenLayout';
import WorkerLayout from './layouts/WorkerLayout';
import AdminLayout from './layouts/AdminLayout';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
      <Spin size="large" tip="Loading..." />
    </div>;
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={user ? <Navigate to={`/${user.role}/dashboard`} replace /> : <LandingPage />} />
      <Route path="/auth" element={user ? <Navigate to={`/${user.role}/dashboard`} replace /> : <AuthPage />} />

      {/* Citizen Routes */}
      <Route
        path="/citizen/*"
        element={
          <ProtectedRoute role="citizen">
            <CitizenLayout>
              <Routes>
                <Route path="dashboard" element={<CitizenDashboard />} />
                <Route path="*" element={<Navigate to="/citizen/dashboard" replace />} />
              </Routes>
            </CitizenLayout>
          </ProtectedRoute>
        }
      />

      {/* Worker Routes */}
      <Route
        path="/worker/*"
        element={
          <ProtectedRoute role="worker">
            <WorkerLayout>
              <Routes>
                <Route path="dashboard" element={<WorkerDashboard />} />
                <Route path="*" element={<Navigate to="/worker/dashboard" replace />} />
              </Routes>
            </WorkerLayout>
          </ProtectedRoute>
        }
      />

      {/* Admin Routes */}
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute role="admin">
            <AdminLayout>
              <Routes>
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
              </Routes>
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* Catch All */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}