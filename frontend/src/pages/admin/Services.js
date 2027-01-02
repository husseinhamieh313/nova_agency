import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import useApi from '../../lib/useApi';
import { errorText } from '../../lib/api';
import { pictureName, pictureNames } from '../../lib/objectName';
import { refreshContent } from '../../data/content';
import Field from '../../components/Field';
import ServicePicture from '../../components/ServicePicture';
import { Confirm, EditDrawer, Empty, MoveButtons, PageTitle, Toggle, waiting } from '../../components/dash/ui';
import useOrder from '../../components/dash/useOrder';

const blank = {
  title: '', slug: '', description: '', long_description: '', features: [], price_range: '', delivery_time: '1 to 4 weeks', image: '', is_active: 1,
};

const toSlug = (text) =>
  text.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100);

// The price, editable in the list. Saves with Enter or the button.
const PriceBox = ({ service, onSave }) => {
  const saved = service.price_range || '';
  const [value, setValue] = useState(saved);
  const [busy, setBusy] = useState(false);
  useEffect(() => setValue(saved), [saved]);

  const submit = async (event) => {
    event.preventDefault();
    if (value.trim() === saved) return setValue(saved);
    setBusy(true);
    await onSave(value.trim());
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="flex w-full items-center gap-2 sm:w-[19rem]">
      <input
        aria-label={`Price of ${service.title}`}
        value={value}
        maxLength={50}
        placeholder="No price"
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => event.key === 'Escape' && setValue(saved)}
        className="input-field font-semibold tabular-nums"
      />
      <button type="submit" disabled={busy} className={`dash-btn dash-btn-main ${value.trim() === saved ? 'invisible' : ''}`}>
        Save
      </button>
    </form>
  );
};

