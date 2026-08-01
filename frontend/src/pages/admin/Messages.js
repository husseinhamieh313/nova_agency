import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Users, Briefcase, MessageSquare, LogOut, Menu, X,
  Search, Mail, MailOpen, Reply, Archive, Trash2, Clock, Eye,
  Filter, ChevronDown, ArrowLeft
} from 'lucide-react';

const AdminMessages = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const res = await axios.get('/admin/messages');
      setMessages(res.data);
    } catch (error) {
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const updateMessageStatus = async (id, status) => {
    try {
      await axios.put(`/admin/messages/${id}`, { status });
      toast.success(`Message marked as ${status}`);
      fetchMessages();
      if (selectedMessage?.id === id) {
        setSelectedMessage({ ...selectedMessage, status });
      }
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const deleteMessage = async (id) => {
    if (!window.confirm('Delete this message?')) return;
    try {
      await axios.delete(`/admin/messages/${id}`);
      toast.success('Message deleted');
      fetchMessages();
      if (selectedMessage?.id === id) setSelectedMessage(null);
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const filteredMessages = messages.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         m.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         m.message.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || m.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const sidebarLinks = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/users', label: 'Users & Team', icon: Users },
    { path: '/admin/projects', label: 'Projects', icon: Briefcase },
    { path: '/admin/messages', label: 'Messages', icon: MessageSquare },
  ];

  const statusCounts = {
    all: messages.length,
    new: messages.filter(m => m.status === 'new').length,
    read: messages.filter(m => m.status === 'read').length,
    replied: messages.filter(m => m.status === 'replied').length,
    archived: messages.filter(m => m.status === 'archived').length,
  };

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
            <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-semibold">
              {statusCounts.new} new
            </span>
          </div>
        </header>

        <div className="p-6 lg:p-8">
          <div className="grid lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
            {/* Messages List */}
            <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
              {/* Filters */}
              <div className="p-4 border-b border-gray-100">
                <div className="relative mb-4">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="text" placeholder="Search messages..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 focus:border-nova-500 focus:ring-2 focus:ring-nova-200 outline-none text-sm" />
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {['all', 'new', 'read', 'replied', 'archived'].map(status => (
                    <button key={status} onClick={() => setStatusFilter(status)}
                      className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                        statusFilter === status ? 'bg-nova-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}>
                      {status.charAt(0).toUpperCase() + status.slice(1)} ({statusCounts[status]})
                    </button>
                  ))}
                </div>
              </div>

              {/* Message Items */}
              <div className="flex-1 overflow-y-auto">
                {filteredMessages.map((msg) => (
                  <button key={msg.id} onClick={() => setSelectedMessage(msg)}
                    className={`w-full text-left p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                      selectedMessage?.id === msg.id ? 'bg-nova-50 border-l-4 border-l-nova-500' : ''
                    } ${msg.status === 'new' ? 'bg-blue-50/50' : ''}`}>
                    <div className="flex items-start justify-between mb-1">
                      <h3 className={`font-semibold text-sm ${msg.status === 'new' ? 'text-gray-900' : 'text-gray-700'}`}>
                        {msg.name}
                      </h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        msg.status === 'new' ? 'bg-red-100 text-red-700' :
                        msg.status === 'read' ? 'bg-blue-100 text-blue-700' :
                        msg.status === 'replied' ? 'bg-green-100 text-green-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>{msg.status}</span>
                    </div>
                    <p className="text-xs text-gray-500 mb-1">{msg.email}</p>
                    <p className="text-sm text-gray-600 line-clamp-2">{msg.message}</p>
                    <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(msg.created_at).toLocaleDateString()} {new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </p>
                  </button>
                ))}
                {filteredMessages.length === 0 && (
                  <div className="p-8 text-center text-gray-500">
                    <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>No messages found</p>
                  </div>
                )}
              </div>
            </div>

            {/* Message Detail */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
              {selectedMessage ? (
                <>
                  <div className="p-6 border-b border-gray-100">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-nova-500 to-accent-purple rounded-full flex items-center justify-center text-white font-bold text-lg">
                          {selectedMessage.name.charAt(0)}
                        </div>
                        <div>
                          <h2 className="font-bold text-gray-900">{selectedMessage.name}</h2>
                          <p className="text-sm text-gray-500">{selectedMessage.email}</p>
                          {selectedMessage.phone && <p className="text-sm text-gray-500">{selectedMessage.phone}</p>}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => updateMessageStatus(selectedMessage.id, 'read')}
                          className="p-2 hover:bg-blue-50 rounded-lg text-blue-600 transition-colors" title="Mark as Read">
                          <MailOpen className="w-5 h-5" />
                        </button>
                        <button onClick={() => updateMessageStatus(selectedMessage.id, 'replied')}
                          className="p-2 hover:bg-green-50 rounded-lg text-green-600 transition-colors" title="Mark as Replied">
                          <Reply className="w-5 h-5" />
                        </button>
                        <button onClick={() => updateMessageStatus(selectedMessage.id, 'archived')}
                          className="p-2 hover:bg-gray-50 rounded-lg text-gray-600 transition-colors" title="Archive">
                          <Archive className="w-5 h-5" />
                        </button>
                        <button onClick={() => deleteMessage(selectedMessage.id)}
                          className="p-2 hover:bg-red-50 rounded-lg text-red-600 transition-colors" title="Delete">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm text-gray-500">Subject:</span>
                      <span className="font-medium text-gray-900">{selectedMessage.subject || 'No subject'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Clock className="w-4 h-4" />
                      Received on {new Date(selectedMessage.created_at).toLocaleDateString()} at {new Date(selectedMessage.created_at).toLocaleTimeString()}
                    </div>
                  </div>

                  <div className="flex-1 p-6 overflow-y-auto">
                    <div className="bg-gray-50 rounded-xl p-6">
                      <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">{selectedMessage.message}</p>
                    </div>
                  </div>

                  {/* Reply Section */}
                  <div className="p-6 border-t border-gray-100">
                    <h3 className="font-semibold text-gray-900 mb-3">Reply</h3>
                    <textarea
                      rows={4}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Type your reply here..."
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-nova-500 focus:ring-2 focus:ring-nova-200 outline-none resize-none mb-3"
                    />
                    <div className="flex justify-end gap-3">
                      <button onClick={() => setReplyText('')} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                        Clear
                      </button>
                      <button 
                        onClick={() => {
                          toast.success('Reply sent (demo)');
                          updateMessageStatus(selectedMessage.id, 'replied');
                          setReplyText('');
                        }}
                        className="btn-primary flex items-center gap-2"
                      >
                        <Reply className="w-4 h-4" />
                        Send Reply
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-gray-400">
                  <div className="text-center">
                    <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-lg">Select a message to view details</p>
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

export default AdminMessages;