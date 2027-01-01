import React from 'react';
import social from '../assets/objects/social-media.webp';
import content from '../assets/objects/content-creation.webp';
import marketing from '../assets/objects/digital-marketing.webp';
import web from '../assets/objects/web-development.webp';
import brand from '../assets/objects/brand-strategy.webp';
import photography from '../assets/objects/photography.webp';

// Stills of the 3D objects in src/three/models.js, on a transparent background.
const stills = {
  'social-media': social,
  'content-creation': content,
  'digital-marketing': marketing,
  'web-development': web,
  'brand-strategy': brand,
  photography,
};

// Portfolio categories and service slugs both resolve to one of the six objects.
const aliases = {
  branding: 'brand-strategy',
  'web-dev': 'web-development',
  web: 'web-development',
  marketing: 'digital-marketing',
  content: 'content-creation',
  photo: 'photography',
};

export const objectName = (key) => {
  const slug = String(key || '').toLowerCase();
  return stills[slug] ? slug : aliases[slug] || 'brand-strategy';
};

const ServiceObject = ({ name, className = '', eager = false }) => (
  <img
    src={stills[objectName(name)]}
    alt=""
    width="960"
    height="960"
    loading={eager ? 'eager' : 'lazy'}
    decoding="async"
    draggable="false"
    className={className}
  />
);

export default ServiceObject;
