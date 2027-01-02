import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { dashboardPath } from './lib/roles';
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
const AdminPortfolio = lazy(() => import('./pages/admin/Portfolio'));
const AdminServices = lazy(() => import('./pages/admin/Services'));
const AdminSite = lazy(() => import('./pages/admin/Site'));
const AdminRequests = lazy(() => import('./pages/admin/Requests'));
const DashShell = lazy(() => import('./components/dash/DashShell'));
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

// The dashboard of one role. Everyone else is sent to where they belong.
const Dashboard = ({ role }) => {
  const { user, loading, unreachable, retry, isAuthenticated } = useAuth();

  if (loading) return <Spinner />;

  if (!isAuthenticated && unreachable) {
    return (
      <div className="flex min-h-screen flex-col items-start justify-center gap-6 bg-nova-400 px-5 sm:px-16">
        <h1 className="display text-5xl">The server isn’t answering.</h1>
        <p className="text-lg">You’re still signed in. Check that the server and MySQL are running, then try again.</p>
        <button type="button" onClick={retry} className="btn btn-black">
          Try again
        </button>
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={dashboardPath(user)} replace />;
  return <DashShell role={role} />;
};

// Signing in again makes no sense while signed in.
const GuestOnly = ({ children }) => {
  const { user } = useAuth();
  return user ? <Navigate to={dashboardPath(user)} replace /> : children;
};

function App() {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        {/* Public website, open to everyone, signed in or not */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:slug" element={<ServiceDetail />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
          <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
        </Route>

        <Route path="/admin" element={<Dashboard role="admin" />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="portfolio" element={<AdminPortfolio />} />
          <Route path="services" element={<AdminServices />} />
          <Route path="site" element={<AdminSite />} />
          <Route path="projects" element={<AdminProjects />} />
          <Route path="requests" element={<AdminRequests />} />
          <Route path="messages" element={<AdminMessages />} />
          <Route path="users" element={<AdminUsers />} />
        </Route>

        <Route path="/team" element={<Dashboard role="team_member" />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<TeamDashboard />} />
          <Route path="projects" element={<TeamProjects />} />
          <Route path="messages" element={<TeamMessages />} />
        </Route>

        <Route path="/client" element={<Dashboard role="client" />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ClientDashboard />} />
          <Route path="projects" element={<ClientProjects />} />
          <Route path="services" element={<ClientServices />} />
          <Route path="messages" element={<ClientMessages />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
