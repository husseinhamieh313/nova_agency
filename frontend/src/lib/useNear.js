import { useEffect } from 'react';

// Marks the section with `data-near` while it is on screen or close to it. The
// stylesheet gives its moving parts their own graphics layers only then, and its
// pictures start loading, so memory goes to what is about to be seen.
const useNear = (ref, dependency) => {
  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        root.toggleAttribute('data-near', entry.isIntersecting);
        if (!entry.isIntersecting) return;
        root.querySelectorAll('img[loading="lazy"]').forEach((image) => {
          image.loading = 'eager';
        });
      },
      { rootMargin: '75% 0px' }
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, [ref, dependency]);
};

export default useNear;
