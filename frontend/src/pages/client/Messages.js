import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Briefcase, MessageSquare, ShoppingBag, LogOut, Menu, X,
  Send, ArrowLeft, Clock, User, CheckCircle, AlertCircle,
  ChevronRight, Mail, MailOpen
} from 'lucide-react';

const ClientMessages = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await axios.get('/client/dashboard');
      setProjects(res.data.projects);
    } catch (error) {
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async (projectId) => {
    try {
      const res = await axios.get(`/client/projects/${projectId}`);
      setComments(res.data.comments || []);
      setSelectedProject(res.data.project);
    } catch (error) {
      toast.error('Failed to load messages');
    }
  };

  const sendComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedProject) return;

    try {
      const res = await axios.post(`/client/projects/${selectedProject.id}/comments`, {
        message: newComment
      });
      setComments([...comments, res.data]);
      setNewComment('');
      toast.success('Message sent');
    } catch (error) {
      toast.error('Failed to send message');
    }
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
            <h1 className="text-xl font-bold text-gray-900">Messages</h1>
          </div>
        </header>

        <div className="p-6 lg:p-8">
          <div className="grid lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
            {/* Projects List */}
            <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
              <div className="p-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">Conversations</h2>
                <p className="text-sm text-gray-500">Your project team members</p>
              </div>
              <div className="flex-1 overflow-y-auto">
                {projects.map((project) => (
                  <button key={project.id} onClick={() => fetchComments(project.id)}
                    className={`w-full text-left p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                      selectedProject?.id === project.id ? 'bg-nova-50 border-l-4 border-l-nova-500' : ''
                    }`}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                        {project.assigned_to_name?.charAt(0) || 'T'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 truncate">{project.assigned_to_name || 'Team Member'}</h3>
                        <p className="text-sm text-gray-500 truncate">{project.title}</p>
                      </div>
                    </div>
                  </button>
                ))}
                {projects.length === 0 && (
                  <div className="p-8 text-center text-gray-500">
                    <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>No conversations yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Chat Area */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
              {selectedProject ? (
                <>
                  <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
                        {selectedProject.assigned_to_name?.charAt(0) || 'T'}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{selectedProject.assigned_to_name || 'Team Member'}</h3>
                        <p className="text-sm text-gray-500">{selectedProject.title}</p>
                      </div>
                    </div>
                    <Link to={`/client/projects`} className="text-nova-600 text-sm font-medium hover:underline">
                      View Project
                    </Link>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4">
                    {comments.length > 0 ? comments.map((comment) => (
                      <div key={comment.id} className={`mb-4 ${comment.sender_id === user?.id ? 'text-right' : 'text-left'}`}>
                        <div className={`inline-block max-w-[80%] rounded-2xl px-4 py-3 ${
                          comment.sender_id === user?.id
                            ? 'bg-nova-600 text-white rounded-br-md'
                            : 'bg-gray-100 text-gray-800 rounded-bl-md'
                        }`}>
                          <p className="text-sm">{comment.message}</p>
                          <p className={`text-xs mt-1 ${comment.sender_id === user?.id ? 'text-nova-200' : 'text-gray-500'}`}>
                            {new Date(comment.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    )) : (
                      <div className="flex-1 flex items-center justify-center text-gray-400">
                        <p>No messages yet. Start the conversation!</p>
                      </div>
                    )}
                  </div>

                  <div className="p-4 border-t border-gray-100">
                    <form onSubmit={sendComment} className="flex gap-3">
                      <input
                        type="text"
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 input-field"
                      />
                      <button type="submit" className="btn-primary px-4">
                        <Send className="w-5 h-5" />
                      </button>
                    </form>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-gray-400">
                  <div className="text-center">
                    <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-lg">Select a conversation to start messaging</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientMessages;