import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import useApi from '../../lib/useApi';
import { errorText } from '../../lib/api';
import { refreshContent } from '../../data/content';
import Field from '../../components/Field';
import WorkTile, { WorkPicture, categoryLabel } from '../../components/WorkTile';
import { Confirm, EditDrawer, Empty, MoveButtons, PageTitle, Toggle, waiting } from '../../components/dash/ui';
import PictureField from '../../components/dash/PictureField';
import SelectField from '../../components/dash/SelectField';
import useOrder from '../../components/dash/useOrder';

// The home page shows the first ones on the list (see pages/Home.js).
const ON_HOME = 4;

const categories = ['branding', 'social-media', 'content-creation', 'marketing', 'web-dev', 'photography'];
const blank = { title: '', client_name: '', category: 'branding', description: '', project_url: '', image: '', is_visible: 1, is_concept: 0 };

const AdminPortfolio = () => {
  const list = useApi('/admin/portfolio');
  const { data: items, reload, setData } = list;
  const [panel, setPanel] = useState(null); // { item, remove }
  const changed = () => refreshContent('portfolio');
  const order = useOrder(list, '/admin/portfolio/order', changed);

  const save = async (values) => {
    if (values.id) await axios.put(`/admin/portfolio/${values.id}`, values);
    else await axios.post('/admin/portfolio', values);
    toast.success(values.is_visible ? 'Saved. It’s live on the site.' : 'Saved. It’s hidden from the site.');
    await Promise.all([reload(), changed()]);
  };

  const show = async (item, visible) => {
    const apply = (value) => setData((rows) => rows.map((row) => (row.id === item.id ? { ...row, is_visible: value } : row)));
    apply(visible ? 1 : 0);
    try {
      await axios.put(`/admin/portfolio/${item.id}`, { is_visible: visible });
      changed();
    } catch (error) {
      apply(item.is_visible);
      toast.error(errorText(error));
    }
  };

  const remove = async (item) => {
    await axios.delete(`/admin/portfolio/${item.id}`);
    toast.success('Project deleted');
    await Promise.all([reload(), changed()]);
  };

  const onHome = new Set((items || []).filter((item) => item.is_visible).slice(0, ON_HOME).map((item) => item.id));
  const known = [...new Set([...categories, ...(items || []).map((item) => item.category).filter(Boolean)])];

  return (
    <>
      <PageTitle
        title="Portfolio"
        action={
          <div className="flex flex-wrap gap-2">
            <Link to="/portfolio" className="dash-btn">See it on the site</Link>
            <button type="button" onClick={() => setPanel({ item: blank })} className="dash-btn dash-btn-main">Add project</button>
          </div>
        }
      >
        The projects visitors see. The first four showing are also on the home page.
      </PageTitle>

      {waiting(list)}
      {items?.length === 0 && (
        <Empty
          title="No projects yet"
          action={<button type="button" onClick={() => setPanel({ item: blank })} className="dash-btn dash-btn-main">Add the first one</button>}
        >
          Add a title, a few words and a picture. Without a picture, the site makes a cover with the client’s name on it.
        </Empty>
      )}

      {items?.length > 0 && (
        <ul className="border-t border-black">
          {items.map((item, i) => (
            <li key={item.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-neutral-300 py-3">
              <MoveButtons name={item.title} first={i === 0} last={i === items.length - 1} disabled={order.saving} onMove={(by) => order.move(i, by)} />
              <div className={`relative aspect-[4/3] w-24 shrink-0 overflow-clip bg-neutral-200 ${item.is_visible ? '' : 'opacity-50 grayscale'}`}>
                <WorkPicture item={item} />
              </div>
              <div className="min-w-0 grow basis-48">
                <h2 className="text-lg font-semibold leading-snug">{item.title}</h2>
                <p className="text-sm text-neutral-700">
                  {[item.is_concept && 'Concept', item.category && categoryLabel(item.category), item.client_name].filter(Boolean).join(', ')}
                </p>
              </div>
              {onHome.has(item.id) && <span className="rounded-sm bg-nova-100 px-2 py-0.5 text-sm font-semibold">Home page</span>}
              <div className="w-28">
                <Toggle checked={Boolean(item.is_visible)} onChange={(on) => show(item, on)} label={`Show ${item.title} on the site`} text={item.is_visible ? 'Showing' : 'Hidden'} />
              </div>
              <button type="button" onClick={() => setPanel({ item })} aria-label={`Edit ${item.title}`} className="dash-btn">Edit</button>
            </li>
          ))}
        </ul>
      )}

      {panel && !panel.remove && (
        <EditDrawer
          title={panel.item.id ? 'Edit project' : 'Add project'}
          initial={panel.item}
          onSave={save}
          onClose={() => setPanel(null)}
          onDelete={panel.item.id ? () => setPanel({ ...panel, remove: true }) : undefined}
          aside={({ values }) => (
            <>
              <p className="mb-3 font-semibold">How it looks on the site</p>
              <div className="pointer-events-none">
                <WorkTile item={{ ...values, title: values.title || 'Project title', project_url: '' }} heading="p" />
              </div>
            </>
          )}
        >
          {({ values, set, bind, setBusy }) => (
            <>
              <Field label="Title" maxLength={200} {...bind('title')} />
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Client" optional maxLength={100} {...bind('client_name')} />
                <SelectField label="Category" options={known.map((value) => ({ value, label: categoryLabel(value) }))} {...bind('category')} />
              </div>
              <Field label="Description" as="textarea" rows={3} optional maxLength={2000} {...bind('description')} />
              <PictureField
                value={values.image}
                onChange={(image) => set({ image })}
                onBusy={setBusy}
                note="Shown at 4:3, so wide pictures work best. Without one, the site makes a cover with the client’s name."
              />
              <Field label="Link to the project" type="url" optional maxLength={255} placeholder="https://" {...bind('project_url')} />
              <div className="flex flex-wrap gap-x-8">
                <Toggle checked={Boolean(values.is_visible)} onChange={(on) => set({ is_visible: on ? 1 : 0 })} text="Show on the site" />
                <Toggle checked={Boolean(values.is_concept)} onChange={(on) => set({ is_concept: on ? 1 : 0 })} text="Concept for a made-up client" />
              </div>
            </>
          )}
        </EditDrawer>
      )}

      {panel?.remove && (
        <Confirm title={`Delete ${panel.item.title}?`} action="Delete project" onConfirm={() => remove(panel.item)} onClose={() => setPanel(null)}>
          It disappears from the site and can’t be brought back. To take it off for a while, hide it instead.
        </Confirm>
      )}
    </>
  );
};

export default AdminPortfolio;
