import React, { useEffect, useState } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Briefcase, MessageSquare, LogOut, Menu, X,
  Send, ArrowLeft, Clock, DollarSign, User, AlertCircle,
  CheckCircle, ChevronRight, Paperclip, MoreVertical
} from 'lucide-react';

const TeamProjects = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectDetails, setProjectDetails] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await axios.get('/team/dashboard');
      setProjects(res.data.projects);
    } catch (error) {
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const fetchProjectDetails = async (projectId) => {
    try {
      const res = await axios.get(`/team/projects/${projectId}`);
      setProjectDetails(res.data.project);
      setComments(res.data.comments || []);
      setSelectedProject(projectId);
    } catch (error) {
      toast.error('Failed to load project details');
    }
  };

  const updateProgress = async (projectId, progress, status) => {
    try {
      await axios.put(`/team/projects/${projectId}/progress`, { progress, status });
      toast.success('Progress updated');
      fetchProjectDetails(projectId);
      fetchProjects();
    } catch (error) {
      toast.error('Failed to update progress');
    }
  };

  const sendComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedProject) return;

    try {
      const res = await axios.post(`/team/projects/${selectedProject}/comments`, {
        message: newComment,
        receiver_id: projectDetails?.client_id
      });
      setComments([...comments, res.data]);
      setNewComment('');
      toast.success('Message sent to client');
    } catch (error) {
      toast.error('Failed to send message');
    }
  };

  const sidebarLinks = [
    { path: '/team/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/team/projects', label: 'My Projects', icon: Briefcase },
    { path: '/team/messages', label: 'Messages', icon: MessageSquare },
  ];

  const getStatusColor = (status) => {
    switch(status) {
      case 'completed': return 'bg-green-100 text-green-700';
      case 'in_progress': return 'bg-blue-100 text-blue-700';
      case 'review': return 'bg-purple-100 text-purple-700';
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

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
            <h1 className="text-xl font-bold text-gray-900">My Projects</h1>
          </div>
        </header>

        <div className="p-6 lg:p-8">
          {selectedProject && projectDetails ? (
            /* Project Detail View */
            <div className="max-w-4xl mx-auto">
              <button onClick={() => { setSelectedProject(null); setProjectDetails(null); }}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors">
                <ArrowLeft className="w-5 h-5" /> Back to Projects
              </button>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
                <div className="p-6 lg:p-8">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">{projectDetails.title}</h2>
                      <p className="text-gray-600">{projectDetails.description || 'No description'}</p>
                    </div>
                    <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(projectDetails.status)}`}>
                      {projectDetails.status?.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="bg-gray-50 rounded-xl p-4">
                      <p className="text-sm text-gray-500 mb-1">Client</p>
                      <p className="font-semibold text-gray-900">{projectDetails.client_name}</p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-4">
                      <p className="text-sm text-gray-500 mb-1">Service</p>
                      <p className="font-semibold text-gray-900">{projectDetails.service_name || 'N/A'}</p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-4">
                      <p className="text-sm text-gray-500 mb-1">Budget</p>
                      <p className="font-semibold text-gray-900">${projectDetails.budget || '0'}</p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-4">
                      <p className="text-sm text-gray-500 mb-1">Deadline</p>
                      <p className="font-semibold text-gray-900">{projectDetails.deadline ? new Date(projectDetails.deadline).toLocaleDateString() : 'No deadline'}</p>
                    </div>
                  </div>

                  {/* Progress Update */}
                  <div className="bg-nova-50 rounded-xl p-6 mb-6">
                    <h3 className="font-semibold text-gray-900 mb-4">Update Progress</h3>
                    <div className="flex items-center gap-4 mb-4">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={projectDetails.progress || 0}
                        onChange={(e) => updateProgress(projectDetails.id, e.target.value, projectDetails.status)}
                        className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                      />
                      <span className="font-bold text-nova-700 w-12 text-right">{projectDetails.progress || 0}%</span>
                    </div>
                    <div className="flex gap-2">
                      {['pending', 'in_progress', 'review', 'completed'].map(status => (
                        <button key={status}
                          onClick={() => updateProgress(projectDetails.id, projectDetails.progress, status)}
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                            projectDetails.status === status
                              ? 'bg-nova-600 text-white'
                              : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                          }`}>
                          {status.replace('_', ' ')}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Comments Section */}
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-4">Messages with Client</h3>
                    <div className="bg-gray-50 rounded-xl p-4 mb-4 max-h-96 overflow-y-auto">
                      {comments.length > 0 ? comments.map((comment) => (
                        <div key={comment.id} className={`mb-4 ${comment.sender_id === user?.id ? 'text-right' : 'text-left'}`}>
                          <div className={`inline-block max-w-[80%] rounded-2xl px-4 py-3 ${
                            comment.sender_id === user?.id
                              ? 'bg-nova-600 text-white rounded-br-md'
                              : 'bg-white text-gray-800 border border-gray-200 rounded-bl-md'
                          }`}>
                            <p className="text-sm">{comment.message}</p>
                            <p className={`text-xs mt-1 ${comment.sender_id === user?.id ? 'text-nova-200' : 'text-gray-400'}`}>
                              {new Date(comment.created_at).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      )) : (
                        <p className="text-gray-500 text-center py-8">No messages yet. Start the conversation!</p>
                      )}
                    </div>
                    <form onSubmit={sendComment} className="flex gap-3">
                      <input
                        type="text"
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Type a message to your client..."
                        className="flex-1 input-field"
                      />
                      <button type="submit" className="btn-primary px-4">
                        <Send className="w-5 h-5" />
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Projects List */
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
              {projects.map((project) => (
                <motion.div key={project.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => fetchProjectDetails(project.id)}>
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-bold text-gray-900 text-lg">{project.title}</h3>
                        <p className="text-sm text-gray-500">Client: {project.client_name}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(project.status)}`}>
                        {project.status?.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-500">Progress</span>
                        <span className="font-medium">{project.progress || 0}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-nova-500 h-2 rounded-full transition-all" style={{ width: `${project.progress || 0}%` }} />
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500 flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {project.deadline ? new Date(project.deadline).toLocaleDateString() : 'No deadline'}
                      </span>
                      <span className="text-nova-600 font-medium flex items-center gap-1">
                        View Details <ChevronRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
              {projects.length === 0 && (
                <div className="col-span-full text-center py-12 text-gray-500">
                  <Briefcase className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p className="text-lg">No projects assigned to you yet</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeamProjects;