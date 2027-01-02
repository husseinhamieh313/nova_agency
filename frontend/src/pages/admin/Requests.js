import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import useApi from '../../lib/useApi';
import { errorText } from '../../lib/api';
import { day, money } from '../../lib/format';
import { EditDrawer, Empty, PageTitle, StatusTag, waiting } from '../../components/dash/ui';
import ProjectFields from '../../components/dash/ProjectFields';
import { useRefreshCounts } from '../../components/dash/DashShell';

const AdminRequests = () => {
  const list = useApi('/admin/requests');
  const people = useApi('/admin/users');
  const refreshCounts = useRefreshCounts();
  const [accepting, setAccepting] = useState(null);
  const { data: requests, reload } = list;
  const team = (people.data?.users || []).filter((u) => u.role === 'team_member');

  const accept = async (values) => {
    await axios.post(`/admin/requests/${accepting.id}/accept`, values);
    toast.success('Accepted. The project has started.');
    refreshCounts();
    await reload();
  };

  const setStatus = async (request, status) => {
    try {
      await axios.put(`/admin/requests/${request.id}`, { status });
      refreshCounts();
      await reload();
    } catch (error) {
      toast.error(errorText(error));
    }
  };

  return (
    <>
      <PageTitle title="Requests">Services that clients asked for from their account. Accepting one starts a project for them.</PageTitle>

      {waiting(list)}
      {requests?.length === 0 && <Empty title="No requests yet">When a signed-in client requests a service, it lands here.</Empty>}

      {requests?.length > 0 && (
        <ul className="border-t border-black">
          {requests.map((request) => (
            <li key={request.id} className="grid gap-x-8 gap-y-3 border-b border-neutral-300 py-4 lg:grid-cols-[1fr_auto]">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-lg font-semibold">{request.service_name}</h2>
                  <StatusTag status={request.status} />
                </div>
                <p className="text-sm text-neutral-700">
                  {request.client_name}, {request.client_email}, {day(request.created_at)}
                </p>
                {request.requirements && <p className="mt-2 max-w-[70ch] whitespace-pre-wrap">{request.requirements}</p>}
                <p className="mt-2 text-sm">
                  Budget: <strong>{request.budget ? money(request.budget) : 'not given'}</strong>
                  {request.timeline && <>, timeline: <strong>{request.timeline}</strong></>}
                  {request.price_range && <span className="text-neutral-700">. Your price is {request.price_range}.</span>}
                </p>
              </div>
              <div className="flex flex-wrap items-start gap-2">
                {request.project_id && <Link to={`/admin/projects?edit=${request.project_id}`} className="dash-btn">Open project</Link>}
                {request.status === 'pending' && (
                  <>
                    <button type="button" onClick={() => setStatus(request, 'rejected')} className="dash-btn">Decline</button>
                    <button type="button" onClick={() => setAccepting(request)} className="dash-btn dash-btn-main">Accept</button>
                  </>
                )}
                {request.status === 'rejected' && !request.project_id && (
                  <button type="button" onClick={() => setStatus(request, 'pending')} className="dash-btn">Reopen</button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {accepting && (
        <EditDrawer
          title="Start the project"
          saveLabel="Accept and start"
          initial={{
            title: `${accepting.service_name} for ${accepting.client_name}`,
            description: accepting.requirements || '',
            budget: accepting.budget || '',
            assigned_to: '',
            deadline: '',
            priority: 'medium',
          }}
          onSave={accept}
          onClose={() => setAccepting(null)}
        >
          {(form) => <ProjectFields form={form} team={team} />}
        </EditDrawer>
      )}
    </>
  );
};

export default AdminRequests;
