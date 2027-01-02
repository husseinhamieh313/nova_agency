import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Loading, PageTitle, StatusTag } from '../../components/dash/ui';
import { Briefcase, User, ArrowRight } from 'lucide-react';

const TeamDashboard = () => {
  const [data, setData] = useState({ projects: [], clients: [], stats: {} });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await axios.get('/team/dashboard');
      setData(res.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const { projects, clients, stats } = data;

  if (loading) return <Loading />;

  return (
    <>
      <PageTitle title="Overview" />
      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 bg-black text-white sm:grid-cols-4">
        {[
          { label: 'Total Projects', value: stats.totalProjects || 0 },
          { label: 'Active', value: stats.activeProjects || 0 },
          { label: 'Completed', value: stats.completedProjects || 0 },
          { label: 'My Clients', value: stats.totalClients || 0 },
        ].map((stat) => (
          <div key={stat.label} className="p-4 sm:p-5">
            <p className="display text-4xl text-nova-400">{stat.value}</p>
            <p className="mt-1 font-medium">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Assigned Projects */}
        <div className="border border-black bg-white overflow-hidden">
          <div className="p-6 border-b border-neutral-300 flex items-center justify-between">
            <h2 className="text-lg font-bold">My Assigned Projects</h2>
            <Link to="/team/projects" className="text-nova-600 text-sm font-medium hover:underline">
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
                <p className="text-sm text-neutral-700 mb-2">Client: {project.client_name}</p>
                <div className="w-full bg-neutral-200 h-2 mb-2">
                  <div className="bg-nova-500 h-2" style={{ width: `${project.progress || 0}%` }} />
                </div>
                <div className="flex justify-between text-xs text-neutral-700">
                  <span>Progress: {project.progress || 0}%</span>
                  <span>{project.priority} priority</span>
                </div>
              </div>
            ))}
            {projects.length === 0 && (
              <div className="p-8 text-center text-neutral-700">
                <Briefcase className="w-12 h-12 mx-auto mb-3 text-neutral-400" />
                <p>No projects assigned yet</p>
              </div>
            )}
          </div>
        </div>

        {/* My Clients */}
        <div className="border border-black bg-white overflow-hidden">
          <div className="p-6 border-b border-neutral-300">
            <h2 className="text-lg font-bold">My Clients</h2>
          </div>
          <div className="divide-y divide-neutral-300">
            {clients.map((client) => (
              <div key={client.id} className="p-4 hover:bg-neutral-100 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-nova-400 rounded-full flex items-center justify-center text-black font-bold">
                    {client.full_name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-black">{client.full_name}</h3>
                    <p className="text-sm text-neutral-700">{client.email}</p>
                    {client.phone && <p className="text-sm text-neutral-700">{client.phone}</p>}
                  </div>
                  <Link to={`/team/projects`} className="text-nova-600 hover:text-nova-700">
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </div>
              </div>
            ))}
            {clients.length === 0 && (
              <div className="p-8 text-center text-neutral-700">
                <User className="w-12 h-12 mx-auto mb-3 text-neutral-400" />
                <p>No clients assigned yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default TeamDashboard;
