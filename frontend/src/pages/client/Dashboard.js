import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Loading, PageTitle, StatusTag } from '../../components/dash/ui';
import { Briefcase, ShoppingBag } from 'lucide-react';

const ClientDashboard = () => {
  const [data, setData] = useState({ projects: [], serviceRequests: [], stats: {} });
  const [loading, setLoading] = useState(true);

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

  const { projects, serviceRequests, stats } = data;

  if (loading) return <Loading />;

  return (
    <>
      <PageTitle title="Overview" />
      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 bg-black text-white sm:grid-cols-4">
        {[
          { label: 'My Projects', value: stats.totalProjects || 0 },
          { label: 'Active', value: stats.activeProjects || 0 },
          { label: 'Completed', value: stats.completedProjects || 0 },
          { label: 'Pending Requests', value: stats.pendingRequests || 0 },
        ].map((stat) => (
          <div key={stat.label} className="p-4 sm:p-5">
            <p className="display text-4xl text-nova-400">{stat.value}</p>
            <p className="mt-1 font-medium">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* My Projects */}
        <div className="border border-black bg-white overflow-hidden">
          <div className="p-6 border-b border-neutral-300 flex items-center justify-between">
            <h2 className="text-lg font-bold">My Projects</h2>
            <Link to="/client/projects" className="text-nova-600 text-sm font-medium hover:underline">
              View All
            </Link>
          </div>
          <div className="divide-y divide-neutral-300">
            {projects.slice(0, 5).map((project) => (
              <div key={project.id} className="p-4 hover:bg-neutral-100 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-black">{project.title}</h3>
                  <StatusTag status={project.status} />
                </div>
                <p className="text-sm text-neutral-700 mb-2">Assigned to: {project.assigned_to_name || 'Not assigned'}</p>
                <div className="w-full bg-neutral-200 h-2">
                  <div className="bg-nova-500 h-2" style={{ width: `${project.progress || 0}%` }} />
                </div>
                <div className="flex justify-between text-xs text-neutral-700 mt-1">
                  <span>Progress: {project.progress || 0}%</span>
                  <span>{project.service_name}</span>
                </div>
              </div>
            ))}
            {projects.length === 0 && (
              <div className="p-8 text-center text-neutral-700">
                <Briefcase className="w-12 h-12 mx-auto mb-3 text-neutral-400" />
                <p>No projects yet</p>
                <Link to="/client/services" className="text-nova-600 text-sm font-medium mt-2 inline-block">
                  Request a service
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Service Requests */}
        <div className="border border-black bg-white overflow-hidden">
          <div className="p-6 border-b border-neutral-300 flex items-center justify-between">
            <h2 className="text-lg font-bold">Service Requests</h2>
            <Link to="/client/services" className="text-nova-600 text-sm font-medium hover:underline">
              New Request
            </Link>
          </div>
          <div className="divide-y divide-neutral-300">
            {serviceRequests.slice(0, 5).map((req) => (
              <div key={req.id} className="p-4 hover:bg-neutral-100 transition-colors">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-semibold text-black">{req.service_name}</h3>
                  <StatusTag status={req.status} />
                </div>
                <p className="text-sm text-neutral-700">Budget: ${req.budget || 'Not specified'}</p>
                <p className="text-xs text-neutral-700 mt-1">{new Date(req.created_at).toLocaleDateString()}</p>
              </div>
            ))}
            {serviceRequests.length === 0 && (
              <div className="p-8 text-center text-neutral-700">
                <ShoppingBag className="w-12 h-12 mx-auto mb-3 text-neutral-400" />
                <p>No service requests yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ClientDashboard;
