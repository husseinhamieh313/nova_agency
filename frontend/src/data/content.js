import { useEffect, useState } from 'react';
import axios from 'axios';
import '../lib/api';

// Website content saved in the dashboard. Each list is kept in memory and in the
// browser, so pages open with the last known version and update in place.
const sources = {
  services: '/public/services',
  portfolio: '/public/portfolio',
  site: '/public/site',
};

const FRESH_MS = 30 * 1000;
const key = (name) => `nova:${name}`;
const store = {};

const entry = (name) => {
  if (!store[name]) {
    let data;
    try {
      data = JSON.parse(localStorage.getItem(key(name))) ?? undefined;
    } catch (error) {
      data = undefined;
    }
    store[name] = { data, settled: data !== undefined, at: 0, pending: null, listeners: new Set() };
  }
  return store[name];
};

// Call after saving in the dashboard, so the website shows the change at once.
export const refreshContent = (name) => {
  const item = entry(name);
  const request = axios
    .get(sources[name])
    .then(({ data }) => {
      // Keep the same object when nothing changed: animations restart on a new one.
      if (JSON.stringify(data) !== JSON.stringify(item.data)) {
        item.data = data;
        try {
          localStorage.setItem(key(name), JSON.stringify(data));
        } catch (error) {
          // Private mode or a full disk: the copy in memory is enough.
        }
      }
      item.at = Date.now();
    })
    .catch(() => {}) // the last known version stays on screen
    .finally(() => {
      item.settled = true;
      if (item.pending === request) item.pending = null;
      item.listeners.forEach((listener) => listener({}));
    });
  item.pending = request;
  return request;
};

// `data` is undefined until something is known; `loading` ends either way.
export const useContent = (name) => {
  const item = entry(name);
  const [, update] = useState();

  useEffect(() => {
    item.listeners.add(update);
    if (!item.pending && Date.now() - item.at > FRESH_MS) refreshContent(name);
    return () => item.listeners.delete(update);
  }, [name, item]);

  return { data: item.data, loading: !item.settled };
};
