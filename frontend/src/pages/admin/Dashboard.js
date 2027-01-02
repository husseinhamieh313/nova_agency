import React from 'react';
import { Link } from 'react-router-dom';
import useApi from '../../lib/useApi';
import { day, isLate, isOpen, money } from '../../lib/format';
import { PageTitle, statusName, waiting } from '../../components/dash/ui';

const stages = ['pending', 'in_progress', 'review', 'completed'];

// Everything that waits for an answer or a decision, most urgent first.
const openTasks = ({ projects, requests, messages }) => [
  ...projects.filter(isLate).map((p) => ({
    key: `late-${p.id}`,
    to: `/admin/projects?edit=${p.id}`,
    tag: 'Late',
    title: p.title,
    detail: `Was due ${day(p.deadline)}`,
  })),
  ...requests.map((r) => ({
    key: `request-${r.id}`,
    to: '/admin/requests',
    tag: 'Request',
    title: `${r.client_name} wants ${r.service_name}`,
    detail: r.budget ? `Budget ${money(r.budget)}` : day(r.created_at),
  })),
  ...messages.map((m) => ({
    key: `message-${m.id}`,
    to: `/admin/messages?open=${m.id}`,
    tag: 'Message',
    title: m.subject ? `${m.name}: ${m.subject}` : m.name,
    detail: day(m.created_at),
  })),
  ...projects
    .filter((p) => isOpen(p) && !isLate(p) && !p.assigned_to)
    .map((p) => ({
      key: `nobody-${p.id}`,
      to: `/admin/projects?edit=${p.id}`,
      tag: 'No one on it',
      title: p.title,
      detail: p.deadline ? `Due ${day(p.deadline)}` : 'No deadline',
    })),
];

const AdminDashboard = () => {
  const overview = useApi('/admin/overview');
  const { data } = overview;
  const title = <PageTitle title="Overview" />;
  if (!data) return <>{title}{waiting(overview)}</>;

  const tasks = openTasks(data);
  const openBudget = data.projects.filter(isOpen).reduce((sum, p) => sum + Number(p.budget || 0), 0);
  const { portfolio_live: live, portfolio_total: total } = data.site;

  return (
    <>
      {title}
      <section aria-label="Client projects by stage" className="grid grid-cols-2 bg-black text-white sm:grid-cols-5">
        {stages.map((stage) => (
          <Link key={stage} to={`/admin/projects?stage=${stage}`} className="group p-4 hover:bg-nova-400 hover:text-black sm:p-5">
            <span className="display block text-4xl text-nova-400 group-hover:text-black">
              {data.projects.filter((p) => p.status === stage).length}
            </span>
            <span className="mt-1 block font-medium">{statusName(stage)}</span>
          </Link>
        ))}
        <div className="col-span-2 bg-neutral-900 p-4 sm:col-span-1 sm:p-5">
          <p className="display text-4xl">{money(openBudget)}</p>
          <p className="mt-1 font-medium">In open projects</p>
        </div>
      </section>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_24rem]">
        <section>
          <h2 className="display text-2xl">Waiting for you</h2>
          {tasks.length ? (
            <ul className="mt-3 border-t border-black">
              {tasks.slice(0, 10).map((task) => (
                <li key={task.key} className="border-b border-neutral-300">
                  <Link to={task.to} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-2 py-2.5 hover:bg-nova-100">
                    <span className={`w-28 shrink-0 text-sm font-semibold ${task.tag === 'Late' ? 'text-red-700' : 'text-neutral-700'}`}>{task.tag}</span>
                    <span className="min-w-0 grow basis-40 font-semibold">{task.title}</span>
                    <span className="text-sm text-neutral-700">{task.detail}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 bg-nova-100 px-5 py-6">Nothing right now. New messages and requests show up here.</p>
          )}
          {tasks.length > 10 && <p className="mt-3 text-neutral-700">And {tasks.length - 10} more.</p>}
        </section>

        <section>
          <h2 className="display text-2xl">On the site</h2>
          <dl className="mt-3 border-t border-black">
            {data.services.map((service) => (
              <div key={service.id} className="flex flex-wrap justify-between gap-x-4 border-b border-neutral-300 py-2 text-[0.95rem]">
                <dt className="font-medium">{service.title}</dt>
                <dd className="tabular-nums text-neutral-700">{service.price_range || 'No price'}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 border-b border-neutral-300 py-2 text-[0.95rem]">
              <dt className="font-medium">Portfolio projects</dt>
              <dd className="text-neutral-700">{live === total ? `${live} showing` : `${live} of ${total} showing`}</dd>
            </div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/admin/services" className="dash-btn">Edit prices</Link>
            <Link to="/admin/portfolio" className="dash-btn">Edit portfolio</Link>
          </div>
        </section>
      </div>
    </>
  );
};

export default AdminDashboard;