const AdminServices = () => {
  const list = useApi('/admin/services');
  const { data: services, reload, setData } = list;
  const [params, setParams] = useSearchParams();
  const [panel, setPanel] = useState(null); // { service, remove }
  const changed = () => refreshContent('services');
  const order = useOrder(list, '/admin/services/order', changed);

  // "Edit this service" on the website lands here with the service open.
  const wanted = params.get('edit');
  useEffect(() => {
    if (!wanted || !services) return;
    const service = services.find((s) => s.slug === wanted);
    if (service) setPanel({ service });
    setParams({}, { replace: true });
  }, [wanted, services, setParams]);

  const save = async (values) => {
    const body = { ...values, features: values.features.map((line) => line.trim()).filter(Boolean) };
    if (values.id) await axios.put(`/admin/services/${values.id}`, body);
    else await axios.post('/admin/services', { ...body, slug: values.slug || toSlug(values.title) });
    toast.success(values.is_active ? 'Saved. It’s live on the site.' : 'Saved. It’s hidden from the site.');
    await Promise.all([reload(), changed()]);
  };

  const patch = async (service, change, message) => {
    const apply = (values) => setData((rows) => rows.map((row) => (row.id === service.id ? { ...row, ...values } : row)));
    apply(change);
    try {
      await axios.put(`/admin/services/${service.id}`, change);
      if (message) toast.success(message);
      changed();
    } catch (error) {
      apply(Object.fromEntries(Object.keys(change).map((name) => [name, service[name]])));
      toast.error(errorText(error));
    }
  };

  const remove = async (service) => {
    await axios.delete(`/admin/services/${service.id}`);
    toast.success('Service deleted');
    await Promise.all([reload(), changed()]);
  };

  const add = <button type="button" onClick={() => setPanel({ service: blank })} className="dash-btn dash-btn-main">Add service</button>;

  return (
    <>
      <PageTitle
        title="Services and prices"
        action={
          <div className="flex flex-wrap gap-2">
            <Link to="/services" className="dash-btn">See them on the site</Link>
            {add}
          </div>
        }
      >
        Change a price right in the list. The site shows it exactly as you type it.
      </PageTitle>

      {waiting(list)}
      {services?.length === 0 && <Empty title="No services yet" action={add}>Add what you offer, with a price range for each.</Empty>}

      {services?.length > 0 && (
        <ul className="border-t border-black">
          {services.map((service, i) => (
            <li key={service.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-neutral-300 py-2.5">
              <MoveButtons name={service.title} first={i === 0} last={i === services.length - 1} disabled={order.saving} onMove={(by) => order.move(i, by)} />
              <ServicePicture slug={pictureName(service)} className={`h-16 w-16 shrink-0 object-cover ${service.is_active ? '' : 'opacity-50 grayscale'}`} />
              <div className="min-w-0 grow basis-40">
                <h2 className="text-lg font-semibold leading-snug">{service.title}</h2>
                <p className="text-sm text-neutral-700">{service.delivery_time || 'No delivery time'}</p>
              </div>
              <PriceBox service={service} onSave={(price) => patch(service, { price_range: price }, `${service.title}: new price is live.`)} />
              <div className="w-28">
                <Toggle checked={Boolean(service.is_active)} onChange={(on) => patch(service, { is_active: on ? 1 : 0 })} label={`Show ${service.title} on the site`} text={service.is_active ? 'Showing' : 'Hidden'} />
              </div>
              <button type="button" onClick={() => setPanel({ service })} aria-label={`Edit ${service.title}`} className="dash-btn">Edit</button>
            </li>
          ))}
        </ul>
      )}

      {panel && !panel.remove && (
        <EditDrawer
          title={panel.service.id ? 'Edit service' : 'Add service'}
          initial={panel.service}
          onSave={save}
          onClose={() => setPanel(null)}
          onDelete={panel.service.id ? () => setPanel({ ...panel, remove: true }) : undefined}
        >
          {({ values, set, bind }) => (
            <>
              <Field label="Name" maxLength={100} {...bind('title')} />
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Price" optional maxLength={50} placeholder="$500 - $2,000/mo" {...bind('price_range')} />
                <Field label="Delivery time" optional maxLength={60} placeholder="1 to 4 weeks" {...bind('delivery_time')} />
              </div>
              <Field label="Short description" as="textarea" rows={2} maxLength={500} {...bind('description')} />
              <Field label="Full description" as="textarea" rows={4} optional maxLength={5000} {...bind('long_description')} />
              <Field
                label="What’s included"
                name="features"
                as="textarea"
                rows={6}
                optional
                note="One per line. The home page shows the first six."
                value={values.features.join('\n')}
                onChange={(event) => set({ features: event.target.value.split('\n') })}
              />
              <fieldset>
                <legend className="mb-1.5 font-semibold">Picture</legend>
                <div className="grid grid-cols-6 gap-2">
                  {pictureNames.map((name) => (
                    <label key={name} className="cursor-pointer">
                      <input
                        type="radio"
                        name="image"
                        checked={pictureName(values) === name}
                        onChange={() => set({ image: name })}
                        className="peer sr-only"
                      />
                      <ServicePicture slug={name} className="aspect-square w-full object-cover peer-checked:outline peer-checked:outline-4 peer-checked:outline-black peer-focus-visible:outline peer-focus-visible:outline-4 peer-focus-visible:outline-offset-4" />
                      <span className="sr-only">{name.replace(/-/g, ' ')}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              {!values.id && (
                <Field
                  label="Page address"
                  optional
                  maxLength={100}
                  placeholder={toSlug(values.title) || 'video-editing'}
                  note={`The page will be at /services/${values.slug || toSlug(values.title) || '…'}`}
                  {...bind('slug')}
                />
              )}
              <Toggle checked={Boolean(values.is_active)} onChange={(on) => set({ is_active: on ? 1 : 0 })} text="Show on the site" />
            </>
          )}
        </EditDrawer>
      )}

      {panel?.remove && (
        <Confirm title={`Delete ${panel.service.title}?`} action="Delete service" onConfirm={() => remove(panel.service)} onClose={() => setPanel(null)}>
          Its page disappears from the site and can’t be brought back. To take it off for a while, hide it instead.
        </Confirm>
      )}
    </>
  );
};

export default AdminServices;
