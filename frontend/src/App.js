import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Home from './pages/Home';

// Home ships in the first download; everything else loads when it is opened.
const Services = lazy(() => import('./pages/Services'));
const ServiceDetail = lazy(() => import('./pages/ServiceDetail'));
const Portfolio = lazy(() => import('./pages/Portfolio'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminUsers = lazy(() => import('./pages/admin/Users'));
const AdminProjects = lazy(() => import('./pages/admin/Projects'));
const AdminMessages = lazy(() => import('./pages/admin/Messages'));
const TeamDashboard = lazy(() => import('./pages/team/Dashboard'));
const TeamProjects = lazy(() => import('./pages/team/Projects'));
const TeamMessages = lazy(() => import('./pages/team/Messages'));
const ClientDashboard = lazy(() => import('./pages/client/Dashboard'));
const ClientProjects = lazy(() => import('./pages/client/Projects'));
const ClientMessages = lazy(() => import('./pages/client/Messages'));
const ClientServices = lazy(() => import('./pages/client/Services'));

const Spinner = () => (
  <div className="min-h-screen flex items-center justify-center" role="status" aria-label="Loading">
    <div className="animate-spin rounded-full h-12 w-12 border-4 border-nova-200 border-t-black" />
  </div>
);

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) return <Spinner />;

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
    <Suspense fallback={<Spinner />}>
      <Routes>
        {/* Public Routes */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:slug" element={<ServiceDetail />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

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
    </Suspense>
  );
}

export default App;
