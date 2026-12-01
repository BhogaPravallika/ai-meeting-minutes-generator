
import React, { useEffect, useState } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation
} from 'react-router-dom';

import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';

import Dashboard from './pages/Dashboard';
import UploadMeeting from './pages/UploadMeeting';
import MeetingHistory from './pages/MeetingHistory';
import MeetingMinutes from './pages/MeetingMinutes';
import ActionTracker from './pages/ActionTracker';
import MissingInfo from './pages/MissingInfo';
import DecisionImpact from './pages/DecisionImpact';
import AIQnA from './pages/AIQnA';
import Settings from './pages/Settings';

const DashboardLayout = ({ children }) => {
  const location = useLocation();

  // Mobile menu is CLOSED by default.
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close the mobile menu whenever the user changes pages.
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const getPageTitle = (path) => {
    switch (path) {
      case '/dashboard': return 'Executive Dashboard';
      case '/upload': return 'Upload Meeting Audio';
      case '/history': return 'Meeting History & Reports';
      case '/minutes': return 'Meeting Minutes Generator';
      case '/actions': return 'AI Action Item Tracker';
      case '/missing-info': return 'AI Missing Information Detector';
      case '/decision-impact': return 'AI Decision Impact Analyzer';
      case '/chat': return 'AI Meeting Q&A (RAG Engine)';
      case '/settings': return 'Account Settings & AI Setup';
      default: return 'AI Meeting Minutes Generator';
    }
  };

  return (
    <div className="flex min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">

      {/* Desktop Sidebar: Only visible from 768px onwards */}
      <aside className="hidden md:flex shrink-0">
        <Sidebar />
      </aside>

      {/* Mobile Sidebar: Rendered ONLY after clicking hamburger */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-[100] md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          {/* Background Overlay */}
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 w-full h-full bg-black/50"
          />

          {/* Mobile Sidebar */}
          <div className="absolute inset-y-0 left-0 z-10 h-full w-72 max-w-[85vw] overflow-y-auto shadow-2xl">
            <Sidebar
              onNavigate={() => setMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 w-full flex-1 flex-col">

        <Navbar
          title={getPageTitle(location.pathname)}
          onMenuClick={() => setMobileMenuOpen(true)}
        />

        <main className="min-w-0 w-full flex-1 overflow-x-hidden overflow-y-auto">
          {children}
        </main>

      </div>
    </div>
  );
};

const HomeRedirect = () => {
  const { user } = useAuth();

  return (
    <Navigate
      to={user ? '/dashboard' : '/login'}
      replace
    />
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>

            {/* Home */}
            <Route
              path="/"
              element={<HomeRedirect />}
            />

            {/* Authentication Routes */}
            <Route
              path="/login"
              element={<Login />}
            />

            <Route
              path="/register"
              element={<Register />}
            />

            <Route
              path="/forgot-password"
              element={<ForgotPassword />}
            />

            {/* Protected Workspace Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <Dashboard />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/upload"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <UploadMeeting />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/history"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <MeetingHistory />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/minutes"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <MeetingMinutes />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/actions"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <ActionTracker />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/missing-info"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <MissingInfo />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/decision-impact"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <DecisionImpact />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/chat"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <AIQnA />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <Settings />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* Fallback Route */}
            <Route
              path="*"
              element={<Navigate to="/dashboard" replace />}
            />

          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
