import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { Loading, PageTitle } from '../../components/dash/ui';
import { MessageSquare, Send } from 'lucide-react';

const ClientMessages = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);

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
        message: newComment,
      });
      setComments([...comments, res.data]);
      setNewComment('');
      toast.success('Message sent');
    } catch (error) {
      toast.error('Failed to send message');
    }
  };

  if (loading) return <Loading />;

  return (
    <>
      <PageTitle title="Messages" />
      <div className="grid lg:grid-cols-3 gap-6 lg:h-[calc(100vh-11rem)]">
        {/* Projects List */}
        <div className="lg:col-span-1 border border-black bg-white overflow-hidden flex flex-col">
          <div className="p-4 border-b border-neutral-300">
            <h2 className="font-semibold text-black">Conversations</h2>
            <p className="text-sm text-neutral-700">Your project team members</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {projects.map((project) => (
              <button
                key={project.id}
                onClick={() => fetchComments(project.id)}
                className={`w-full text-left p-4 border-b border-neutral-300 hover:bg-neutral-100 transition-colors ${
                  selectedProject?.id === project.id ? 'bg-nova-100 border-l-4 border-l-nova-500' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-nova-400 rounded-full flex items-center justify-center text-black font-bold text-sm">
                    {project.assigned_to_name?.charAt(0) || 'T'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-black truncate">{project.assigned_to_name || 'Team Member'}</h3>
                    <p className="text-sm text-neutral-700 truncate">{project.title}</p>
                  </div>
                </div>
              </button>
            ))}
            {projects.length === 0 && (
              <div className="p-8 text-center text-neutral-700">
                <MessageSquare className="w-12 h-12 mx-auto mb-3 text-neutral-400" />
                <p>No conversations yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="lg:col-span-2 border border-black bg-white overflow-hidden flex flex-col">
          {selectedProject ? (
            <>
              <div className="p-4 border-b border-neutral-300 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-nova-400 rounded-full flex items-center justify-center text-black font-bold">
                    {selectedProject.assigned_to_name?.charAt(0) || 'T'}
                  </div>
                  <div>
                    <h3 className="font-semibold text-black">{selectedProject.assigned_to_name || 'Team Member'}</h3>
                    <p className="text-sm text-neutral-700">{selectedProject.title}</p>
                  </div>
                </div>
                <Link to={`/client/projects`} className="text-nova-600 text-sm font-medium hover:underline">
                  View Project
                </Link>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                {comments.length > 0 ? (
                  comments.map((comment) => (
                    <div key={comment.id} className={`mb-4 ${comment.sender_id === user?.id ? 'text-right' : 'text-left'}`}>
                      <div
                        className={`inline-block max-w-[80%] rounded px-4 py-3 ${
                          comment.sender_id === user?.id
                            ? 'bg-nova-400 text-black rounded-br-md'
                            : 'bg-neutral-100 text-black rounded-bl-md'
                        }`}
                      >
                        <p className="text-sm">{comment.message}</p>
                        <p className={`text-xs mt-1 ${comment.sender_id === user?.id ? 'text-black' : 'text-neutral-700'}`}>
                          {new Date(comment.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex-1 flex items-center justify-center text-neutral-700">
                    <p>No messages yet. Start the conversation!</p>
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-neutral-300">
                <form onSubmit={sendComment} className="flex gap-3">
                  <input
                    type="text"
                    aria-label="Message"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 input-field"
                  />
                  <button type="submit" aria-label="Send" className="btn-primary px-4">
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-neutral-700">
              <div className="text-center">
                <MessageSquare className="w-16 h-16 mx-auto mb-4 text-neutral-400" />
                <p className="text-lg">Select a conversation to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ClientMessages;
