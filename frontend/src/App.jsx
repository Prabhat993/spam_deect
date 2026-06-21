import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthGuard from './components/AuthGuard';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Emails from './pages/Emails';
import EmailDetail from './pages/EmailDetail';
import EmailForm from './pages/EmailForm';

function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">{children}</main>
    </div>
  );
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route path="/login" element={
        <PublicRoute><Login /></PublicRoute>
      } />
      <Route path="/register" element={
        <PublicRoute><Register /></PublicRoute>
      } />

      <Route path="/dashboard" element={
        <AuthGuard>
          <AppLayout><Dashboard /></AppLayout>
        </AuthGuard>
      } />
      <Route path="/emails" element={
        <AuthGuard>
          <AppLayout><Emails /></AppLayout>
        </AuthGuard>
      } />
      <Route path="/emails/new" element={
        <AuthGuard>
          <AppLayout><EmailForm /></AppLayout>
        </AuthGuard>
      } />
      <Route path="/emails/:id" element={
        <AuthGuard>
          <AppLayout><EmailDetail /></AppLayout>
        </AuthGuard>
      } />
      <Route path="/emails/:id/edit" element={
        <AuthGuard>
          <AppLayout><EmailForm /></AppLayout>
        </AuthGuard>
      } />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1a2438',
            color: '#f0f4ff',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '10px',
            fontFamily: 'Inter, sans-serif',
            fontSize: '0.9rem',
          },
          success: { iconTheme: { primary: '#10b981', secondary: '#1a2438' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#1a2438' } },
        }}
      />
    </AuthProvider>
  );
}
