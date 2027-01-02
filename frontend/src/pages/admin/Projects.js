import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import useApi from '../../lib/useApi';
import { errorText } from '../../lib/api';
import { day, isLate, money } from '../../lib/format';
import { Confirm, EditDrawer, Empty, Filters, PageTitle, statusName, waiting } from '../../components/dash/ui';
import ProjectFields from '../../components/dash/ProjectFields';

const stages = ['pending', 'in_progress', 'review', 'completed', 'cancelled'];
const blank = { title: '', description: '', client_id: '', assigned_to: '', service_id: '', deadline: '', budget: '', priority: 'medium', status: 'pending', progress: 0 };

const AdminProjects = () => {
  const list = useApi('/admin/projects');
  const people = useApi('/admin/users');
  const services = useApi('/admin/services');
  const { data: projects, reload, setData } = list;
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [panel, setPanel] = useState(null); // { project, remove }
  const stage = stages.includes(params.get('stage')) ? params.get('stage') : 'all';

  // Links from the overview open one project.
  const wanted = Number(params.get('edit'));
  useEffect(() => {
    if (!wanted || !projects) return;
    const project = projects.find((p) => p.id === wanted);
    if (project) setPanel({ project });
    setParams({}, { replace: true });
  }, [wanted, projects, setParams]);

  const clients = (people.data?.users || []).filter((u) => u.role === 'client');
  const team = (people.data?.users || []).filter((u) => u.role === 'team_member');

  const save = async (values) => {
    if (values.id) await axios.put(`/admin/projects/${values.id}`, values);
    else await axios.post('/admin/projects', values);
    toast.success('Project saved');
    await reload();
  };

  const moveTo = async (project, status) => {
    const change = { status, ...(status === 'completed' ? { progress: 100 } : {}) };
    setData((rows) => rows.map((row) => (row.id === project.id ? { ...row, ...change } : row)));
    try {
      await axios.put(`/admin/projects/${project.id}`, change);
    } catch (error) {
      toast.error(errorText(error));
      reload();
    }
  };

  const remove = async (project) => {
    await axios.delete(`/admin/projects/${project.id}`);
    toast.success('Project deleted');
    await reload();
  };

  const words = search.trim().toLowerCase();
  const found = (projects || []).filter((p) => [p.title, p.client_name, p.assigned_to_name].some((text) => text?.toLowerCase().includes(words)));
  const shown = found.filter((p) => stage === 'all' || p.status === stage);

  const noClients = people.data && !clients.length;
  const add = noClients ? (
    <Link to="/admin/users?add=client" className="dash-btn dash-btn-main">Add a client</Link>
  ) : (
    <button type="button" onClick={() => setPanel({ project: blank })} disabled={!people.data} className="dash-btn dash-btn-main">Add project</button>
  );

  return (
    <>
      <PageTitle title="Client projects" action={add}>
        Work in progress for your clients. They see the stage and progress in their own account; visitors to the site don’t.
      </PageTitle>

      {waiting(list)}
      {projects?.length === 0 && (
        <Empty title="No client projects yet" action={add}>
          {noClients ? 'A project belongs to a client, so add one first.' : 'Start one here, or accept a request from a client.'}
        </Empty>
      )}

      {projects?.length > 0 && (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <Filters
              label="Stage"
              value={stage}
              onChange={(value) => setParams(value === 'all' ? {} : { stage: value }, { replace: true })}
              options={['all', ...stages].map((value) => ({
                value,
                label: value === 'all' ? 'All' : statusName(value),
                count: value === 'all' ? found.length : found.filter((p) => p.status === value).length,
              }))}
            />
            <input type="search" aria-label="Search projects" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} className="input-field sm:!w-56" />
          </div>

          {shown.length === 0 ? (
            <p className="bg-nova-100 px-5 py-6">No projects match.</p>
          ) : (
            <div className="relative overflow-x-auto">
              <table className="w-full min-w-[820px] text-left">
                <thead>
                  <tr className="border-b border-black text-sm">
                    {['Project', 'Stage', 'Progress', 'Who’s on it', 'Deadline', 'Budget'].map((name) => (
                      <th key={name} scope="col" className={`py-2 pr-4 font-semibold ${name === 'Budget' ? 'text-right' : ''}`}>{name}</th>
                    ))}
                    <th scope="col"><span className="sr-only">Edit</span></th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((project) => (
                    <tr key={project.id} className="border-b border-neutral-300">
                      <th scope="row" className="max-w-[18rem] py-2.5 pr-4 font-normal">
                        <button type="button" onClick={() => setPanel({ project })} className="block text-left font-semibold leading-snug underline-offset-4 hover:underline">
                          {project.title}
                        </button>
                        <span className="text-sm text-neutral-700">{project.client_name}</span>
                      </th>
                      <td className="pr-4">
                        <select
                          aria-label={`Stage of ${project.title}`}
                          value={project.status}
                          onChange={(e) => moveTo(project, e.target.value)}
                          className="min-h-[40px] rounded border border-neutral-500 bg-white px-2 text-[0.95rem] font-semibold"
                        >
                          {stages.map((value) => <option key={value} value={value}>{statusName(value)}</option>)}
                        </select>
                      </td>
                      <td className="pr-4">
                        <span className="flex items-center gap-2 text-sm tabular-nums">
                          <span className="h-2 w-20 bg-neutral-200" aria-hidden="true">
                            <span className="block h-full bg-nova-500" style={{ width: `${project.progress || 0}%` }} />
                          </span>
                          {project.progress || 0}%
                        </span>
                      </td>
                      <td className="pr-4 text-[0.95rem]">{project.assigned_to_name || <span className="text-neutral-700">No one yet</span>}</td>
                      <td className={`whitespace-nowrap pr-4 text-[0.95rem] ${isLate(project) ? 'font-semibold text-red-700' : ''}`}>
                        {project.deadline ? day(project.deadline) : 'None'}
                        {isLate(project) && ', late'}
                      </td>
                      <td className="pr-4 text-right text-[0.95rem] tabular-nums">{project.budget ? money(project.budget) : ''}</td>
                      <td className="text-right">
                        <button type="button" onClick={() => setPanel({ project })} aria-label={`Edit ${project.title}`} className="dash-btn">Edit</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {panel && !panel.remove && (
        <EditDrawer
          title={panel.project.id ? 'Edit client project' : 'Add client project'}
          initial={panel.project}
          onSave={save}
          onClose={() => setPanel(null)}
          onDelete={panel.project.id ? () => setPanel({ ...panel, remove: true }) : undefined}
        >
          {(form) => <ProjectFields form={form} clients={clients} team={team} services={services.data || []} stages={stages} />}
        </EditDrawer>
      )}

      {panel?.remove && (
        <Confirm title={`Delete ${panel.project.title}?`} action="Delete project" onConfirm={() => remove(panel.project)} onClose={() => setPanel(null)}>
          The project and all its messages with {panel.project.client_name} are deleted and can’t be brought back. To keep them, set the stage to Cancelled.
        </Confirm>
      )}
    </>
  );
};

export default AdminProjects;
