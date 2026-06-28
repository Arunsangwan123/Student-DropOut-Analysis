import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ErrorBoundary } from './components/ErrorBoundary';

// Layouts
import DashboardLayout from './components/layout/DashboardLayout';

// Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import Dashboard from './pages/dashboard/Dashboard';
import Students from './pages/students/Students';
import Attendance from './pages/attendance/Attendance';
import Academic from './pages/academic/Academic';
import Predictions from './pages/predictions/Predictions';
import Counseling from './pages/counseling/Counseling';
import Reports from './pages/reports/Reports';
import Notifications from './pages/notifications/Notifications';
import Admin from './pages/admin/Admin';
import UserManagement from './pages/admin/UserManagement';

const LoadingScreen = () => (
  <div className="min-h-screen bg-gradient-to-br from-primary-900 to-accent-900 flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 rounded-full border-4 border-white/20 border-t-white animate-spin" />
      <p className="text-white/60 text-sm">Loading...</p>
    </div>
  </div>
);

const ProtectedRoute = ({ children, roles }) => {
  const { isAuthenticated, user, loading } = useAuth();
  
  if (loading) return <LoadingScreen />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/dashboard" replace />;
  
  return children;
};

const Placeholder = ({ title }) => (
  <div className="p-6">
    <h1 className="text-2xl font-bold dark:text-white mb-4">{title}</h1>
    <p className="dark:text-gray-400">This module is under development.</p>
  </div>
);

function AppRoutes() {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Protected Dashboard Routes */}
      <Route path="/" element={
        <ProtectedRoute>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        
        {/* Shared Routes */}
        <Route path="students" element={<Students />} />
        <Route path="predictions" element={<Predictions />} />
        <Route path="reports" element={<Reports />} />
        <Route path="notifications" element={<Notifications />} />

        {/* Teacher & Admin Routes */}
        <Route path="attendance" element={
          <ProtectedRoute roles={['admin', 'teacher']}>
            <Attendance />
          </ProtectedRoute>
        } />
        <Route path="academic" element={
          <ProtectedRoute roles={['admin', 'teacher']}>
            <Academic />
          </ProtectedRoute>
        } />

        {/* Counselor & Admin Routes */}
        <Route path="counseling" element={
          <ProtectedRoute roles={['admin', 'counselor']}>
            <Counseling />
          </ProtectedRoute>
        } />
        <Route path="interventions" element={
          <ProtectedRoute roles={['admin', 'counselor']}>
            <Placeholder title="Interventions" />
          </ProtectedRoute>
        } />
        <Route path="follow-ups" element={
          <ProtectedRoute roles={['admin', 'counselor']}>
            <Placeholder title="Follow-Ups" />
          </ProtectedRoute>
        } />
        
        {/* Admin Only Routes */}
        <Route path="analytics" element={
          <ProtectedRoute roles={['admin']}>
            <Placeholder title="Analytics" />
          </ProtectedRoute>
        } />
        <Route path="admin" element={
          <ProtectedRoute roles={['admin']}>
            <Admin />
          </ProtectedRoute>
        } />
        <Route path="register" element={
          <ProtectedRoute roles={['admin']}>
            <Register />
          </ProtectedRoute>
        } />
        <Route path="admin/teachers" element={
          <ProtectedRoute roles={['admin']}>
            <UserManagement title="Manage Teachers" roleFilter="teacher" />
          </ProtectedRoute>
        } />
        <Route path="admin/counselors" element={
          <ProtectedRoute roles={['admin']}>
            <UserManagement title="Manage Counselors" roleFilter="counselor" />
          </ProtectedRoute>
        } />
        <Route path="admin/settings" element={
          <ProtectedRoute roles={['admin']}>
            <Placeholder title="System Settings" />
          </ProtectedRoute>
        } />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
            <Toaster 
              position="top-right"
              toastOptions={{
                className: 'glass-light dark:glass !rounded-2xl !text-sm font-medium dark:!text-white',
                duration: 4000,
              }}
            />
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
