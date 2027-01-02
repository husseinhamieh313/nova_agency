import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import useApi from '../../lib/useApi';
import { day } from '../../lib/format';
import { roleNames } from '../../lib/roles';
import { useAuth } from '../../context/AuthContext';
import Field from '../../components/Field';
import { Confirm, EditDrawer, Filters, PageTitle, Toggle, waiting } from '../../components/dash/ui';
import SelectField from '../../components/dash/SelectField';

const roles = Object.keys(roleNames);
const blank = { full_name: '', email: '', role: 'client', position: '', phone: '', password: '', is_active: 1 };
const projects = (count) => `${count} ${count === 1 ? 'project' : 'projects'}`;

const AdminUsers = () => {
  const { user: me } = useAuth();
  const list = useApi('/admin/users');
  const users = list.data?.users;
  const [params, setParams] = useSearchParams();
  const [role, setRole] = useState('all');
  const [search, setSearch] = useState('');
  const [panel, setPanel] = useState(null); // { person, remove }

  const adding = params.get('add');
  useEffect(() => {
    if (!adding) return;
    setPanel({ person: { ...blank, role: roles.includes(adding) ? adding : 'client' } });
    setParams({}, { replace: true });
  }, [adding, setParams]);

  const save = async ({ id, full_name, email, role: newRole, position, phone, password, is_active }) => {
    const body = { full_name, email, role: newRole, position, phone, password, is_active };
    if (id) await axios.put(`/admin/users/${id}`, body);
    else await axios.post('/admin/users', body);
    toast.success(id ? 'Saved' : 'Account created');
    await list.reload();
  };

  const remove = async (person) => {
    await axios.delete(`/admin/users/${person.id}`);
    toast.success('Account deleted');
    await list.reload();
  };

  const words = search.trim().toLowerCase();
  const found = (users || []).filter((u) => [u.full_name, u.email, u.position].some((text) => text?.toLowerCase().includes(words)));
  const shown = found.filter((u) => role === 'all' || u.role === role);

  return (
    <>
      <PageTitle title="People" action={<button type="button" onClick={() => setPanel({ person: blank })} className="dash-btn dash-btn-main">Add person</button>}>
        Everyone with an account. Clients see their own projects; team members see the ones you put them on.
      </PageTitle>

      {waiting(list)}
      {users && (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <Filters
              label="Role"
              value={role}
              onChange={setRole}
              options={['all', ...roles].map((value) => ({
                value,
                label: value === 'all' ? 'Everyone' : { admin: 'Admins', team_member: 'Team', client: 'Clients' }[value],
                count: value === 'all' ? found.length : found.filter((u) => u.role === value).length,
              }))}
            />
            <input type="search" aria-label="Search people" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} className="input-field sm:!w-56" />
          </div>

          <ul className="border-t border-black">
            {shown.length === 0 && <li className="py-6 text-neutral-700">No one matches.</li>}
            {shown.map((person) => (
              <li key={person.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-neutral-300 py-2.5">
                <div className="min-w-0 grow basis-56">
                  <h2 className="font-semibold">
                    {person.full_name}
                    {person.id === me.id && <span className="font-normal text-neutral-700"> (you)</span>}
                  </h2>
                  <p className="break-words text-sm text-neutral-700">{person.email}</p>
                </div>
                <p className="w-44 text-[0.95rem]">{person.position || roleNames[person.role]}</p>
                <p className="w-24 text-sm text-neutral-700">
                  {person.role === 'client' && projects(person.project_count)}
                  {person.role === 'team_member' && projects(person.assigned_count)}
                </p>
                <p className="w-32 text-sm text-neutral-700">{person.is_active ? `Since ${day(person.created_at)}` : <strong className="text-red-700">Can’t sign in</strong>}</p>
                <button type="button" onClick={() => setPanel({ person: { ...person, password: '' } })} aria-label={`Edit ${person.full_name}`} className="dash-btn">Edit</button>
              </li>
            ))}
          </ul>
        </>
      )}

      {panel && !panel.remove && (
        <EditDrawer
          title={panel.person.id ? 'Edit person' : 'Add person'}
          initial={panel.person}
          onSave={save}
          onClose={() => setPanel(null)}
          onDelete={panel.person.id && panel.person.id !== me.id ? () => setPanel({ ...panel, remove: true }) : undefined}
        >
          {({ values, set, bind }) => (
            <>
              <Field label="Name" maxLength={100} {...bind('full_name')} />
              <Field label="Email" type="email" maxLength={100} autoComplete="off" {...bind('email')} />
              {values.id !== me.id && (
                <SelectField label="Role" options={roles.map((value) => ({ value, label: roleNames[value] }))} {...bind('role')} />
              )}
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Position" optional maxLength={100} {...bind('position')} />
                <Field label="Phone" type="tel" optional maxLength={20} {...bind('phone')} />
              </div>
              <Field
                label={values.id ? 'New password' : 'Password'}
                type="password"
                minLength={8}
                autoComplete="new-password"
                optional={Boolean(values.id)}
                note={values.id ? 'Leave empty to keep the current one.' : 'At least 8 characters. Give it to them yourself; the site doesn’t email it.'}
                {...bind('password')}
              />
              {values.id && values.id !== me.id && (
                <Toggle checked={Boolean(values.is_active)} onChange={(on) => set({ is_active: on ? 1 : 0 })} text="Can sign in" />
              )}
            </>
          )}
        </EditDrawer>
      )}

      {panel?.remove && (
        <Confirm title={`Delete ${panel.person.full_name}?`} action="Delete account" onConfirm={() => remove(panel.person)} onClose={() => setPanel(null)}>
          {panel.person.project_count > 0
            ? `This also deletes their ${projects(panel.person.project_count)}, with all messages. To keep them, turn off “Can sign in” instead.`
            : 'The account can’t be brought back. To block it for a while, turn off “Can sign in” instead.'}
        </Confirm>
      )}
    </>
  );
};

export default AdminUsers;
