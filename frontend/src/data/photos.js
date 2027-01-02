import set from '../assets/photos/set.webp';
import social1 from '../assets/photos/social-media-1.webp';
import social2 from '../assets/photos/social-media-2.webp';
import content2 from '../assets/photos/content-creation-2.webp';
import marketing1 from '../assets/photos/digital-marketing-1.webp';
import marketing2 from '../assets/photos/digital-marketing-2.webp';
import web1 from '../assets/photos/web-development-1.webp';
import web2 from '../assets/photos/web-development-2.webp';
import brand1 from '../assets/photos/brand-strategy-1.webp';
import brand2 from '../assets/photos/brand-strategy-2.webp';
import photo1 from '../assets/photos/photography-1.webp';
import photo2 from '../assets/photos/photography-2.webp';

// Stock photos that set the mood. Never caption them as Nova's own work or team.
// Sources and licence: src/assets/photos/SOURCES.md.

// Two for each service page, a wide one and a narrow one.
export const servicePhotos = {
  'social-media': [social2, social1],
  'content-creation': [set, content2],
  'digital-marketing': [marketing1, marketing2],
  'web-development': [web1, web2],
  'brand-strategy': [brand1, brand2],
  photography: [photo1, photo2],
};

// Home page: one photo that grows to fill the screen, and the eight around it.
export const wall = {
  middle: set,
  around: [photo2, social1, brand1, web1, marketing1, content2, photo1, brand2],
};

export const aboutPhoto = brand1;
