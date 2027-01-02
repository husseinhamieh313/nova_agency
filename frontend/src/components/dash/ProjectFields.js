import React from 'react';
import Field from '../Field';
import SelectField from './SelectField';
import { statusName } from './ui';

const priorities = ['low', 'medium', 'high', 'urgent'].map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }));
const person = (user) => ({ value: user.id, label: user.full_name });

// Without `clients` and `stages` it is the short form for accepting a request.
const ProjectFields = ({ form: { values, bind }, clients, team, services, stages }) => (
  <>
    <Field label="Title" maxLength={200} {...bind('title')} />
    {clients && (
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField label="Client" placeholder="Choose a client" options={clients.map(person)} {...bind('client_id')} />
        <SelectField label="Service" optional placeholder="None" options={services.map((s) => ({ value: s.id, label: s.title }))} {...bind('service_id')} />
      </div>
    )}
    <Field label="Description" as="textarea" rows={3} optional maxLength={5000} {...bind('description')} />
    {stages && (
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField label="Stage" options={stages.map((value) => ({ value, label: statusName(value) }))} {...bind('status')} />
        <div>
          <label htmlFor="progress" className="mb-2 block font-semibold">
            Progress <span className="font-normal tabular-nums">{values.progress || 0}%</span>
          </label>
          <input id="progress" type="range" min="0" max="100" step="5" className="h-10 w-full accent-black" {...bind('progress')} />
        </div>
      </div>
    )}
    <div className="grid gap-5 sm:grid-cols-2">
      <SelectField label="Who’s on it" optional placeholder="No one yet" options={team.map(person)} {...bind('assigned_to')} />
      <SelectField label="Priority" options={priorities} {...bind('priority')} />
      <Field label="Deadline" type="date" optional {...bind('deadline')} />
      <Field label="Budget in dollars" type="number" min="0" step="any" optional {...bind('budget')} />
    </div>
  </>
);

export default ProjectFields;
