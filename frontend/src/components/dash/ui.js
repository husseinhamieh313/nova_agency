import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, X } from 'lucide-react';
import { errorText } from '../../lib/api';
import useMeta from '../../lib/useMeta';

export const PageTitle = ({ title, children, action }) => {
  useMeta(`${title} | NOVA dashboard`);
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div>
        <h1 className="display text-4xl">{title}</h1>
        {children && <p className="mt-2 max-w-[64ch] text-neutral-700">{children}</p>}
      </div>
      {action}
    </header>
  );
};

export const Loading = () => (
  <p role="status" className="py-16 text-neutral-700">
    Loading
  </p>
);

// What to show while a page has no data yet; null once it has.
export const waiting = ({ data, error, reload }) => {
  if (data) return null;
  if (!error) return <Loading />;
  return (
    <div role="alert" className="border-2 border-red-700 p-6">
      <p className="font-semibold text-red-700">{error}</p>
      <button type="button" onClick={reload} className="dash-btn mt-4">
        Try again
      </button>
    </div>
  );
};

export const Empty = ({ title, children, action }) => (
  <div className="bg-nova-100 px-6 py-10">
    <h2 className="display text-2xl">{title}</h2>
    {children && <p className="mt-2 max-w-[56ch]">{children}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

const statusNames = {
  pending: 'Pending',
  in_progress: 'In progress',
  review: 'Review',
  completed: 'Completed',
  cancelled: 'Cancelled',
  approved: 'Accepted',
  rejected: 'Declined',
  new: 'New',
  read: 'Read',
  replied: 'Replied',
  archived: 'Archived',
};

const statusLooks = {
  pending: 'ring-1 ring-inset ring-black',
  in_progress: 'bg-nova-400',
  review: 'bg-black text-white',
  completed: 'bg-nova-100',
  approved: 'bg-nova-100',
  new: 'bg-nova-400',
  replied: 'bg-nova-100',
};

export const statusName = (status) => statusNames[status] || status;

export const StatusTag = ({ status }) => (
  <span className={`inline-block shrink-0 whitespace-nowrap rounded-sm px-2 py-0.5 text-sm font-semibold ${statusLooks[status] || 'bg-neutral-200'}`}>
    {statusName(status)}
  </span>
);

// Options: [{ value, label, count }]
export const Filters = ({ label, options, value, onChange }) => (
  <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
        className={`min-h-[40px] rounded px-3 text-[0.95rem] font-semibold ${
          option.value === value ? 'bg-black text-nova-400' : 'bg-neutral-100 hover:bg-nova-300'
        }`}
      >
        {option.label} <span className="font-normal tabular-nums">{option.count}</span>
      </button>
    ))}
  </div>
);

export const Toggle = ({ checked, onChange, label, text, disabled }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold disabled:opacity-60"
  >
    <span className={`flex h-6 w-10 items-center rounded-full border-2 border-black px-0.5 ${checked ? 'bg-nova-400' : 'bg-white'}`}>
      <span className={`h-4 w-4 rounded-full bg-black transition-transform duration-150 ${checked ? 'translate-x-4' : ''}`} />
    </span>
    {text}
  </button>
);

export const MoveButtons = ({ name, first, last, onMove, disabled }) => (
  <div className="flex flex-col">
    {[
      { by: -1, label: `Move ${name} up`, off: first, Icon: ArrowUp },
      { by: 1, label: `Move ${name} down`, off: last, Icon: ArrowDown },
    ].map(({ by, label, off, Icon }) => (
      <button
        key={by}
        type="button"
        aria-label={label}
        disabled={off || disabled}
        onClick={() => onMove(by)}
        className="flex h-8 w-8 items-center justify-center rounded hover:bg-nova-300 disabled:opacity-25 disabled:hover:bg-transparent"
      >
        <Icon className="h-4 w-4" />
      </button>
    ))}
  </div>
);

const useModal = () => {
  const dialog = useRef(null);
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      node.close();
    };
  }, []);
  return dialog;
};

// Asks before something that can't be undone.
export const Confirm = ({ title, children, action, onConfirm, onClose }) => {
  const dialog = useModal();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const confirm = async () => {
    setBusy(true);
    setError('');
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="confirm-title"
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}
      className="dash-dialog m-auto w-[min(30rem,calc(100vw-2rem))] p-6"
    >
      <h2 id="confirm-title" className="display text-2xl">{title}</h2>
      <p className="mt-3">{children}</p>
      {error && <p role="alert" className="mt-3 font-semibold text-red-700">{error}</p>}
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onClose} className="dash-btn">Keep it</button>
        <button type="button" onClick={confirm} disabled={busy} className="dash-btn dash-btn-danger">{action}</button>
      </div>
    </dialog>
  );
};

// A form that slides in from the side. `children` and `aside` are functions that
// get { values, set, bind }: bind('title') connects an input to a value.
export const EditDrawer = ({ title, initial, saveLabel = 'Save', onSave, onClose, onDelete, aside, children }) => {
  const dialog = useModal();
  const [values, setValues] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const set = (changes) => {
    setDirty(true);
    setLeaving(false);
    setValues((old) => ({ ...old, ...changes }));
  };
  const bind = (name) => ({ name, value: values[name] ?? '', onChange: (event) => set({ [name]: event.target.value }) });
  const form = { values, set, bind, setBusy };

  const close = () => {
    if (busy) return;
    if (dirty && !leaving) setLeaving(true);
    else onClose();
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setLeaving(false);
    try {
      await onSave(values);
      onClose();
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="drawer-title"
      onCancel={(event) => {
        if (event.target !== dialog.current) return; // a file picker inside the form was cancelled
        event.preventDefault();
        close();
      }}
      className={`dash-dialog dash-drawer ${aside ? 'w-[min(60rem,100vw)]' : 'w-[min(34rem,100vw)]'}`}
    >
      <form onSubmit={submit} className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-black px-5 py-3 sm:px-7">
          <h2 id="drawer-title" className="display text-2xl">{title}</h2>
          <button type="button" onClick={close} aria-label="Close" className="-mr-2 flex h-11 w-11 items-center justify-center rounded hover:bg-nova-300">
            <X className="h-6 w-6" />
          </button>
        </div>
        <div className={`grow overflow-y-auto ${aside ? 'md:grid md:grid-cols-[1fr_22rem]' : ''}`}>
          <div className="space-y-5 px-5 py-5 sm:px-7">{children(form)}</div>
          {aside && <div className="bg-neutral-100 px-5 py-5 sm:px-7">{aside(form)}</div>}
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-black px-5 py-3 sm:px-7">
          {leaving ? (
            <p role="alert" className="mr-auto font-semibold">Close without saving?</p>
          ) : (
            <p role="alert" className="mr-auto max-w-[26rem] font-semibold text-red-700">{error}</p>
          )}
          {leaving ? (
            <>
              {/* The keys stop React from turning the clicked button into the save button, which would submit the form. */}
              <button key="discard" type="button" onClick={onClose} className="dash-btn dash-btn-danger">Discard changes</button>
              <button key="stay" type="button" onClick={() => setLeaving(false)} className="dash-btn">Keep editing</button>
            </>
          ) : (
            <>
              {onDelete && <button key="delete" type="button" onClick={onDelete} disabled={busy} className="dash-btn dash-btn-danger">Delete</button>}
              <button key="save" type="submit" disabled={busy} className="dash-btn dash-btn-main">{busy ? 'Saving' : saveLabel}</button>
            </>
          )}
        </div>
      </form>
    </dialog>
  );
};
