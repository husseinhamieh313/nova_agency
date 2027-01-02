import React from 'react';

// A full-width picture with a clear side for text. Each has two crops: wide, and
// square for narrow screens. `wideWhen` is the media query that picks the wide one.
const Scene = ({ wide, square, wideWhen, eager = false, className = '' }) => {
  const image = (
    <img src={square} alt="" width="1000" height="1000" loading={eager ? 'eager' : 'lazy'} decoding="async" className={className} />
  );
  if (!wideWhen) return image;
  return (
    <picture>
      <source media={wideWhen} srcSet={wide} width="1920" height="1200" />
      {image}
    </picture>
  );
};

export default Scene;
