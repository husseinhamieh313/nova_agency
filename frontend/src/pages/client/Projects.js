import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { Loading, PageTitle, StatusTag } from '../../components/dash/ui';
import { Briefcase, Send, ArrowLeft, Clock, ChevronRight } from 'lucide-react';

const ClientProjects = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectDetails, setProjectDetails] = useState(null);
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

  const fetchProjectDetails = async (projectId) => {
    try {
      const res = await axios.get(`/client/projects/${projectId}`);
      setProjectDetails(res.data.project);
      setComments(res.data.comments || []);
      setSelectedProject(projectId);
    } catch (error) {
      toast.error('Failed to load project details');
    }
  };

  const sendComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedProject) return;

    try {
      const res = await axios.post(`/client/projects/${selectedProject}/comments`, {
        message: newComment,
      });
      setComments([...comments, res.data]);
      setNewComment('');
      toast.success('Message sent to team member');
    } catch (error) {
      toast.error('Failed to send message');
    }
  };

  if (loading) return <Loading />;

  return (
    <>
      <PageTitle title="My projects" />
      {selectedProject && projectDetails ? (
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => {
              setSelectedProject(null);
              setProjectDetails(null);
            }}
            className="flex items-center gap-2 text-neutral-700 hover:text-black mb-6 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Projects
          </button>

          <div className="border border-black bg-white overflow-hidden mb-6">
            <div className="p-6 lg:p-8">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold mb-2">{projectDetails.title}</h2>
                  <p className="text-neutral-700">{projectDetails.description || 'No description'}</p>
                </div>
                <StatusTag status={projectDetails.status} />
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-neutral-100 rounded p-4">
                  <p className="text-sm text-neutral-700 mb-1">Team Member</p>
                  <p className="font-semibold text-black">{projectDetails.assigned_to_name || 'Not assigned'}</p>
                </div>
                <div className="bg-neutral-100 rounded p-4">
                  <p className="text-sm text-neutral-700 mb-1">Service</p>
                  <p className="font-semibold text-black">{projectDetails.service_name || 'N/A'}</p>
                </div>
                <div className="bg-neutral-100 rounded p-4">
                  <p className="text-sm text-neutral-700 mb-1">Budget</p>
                  <p className="font-semibold text-black">${projectDetails.budget || '0'}</p>
                </div>
                <div className="bg-neutral-100 rounded p-4">
                  <p className="text-sm text-neutral-700 mb-1">Deadline</p>
                  <p className="font-semibold text-black">
                    {projectDetails.deadline ? new Date(projectDetails.deadline).toLocaleDateString() : 'No deadline'}
                  </p>
                </div>
              </div>

              {/* Progress */}
              <div className="bg-nova-100 rounded p-6 mb-6">
                <h3 className="font-semibold text-black mb-3">Project Progress</h3>
                <div className="flex items-center gap-4">
                  <div className="flex-1 bg-neutral-200 rounded-full h-3">
                    <div className="bg-nova-500 h-3 rounded-full transition-all" style={{ width: `${projectDetails.progress || 0}%` }} />
                  </div>
                  <span className="font-bold text-nova-700 w-12 text-right">{projectDetails.progress || 0}%</span>
                </div>
              </div>

              {/* Comments Section */}
              <div>
                <h3 className="font-semibold text-black mb-4">Messages with Team Member</h3>
                <div className="bg-neutral-100 rounded p-4 mb-4 max-h-96 overflow-y-auto">
                  {comments.length > 0 ? (
                    comments.map((comment) => (
                      <div key={comment.id} className={`mb-4 ${comment.sender_id === user?.id ? 'text-right' : 'text-left'}`}>
                        <div
                          className={`inline-block max-w-[80%] rounded px-4 py-3 ${
                            comment.sender_id === user?.id
                              ? 'bg-nova-400 text-black rounded-br-md'
                              : 'bg-white text-black border border-neutral-300 rounded-bl-md'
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
                    <p className="text-neutral-700 text-center py-8">No messages yet. Start the conversation!</p>
                  )}
                </div>
                <form onSubmit={sendComment} className="flex gap-3">
                  <input
                    type="text"
                    aria-label="Message"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Type a message to your team member..."
                    className="flex-1 input-field"
                  />
                  <button type="submit" aria-label="Send" className="btn-primary px-4">
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div
              key={project.id}
              className="border border-black bg-white overflow-hidden cursor-pointer hover:bg-nova-50"
              onClick={() => fetchProjectDetails(project.id)}
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-lg">{project.title}</h3>
                    <p className="text-sm text-neutral-700">Team: {project.assigned_to_name || 'Not assigned'}</p>
                  </div>
                  <StatusTag status={project.status} />
                </div>
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-neutral-700">Progress</span>
                    <span className="font-medium">{project.progress || 0}%</span>
                  </div>
                  <div className="w-full bg-neutral-200 h-2">
                    <div className="bg-nova-500 h-2 transition-all" style={{ width: `${project.progress || 0}%` }} />
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-neutral-700 flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {project.deadline ? new Date(project.deadline).toLocaleDateString() : 'No deadline'}
                  </span>
                  <span className="text-nova-600 font-medium flex items-center gap-1">
                    View Details <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </div>
          ))}
          {projects.length === 0 && (
            <div className="col-span-full text-center py-12 text-neutral-700">
              <Briefcase className="w-16 h-16 mx-auto mb-4 text-neutral-400" />
              <p className="text-lg mb-2">No projects yet</p>
              <Link to="/client/services" className="text-nova-600 font-medium hover:underline">
                Request a service to get started
              </Link>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default ClientProjects;
