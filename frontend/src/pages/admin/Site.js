import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';
import useApi from '../../lib/useApi';
import { errorText } from '../../lib/api';
import { refreshContent } from '../../data/content';
import { siteDefaults } from '../../data/site';
import Field from '../../components/Field';
import { PageTitle, waiting } from '../../components/dash/ui';

const Section = ({ title, note, children }) => (
  <section className="grid gap-x-10 gap-y-4 border-t border-black py-6 lg:grid-cols-[14rem_1fr]">
    <div>
      <h2 className="display text-2xl">{title}</h2>
      <p className="mt-2 text-sm text-neutral-700">{note}</p>
    </div>
    <div className="max-w-2xl">{children}</div>
  </section>
);

// Rows of two boxes each, such as a name and a role.
const Rows = ({ rows, columns, add, onChange }) => (
  <div className="space-y-2">
    {rows.map((row, i) => (
      <div key={i} className="flex items-center gap-2">
        {columns.map((column) => (
          <input
            key={column.name}
            aria-label={`${column.label}, row ${i + 1}`}
            placeholder={column.label}
            maxLength={100}
            value={row[column.name] || ''}
            onChange={(event) => onChange(rows.map((old, j) => (j === i ? { ...old, [column.name]: event.target.value } : old)))}
            className="input-field min-w-0"
          />
        ))}
        <button type="button" onClick={() => onChange(rows.filter((_, j) => j !== i))} aria-label={`Remove row ${i + 1}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded hover:bg-nova-300">
          <X className="h-5 w-5" />
        </button>
      </div>
    ))}
    <button type="button" onClick={() => onChange([...rows, {}])} className="dash-btn">{add}</button>
  </div>
);

const AdminSite = () => {
  const saved = useApi('/admin/site');
  const [values, setValues] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (saved.data) setValues({ ...siteDefaults, ...saved.data });
  }, [saved.data]);

  // Closing the tab would lose what was typed.
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const title = (
    <PageTitle title="Site details" action={<Link to="/about" className="dash-btn">See the About page</Link>}>
      Contact details, the team and your figures, wherever they appear on the site.
    </PageTitle>
  );
  if (!values) return <>{title}{waiting(saved)}</>;

  const set = (changes) => {
    setDirty(true);
    setValues((old) => ({ ...old, ...changes }));
  };
  const bind = (name) => ({ name, value: values[name] ?? '', onChange: (event) => set({ [name]: event.target.value }) });

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await axios.put('/admin/site', values);
      setValues({ ...siteDefaults, ...data });
      setDirty(false);
      toast.success('Saved. It’s live on the site.');
      refreshContent('site');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save}>
      {title}
      <Section title="Contact" note="On the Contact page and at the bottom of every page.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Email" type="email" maxLength={100} {...bind('email')} />
          <Field label="Support email" type="email" maxLength={100} {...bind('supportEmail')} />
          <Field label="Phone" type="tel" maxLength={40} {...bind('phone')} />
          <Field label="Location" maxLength={100} {...bind('location')} />
        </div>
        <div className="mt-5">
          <Field
            label="Opening hours"
            name="hours"
            as="textarea"
            rows={2}
            optional
            note="One line for each, such as: Saturday, 10:00 to 16:00"
            value={values.hours.join('\n')}
            onChange={(event) => set({ hours: event.target.value.split('\n') })}
          />
        </div>
      </Section>
      <Section title="Team" note="On the About page, in this order.">
        <Rows rows={values.team} columns={[{ name: 'name', label: 'Name' }, { name: 'role', label: 'Role' }]} add="Add person" onChange={(team) => set({ team })} />
      </Section>
      <Section title="Figures" note="On the About page. The section stays off the site until you add one.">
        <Rows rows={values.stats} columns={[{ name: 'value', label: 'Number, such as 12' }, { name: 'label', label: 'What it counts' }]} add="Add figure" onChange={(stats) => set({ stats })} />
      </Section>
      <div className="sticky bottom-0 flex flex-wrap items-center gap-4 border-t border-black bg-white py-3">
        <button type="submit" disabled={busy || !dirty} className="dash-btn dash-btn-main">{busy ? 'Saving' : 'Save changes'}</button>
        <p role="status" className={`font-semibold ${error ? 'text-red-700' : 'text-neutral-700'}`}>{error || (dirty ? 'Not saved yet' : 'Everything is saved')}</p>
      </div>
    </form>
  );
};

export default AdminSite;
