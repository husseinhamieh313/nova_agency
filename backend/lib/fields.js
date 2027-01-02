// Turns a request body into safe column values. Only the fields that were sent
// are checked and returned, so the same rules serve creating and editing.

class InputError extends Error {}

const clean = (value) => (typeof value === 'string' ? value.trim() : value);
const isBlank = (value) => value === undefined || value === null || value === '';

const text = (label, max, { required = false } = {}) => (raw) => {
  const value = clean(raw);
  if (isBlank(value)) {
    if (required) throw new InputError(`${label} can’t be empty.`);
    return null;
  }
  if (typeof value !== 'string') throw new InputError(`${label} has to be text.`);
  if (value.length > max) throw new InputError(`${label} can be at most ${max} characters.`);
  return value;
};

const email = (label) => (raw) => {
  const value = text(label, 100, { required: true })(raw);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new InputError(`${label} isn’t a valid email address.`);
  return value;
};

// Only web links: anything else (javascript:, data:) would run on the public site.
const link = (label) => (raw) => {
  const value = text(label, 255)(raw);
  if (value && !/^https?:\/\/[^\s]+$/i.test(value)) throw new InputError(`${label} has to start with http:// or https://.`);
  return value;
};

// A picture uploaded here, or one that is already on the web.
const image = (label) => (raw) => {
  const value = text(label, 255)(raw);
  if (value && !/^(\/uploads\/[\w-]+\.\w+|https?:\/\/[^\s]+)$/i.test(value)) throw new InputError(`${label} isn’t a valid picture.`);
  return value;
};

const slug = (label) => (raw) => {
  const value = text(label, 100, { required: true })(raw);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)) {
    throw new InputError(`${label} can only use small letters, numbers and dashes.`);
  }
  return value;
};

const oneOf = (label, options) => (raw) => {
  if (!options.includes(raw)) throw new InputError(`${label} isn’t one of the choices.`);
  return raw;
};

const number = (label, min, max, { required = false, whole = false } = {}) => (raw) => {
  const given = clean(raw);
  if (isBlank(given)) {
    if (required) throw new InputError(`Choose a ${label.toLowerCase()}.`);
    return null;
  }
  const value = Number(given);
  if (!Number.isFinite(value) || (whole && !Number.isInteger(value)) || value < min || value > max) {
    throw new InputError(`${label} has to be a number from ${min} to ${max}.`);
  }
  return value;
};

const id = (label, options) => number(label, 1, 2147483647, { whole: true, ...options });

const date = (label) => (raw) => {
  const value = clean(raw);
  if (isBlank(value)) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) throw new InputError(`${label} isn’t a valid date.`);
  return value;
};

const flag = (raw) => (raw === true || raw === 1 || raw === '1' || raw === 'true' ? 1 : 0);

const textList = (label, maxItems, maxLength) => (raw) => {
  if (!Array.isArray(raw)) throw new InputError(`${label} has to be a list.`);
  const items = raw.map(text(label, maxLength)).filter(Boolean);
  if (items.length > maxItems) throw new InputError(`${label} can have at most ${maxItems} lines.`);
  return items;
};

// Rows of short text, such as { name, role }. Rows left completely empty are dropped.
const rows = (label, maxItems, columns) => (raw) => {
  if (!Array.isArray(raw)) throw new InputError(`${label} has to be a list.`);
  const items = raw
    .map((row) => Object.fromEntries(columns.map((name) => [name, text(label, 100)(row?.[name])])))
    .filter((row) => columns.some((name) => row[name]));
  if (items.some((row) => columns.some((name) => !row[name]))) throw new InputError(`${label}: fill in every box, or clear the row.`);
  if (items.length > maxItems) throw new InputError(`${label} can have at most ${maxItems} rows.`);
  return items;
};

// `all` checks every rule, for new rows; otherwise only what was sent.
const read = (rules, body, { all = false } = {}) => {
  const values = {};
  for (const [name, rule] of Object.entries(rules)) {
    if (all || body?.[name] !== undefined) values[name] = rule(body?.[name]);
  }
  return values;
};

module.exports = { InputError, read, text, email, link, image, slug, oneOf, number, id, date, flag, textList, rows };
