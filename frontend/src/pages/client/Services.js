import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Briefcase, MessageSquare, ShoppingBag, LogOut, Menu, X,
  Check, ArrowRight, Star, DollarSign, Clock, Send, CheckCircle
} from 'lucide-react';

const ClientServices = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [services, setServices] = useState([]);
  const [serviceRequests, setServiceRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [requestForm, setRequestForm] = useState({ requirements: '', budget: '', timeline: '' });
  const [showRequestModal, setShowRequestModal] = useState(false);

  useEffect(() => {
    fetchServices();
    fetchRequests();
  }, []);

  const fetchServices = async () => {
    try {
      const res = await axios.get('/public/services');
      setServices(res.data);
    } catch (error) {
      toast.error('Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  const fetchRequests = async () => {
    try {
      const res = await axios.get('/client/dashboard');
      setServiceRequests(res.data.serviceRequests || []);
    } catch (error) {
      console.error('Requests fetch error:', error);
    }
  };

  const handleRequest = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/client/service-requests', {
        service_id: selectedService.id,
        requirements: requestForm.requirements,
        budget: requestForm.budget,
        timeline: requestForm.timeline
      });
      toast.success('Service request submitted successfully!');
      setShowRequestModal(false);
      setRequestForm({ requirements: '', budget: '', timeline: '' });
      fetchRequests();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit request');
    }
  };

  const openRequestModal = (service) => {
    setSelectedService(service);
    setShowRequestModal(true);
  };

  const sidebarLinks = [
    { path: '/client/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/client/projects', label: 'My Projects', icon: Briefcase },
    { path: '/client/services', label: 'Services', icon: ShoppingBag },
    { path: '/client/messages', label: 'Messages', icon: MessageSquare },
  ];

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
            <h1 className="text-xl font-bold text-gray-900">Services</h1>
          </div>
        </header>

        <div className="p-6 lg:p-8">
          {/* My Requests */}
          {serviceRequests.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-lg font-bold text-gray-900">My Service Requests</h2>
              </div>
              <div className="divide-y divide-gray-100">
                {serviceRequests.map((req) => (
                  <div key={req.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div>
                      <h3 className="font-semibold text-gray-900">{req.service_name}</h3>
                      <p className="text-sm text-gray-500">Budget: ${req.budget || 'Not specified'} | Timeline: {req.timeline || 'Not specified'}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      req.status === 'approved' ? 'bg-green-100 text-green-700' :
                      req.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      req.status === 'rejected' ? 'bg-red-100 text-red-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>{req.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Available Services */}
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Available Services</h2>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <motion.div key={service.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                <div className="p-6">
                  <div className="w-14 h-14 bg-gradient-to-br from-nova-500 to-accent-purple rounded-2xl flex items-center justify-center mb-4">
                    <span className="text-2xl">{service.icon === 'share-2' ? '🔗' : service.icon === 'camera' ? '📷' : service.icon === 'trending-up' ? '📈' : service.icon === 'code' ? '💻' : service.icon === 'target' ? '🎯' : service.icon === 'aperture' ? '📸' : '⚡'}</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{service.title}</h3>
                  <p className="text-gray-600 mb-4">{service.description}</p>

                  {service.features && Array.isArray(service.features) && (
                    <ul className="space-y-2 mb-4">
                      {service.features.slice(0, 4).map((feature, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                          <Check className="w-4 h-4 text-green-500" />{feature}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <span className="text-nova-600 font-semibold">{service.price_range}</span>
                    <button onClick={() => openRequestModal(service)} className="btn-primary text-sm flex items-center gap-2">
                      Request <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Request Modal */}
      {showRequestModal && selectedService && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-white rounded-2xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Request {selectedService.title}</h2>
            <p className="text-gray-600 mb-6">Fill out the details below to request this service.</p>
            <form onSubmit={handleRequest} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Requirements *</label>
                <textarea rows={4} required value={requestForm.requirements} onChange={(e) => setRequestForm({...requestForm, requirements: e.target.value})}
                  className="input-field resize-none" placeholder="Describe your requirements..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Budget (USD)</label>
                <input type="number" value={requestForm.budget} onChange={(e) => setRequestForm({...requestForm, budget: e.target.value})}
                  className="input-field" placeholder="5000" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Timeline</label>
                <input type="text" value={requestForm.timeline} onChange={(e) => setRequestForm({...requestForm, timeline: e.target.value})}
                  className="input-field" placeholder="e.g. 2 weeks, 1 month" />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowRequestModal(false)} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" className="flex-1 btn-primary flex items-center justify-center gap-2">
                  <Send className="w-4 h-4" />Submit Request
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ClientServices;