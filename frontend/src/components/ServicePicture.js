import React from 'react';
import { objectName } from './ServiceObject';
import socialWide from '../assets/services/social-media.webp';
import socialSquare from '../assets/services/social-media-square.webp';
import contentWide from '../assets/services/content-creation.webp';
import contentSquare from '../assets/services/content-creation-square.webp';
import marketingWide from '../assets/services/digital-marketing.webp';
import marketingSquare from '../assets/services/digital-marketing-square.webp';
import webWide from '../assets/services/web-development.webp';
import webSquare from '../assets/services/web-development-square.webp';
import brandWide from '../assets/services/brand-strategy.webp';
import brandSquare from '../assets/services/brand-strategy-square.webp';
import photoWide from '../assets/services/photography.webp';
import photoSquare from '../assets/services/photography-square.webp';

// Each picture comes in two crops: wide, with empty backdrop on the left for
// text, and square. `tone` is the panel colour that continues the backdrop.
const green = 'bg-nova-400 text-black';
const light = 'bg-[#eef0ee] text-black';
const dark = 'bg-black text-white';

const pictures = {
  'social-media': { wide: socialWide, square: socialSquare, tone: green },
  'content-creation': { wide: contentWide, square: contentSquare, tone: light },
  'digital-marketing': { wide: marketingWide, square: marketingSquare, tone: dark },
  'web-development': { wide: webWide, square: webSquare, tone: green },
  'brand-strategy': { wide: brandWide, square: brandSquare, tone: light },
  photography: { wide: photoWide, square: photoSquare, tone: dark },
};

export const pictureFor = (slug) => pictures[objectName(slug)];

// `wideWhen` is the media query that switches from the square crop to the wide one.
const ServicePicture = ({ slug, wideWhen, eager = false, className = '' }) => {
  const { wide, square } = pictureFor(slug);
  const image = (
    <img
      src={square}
      alt=""
      width="1000"
      height="1000"
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={className}
    />
  );
  if (!wideWhen) return image;
  return (
    <picture>
      <source media={wideWhen} srcSet={wide} width="1920" height="1200" />
      {image}
    </picture>
  );
};

export default ServicePicture;
