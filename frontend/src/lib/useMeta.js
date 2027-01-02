import { useEffect } from 'react';

const setMeta = (selector, value) => {
  const tag = document.head.querySelector(selector);
  if (tag && value) tag.setAttribute('content', value);
};

// Per-page title and description for search results and shared links.
export default function useMeta(title, description) {
  useEffect(() => {
    document.title = title;
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
  }, [title, description]);
}
