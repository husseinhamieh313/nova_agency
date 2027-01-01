import React from 'react';

// Bright green tile, black writing. Drop the original logo file in here to
// replace it everywhere at once.
const Logo = ({ className = '', bare = false }) => (
  <span
    className={`inline-flex items-center font-display text-2xl font-black leading-none text-black ${
      bare ? '' : 'rounded-sm bg-nova-400 px-2.5 py-2'
    } ${className}`}
    style={{ fontStretch: '120%', letterSpacing: '-0.03em' }}
  >
    NOVA
  </span>
);

export default Logo;
