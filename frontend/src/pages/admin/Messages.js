import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import useApi from '../../lib/useApi';
import { errorText } from '../../lib/api';
import { day, dayAndTime } from '../../lib/format';
import { Confirm, Empty, Filters, PageTitle, StatusTag, statusName, waiting } from '../../components/dash/ui';
import { useRefreshCounts } from '../../components/dash/DashShell';

const statuses = ['new', 'read', 'replied', 'archived'];

const replyLink = (message) =>
  `mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(`Re: ${message.subject || 'Your message to NOVA'}`)}&body=${encodeURIComponent(
    `Hi ${message.name},\n\n\n\nOn ${day(message.created_at)} you wrote:\n${message.message.slice(0, 1200)}`
  )}`;

const AdminMessages = () => {
  const list = useApi('/admin/messages');
  const { data: messages, reload, setData } = list;
  const refreshCounts = useRefreshCounts();
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState('inbox');
  const [search, setSearch] = useState('');
  const [removing, setRemoving] = useState(null);
  const openId = Number(params.get('open'));
  const open = messages?.find((m) => m.id === openId);

  const setStatus = async (message, status) => {
    setData((rows) => rows.map((row) => (row.id === message.id ? { ...row, status } : row)));
    try {
      await axios.put(`/admin/messages/${message.id}`, { status });
      refreshCounts();
    } catch (error) {
      toast.error(errorText(error));
      reload();
    }
  };

  // Opening a new message counts as reading it.
  const openIsNew = open?.status === 'new';
  useEffect(() => {
    if (openIsNew) setStatus(open, 'read');
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when a new message is opened
  }, [openId, openIsNew]);

  const remove = async (message) => {
    await axios.delete(`/admin/messages/${message.id}`);
    toast.success('Message deleted');
    setParams({}, { replace: true });
    refreshCounts();
    await reload();
  };

  const words = search.trim().toLowerCase();
  const fits = (m, value) => (value === 'inbox' ? m.status !== 'archived' : m.status === value);
  const found = (messages || []).filter((m) => [m.name, m.email, m.subject, m.message].some((text) => text?.toLowerCase().includes(words)));
  const shown = found.filter((m) => fits(m, filter));

  return (
    <>
      <PageTitle title="Messages">What people sent through the contact form.</PageTitle>

      {waiting(list)}
      {messages?.length === 0 && <Empty title="No messages yet">When someone fills in the contact form, it lands here.</Empty>}

      {messages?.length > 0 && (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <Filters
              label="Status"
              value={filter}
              onChange={setFilter}
              options={['inbox', ...statuses].map((value) => ({
                value,
                label: value === 'inbox' ? 'Inbox' : statusName(value),
                count: found.filter((m) => fits(m, value)).length,
              }))}
            />
            <input type="search" aria-label="Search messages" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} className="input-field sm:!w-56" />
          </div>

          <div className="grid items-start gap-x-8 gap-y-6 border-t border-black lg:grid-cols-[20rem_1fr]">
            <ul className={open ? 'hidden lg:block' : ''}>
              {shown.length === 0 && <li className="py-6 text-neutral-700">No messages match.</li>}
              {shown.map((message) => (
                <li key={message.id} className="border-b border-neutral-300">
                  <button
                    type="button"
                    onClick={() => setParams({ open: message.id })}
                    aria-current={message.id === openId}
                    className={`block w-full px-3 py-3 text-left ${message.id === openId ? 'bg-nova-400' : 'hover:bg-nova-100'}`}
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className="truncate font-semibold">{message.name}</span>
                      {message.status === 'new' ? <StatusTag status="new" /> : <span className="shrink-0 text-sm">{day(message.created_at)}</span>}
                    </span>
                    <span className="line-clamp-1 text-sm">{message.subject || message.message}</span>
                  </button>
                </li>
              ))}
            </ul>

            {open ? (
              <article className="min-w-0 pt-4 lg:sticky lg:top-4">
                <button type="button" onClick={() => setParams({})} className="dash-btn mb-4 lg:hidden">All messages</button>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="display text-3xl">{open.subject || 'No subject'}</h2>
                  <StatusTag status={open.status} />
                </div>
                <p className="mt-2 break-words">
                  {open.name}, {open.email}
                  {open.phone && <>, <a href={`tel:${open.phone.replace(/[^\d+]/g, '')}`} className="underline">{open.phone}</a></>}
                </p>
                <p className="text-sm text-neutral-700">{dayAndTime(open.created_at)}</p>
                <p className="mt-5 max-w-[68ch] whitespace-pre-wrap break-words text-lg">{open.message}</p>
                <div className="mt-7 flex flex-wrap gap-2">
                  <a href={replyLink(open)} className="dash-btn dash-btn-main">Reply by email</a>
                  {open.status !== 'replied' && (
                    <button type="button" onClick={() => setStatus(open, 'replied')} className="dash-btn">Mark as replied</button>
                  )}
                  <button type="button" onClick={() => setStatus(open, open.status === 'archived' ? 'read' : 'archived')} className="dash-btn">
                    {open.status === 'archived' ? 'Back to inbox' : 'Archive'}
                  </button>
                  <button type="button" onClick={() => setRemoving(open)} className="dash-btn dash-btn-danger">Delete</button>
                </div>
                <p className="mt-3 text-sm text-neutral-700">Replying opens your own email app with the address filled in.</p>
              </article>
            ) : (
              <p className="hidden pt-8 text-neutral-700 lg:block">Choose a message to read it.</p>
            )}
          </div>
        </>
      )}

      {removing && (
        <Confirm title="Delete this message?" action="Delete message" onConfirm={() => remove(removing)} onClose={() => setRemoving(null)}>
          The message from {removing.name} can’t be brought back. To clear it from the inbox, archive it instead.
        </Confirm>
      )}
    </>
  );
};

export default AdminMessages;
