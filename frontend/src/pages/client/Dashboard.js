import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Briefcase, MessageSquare, ShoppingBag, LogOut, Menu, X,
  TrendingUp, CheckCircle, Clock, AlertCircle, ArrowRight, Bell,
  Package, Star, Zap
} from 'lucide-react';

const ClientDashboard = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [data, setData] = useState({ projects: [], serviceRequests: [], stats: {} });
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await axios.get('/client/dashboard');
      setData(res.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const sidebarLinks = [
    { path: '/client/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/client/projects', label: 'My Projects', icon: Briefcase },
    { path: '/client/services', label: 'Services', icon: ShoppingBag },
    { path: '/client/messages', label: 'Messages', icon: MessageSquare },
  ];

  const { projects, serviceRequests, stats } = data;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-12 h-12 border-4 border-nova-200 border-t-nova-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 bg-slate-900 text-white transition-all duration-300 ${
        sidebarOpen ? 'w-64 translate-x-0' : 'w-0 -translate-x-full lg:w-64 lg:translate-x-0'
      }`}>
        <div className="h-full flex flex-col">
          <div className="p-6 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-nova-500 to-accent-purple rounded-xl flex items-center justify-center">
                <span className="text-white font-bold">N</span>
              </div>
              <span className="text-xl font-bold">NOVA</span>
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden"><X className="w-6 h-6" /></button>
          </div>
          <nav className="flex-1 px-4 space-y-2">
            {sidebarLinks.map((link) => (
              <Link key={link.path} to={link.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  location.pathname === link.path ? 'bg-nova-600 text-white' : 'text-gray-400 hover:bg-slate-800 hover:text-white'
                }`}>
                <link.icon className="w-5 h-5" /><span>{link.label}</span>
              </Link>
            ))}
          </nav>
          <div className="p-4 border-t border-slate-800">
            <button onClick={logout} className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-red-400 transition-colors w-full">
              <LogOut className="w-5 h-5" /><span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <div className="flex-1 min-w-0">
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 hover:bg-gray-100 rounded-lg">
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Client Dashboard</h1>
              <p className="text-sm text-gray-500">Welcome, {user?.full_name}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-gray-100 rounded-lg relative">
              <Bell className="w-5 h-5 text-gray-600" />
              {stats.unreadMessages > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              )}
            </button>
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-teal-500 rounded-full flex items-center justify-center text-white font-bold">
              {user?.full_name?.charAt(0) || 'C'}
            </div>
          </div>
        </header>

        <div className="p-6 lg:p-8">
          {/* Stats */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[
              { label: 'My Projects', value: stats.totalProjects || 0, icon: Briefcase, color: 'bg-blue-500' },
              { label: 'Active', value: stats.activeProjects || 0, icon: TrendingUp, color: 'bg-green-500' },
              { label: 'Completed', value: stats.completedProjects || 0, icon: CheckCircle, color: 'bg-purple-500' },
              { label: 'Pending Requests', value: stats.pendingRequests || 0, icon: Clock, color: 'bg-orange-500' },
            ].map((stat, index) => (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center mb-4`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</h3>
                <p className="text-gray-500 text-sm">{stat.label}</p>
              </motion.div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* My Projects */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">My Projects</h2>
                <Link to="/client/projects" className="text-nova-600 text-sm font-medium hover:underline">View All</Link>
              </div>
              <div className="divide-y divide-gray-100">
                {projects.slice(0, 5).map((project) => (
                  <div key={project.id} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-gray-900">{project.title}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        project.status === 'completed' ? 'bg-green-100 text-green-700' :
                        project.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>{project.status?.replace('_', ' ')}</span>
                    </div>
                    <p className="text-sm text-gray-500 mb-2">Assigned to: {project.assigned_to_name || 'Not assigned'}</p>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-nova-500 h-2 rounded-full" style={{ width: `${project.progress || 0}%` }} />
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Progress: {project.progress || 0}%</span>
                      <span>{project.service_name}</span>
                    </div>
                  </div>
                ))}
                {projects.length === 0 && (
                  <div className="p-8 text-center text-gray-500">
                    <Briefcase className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>No projects yet</p>
                    <Link to="/client/services" className="text-nova-600 text-sm font-medium mt-2 inline-block">Request a service</Link>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Service Requests */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">Service Requests</h2>
                <Link to="/client/services" className="text-nova-600 text-sm font-medium hover:underline">New Request</Link>
              </div>
              <div className="divide-y divide-gray-100">
                {serviceRequests.slice(0, 5).map((req) => (
                  <div key={req.id} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-semibold text-gray-900">{req.service_name}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        req.status === 'approved' ? 'bg-green-100 text-green-700' :
                        req.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        req.status === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>{req.status}</span>
                    </div>
                    <p className="text-sm text-gray-500">Budget: ${req.budget || 'Not specified'}</p>
                    <p className="text-xs text-gray-400 mt-1">{new Date(req.created_at).toLocaleDateString()}</p>
                  </div>
                ))}
                {serviceRequests.length === 0 && (
                  <div className="p-8 text-center text-gray-500">
                    <ShoppingBag className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>No service requests yet</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;