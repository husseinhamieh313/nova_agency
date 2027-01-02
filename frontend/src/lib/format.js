const sameYear = (date) => date.getFullYear() === new Date().getFullYear();

// Deadlines arrive as plain days (2027-02-15): read them as local time, not UTC.
export const toDate = (value) => new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);

export const day = (value) => {
  if (!value) return '';
  const date = toDate(value);
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', ...(sameYear(date) ? {} : { year: 'numeric' }) });
};

export const dayAndTime = (value) =>
  `${day(value)}, ${new Date(value).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}`;

export const money = (value) =>
  Number(value).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

const startOfToday = () => new Date().setHours(0, 0, 0, 0);

export const isOpen = (project) => !['completed', 'cancelled'].includes(project.status);
export const isLate = (project) => isOpen(project) && Boolean(project.deadline) && toDate(project.deadline) < startOfToday();
