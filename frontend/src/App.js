import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Services from './pages/Services';
import ServiceDetail from './pages/ServiceDetail';
import Portfolio from './pages/Portfolio';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminProjects from './pages/admin/Projects';
import AdminMessages from './pages/admin/Messages';
import TeamDashboard from './pages/team/Dashboard';
import TeamProjects from './pages/team/Projects';
import TeamMessages from './pages/team/Messages';
import ClientDashboard from './pages/client/Dashboard';
import ClientProjects from './pages/client/Projects';
import ClientMessages from './pages/client/Messages';
import ClientServices from './pages/client/Services';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-nova-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Layout><Home /></Layout>} />
      <Route path="/services" element={<Layout><Services /></Layout>} />
      <Route path="/services/:slug" element={<Layout><ServiceDetail /></Layout>} />
      <Route path="/portfolio" element={<Layout><Portfolio /></Layout>} />
      <Route path="/about" element={<Layout><About /></Layout>} />
      <Route path="/contact" element={<Layout><Contact /></Layout>} />
      <Route path="/login" element={<Layout><Login /></Layout>} />
      <Route path="/register" element={<Layout><Register /></Layout>} />

      {/* Admin Routes */}
      <Route path="/admin/dashboard" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminDashboard />
        </ProtectedRoute>
      } />
      <Route path="/admin/users" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminUsers />
        </ProtectedRoute>
      } />
      <Route path="/admin/projects" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminProjects />
        </ProtectedRoute>
      } />
      <Route path="/admin/messages" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminMessages />
        </ProtectedRoute>
      } />

      {/* Team Member Routes */}
      <Route path="/team/dashboard" element={
        <ProtectedRoute allowedRoles={['team_member']}>
          <TeamDashboard />
        </ProtectedRoute>
      } />
      <Route path="/team/projects" element={
        <ProtectedRoute allowedRoles={['team_member']}>
          <TeamProjects />
        </ProtectedRoute>
      } />
      <Route path="/team/messages" element={
        <ProtectedRoute allowedRoles={['team_member']}>
          <TeamMessages />
        </ProtectedRoute>
      } />

      {/* Client Routes */}
      <Route path="/client/dashboard" element={
        <ProtectedRoute allowedRoles={['client']}>
          <ClientDashboard />
        </ProtectedRoute>
      } />
      <Route path="/client/projects" element={
        <ProtectedRoute allowedRoles={['client']}>
          <ClientProjects />
        </ProtectedRoute>
      } />
      <Route path="/client/messages" element={
        <ProtectedRoute allowedRoles={['client']}>
          <ClientMessages />
        </ProtectedRoute>
      } />
      <Route path="/client/services" element={
        <ProtectedRoute allowedRoles={['client']}>
          <ClientServices />
        </ProtectedRoute>
      } />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;