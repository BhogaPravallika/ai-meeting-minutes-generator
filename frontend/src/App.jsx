import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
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
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title={getPageTitle(location.pathname)} />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

const HomeRedirect = () => {
  const { user } = useAuth();
  return <Navigate to={user ? '/dashboard' : '/login'} replace />;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<HomeRedirect />} />

            {/* Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            {/* Protected Workspace Routes */}
            <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout><Dashboard /></DashboardLayout></ProtectedRoute>} />
            <Route path="/upload" element={<ProtectedRoute><DashboardLayout><UploadMeeting /></DashboardLayout></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute><DashboardLayout><MeetingHistory /></DashboardLayout></ProtectedRoute>} />
            <Route path="/minutes" element={<ProtectedRoute><DashboardLayout><MeetingMinutes /></DashboardLayout></ProtectedRoute>} />
            <Route path="/actions" element={<ProtectedRoute><DashboardLayout><ActionTracker /></DashboardLayout></ProtectedRoute>} />
            <Route path="/missing-info" element={<ProtectedRoute><DashboardLayout><MissingInfo /></DashboardLayout></ProtectedRoute>} />
            <Route path="/decision-impact" element={<ProtectedRoute><DashboardLayout><DecisionImpact /></DashboardLayout></ProtectedRoute>} />
            <Route path="/chat" element={<ProtectedRoute><DashboardLayout><AIQnA /></DashboardLayout></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><DashboardLayout><Settings /></DashboardLayout></ProtectedRoute>} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
