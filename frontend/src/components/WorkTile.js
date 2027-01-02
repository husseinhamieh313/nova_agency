import React from 'react';
import objectName from '../lib/objectName';
import { mediaUrl } from '../lib/api';
import post from '../assets/covers/post.webp';
import clapper from '../assets/covers/clapper.webp';
import billboard from '../assets/covers/billboard.webp';
import monitor from '../assets/covers/monitor.webp';
import bag from '../assets/covers/bag.webp';
import frame from '../assets/covers/frame.webp';

export const categoryLabel = (category) => {
  const text = String(category || '').replace(/-/g, ' ').replace('web dev', 'web development');
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const isConcept = (item) => Boolean(item.is_concept);

// Cover used until a project has its own image: a blank object for that kind of
// work, with the client's name set on it. `area` is the blank part of the
// picture in percent: left, top, width, height.
const covers = {
  'social-media': { src: post, area: [28.7, 25.3, 42.6, 44.2], ink: 'text-black' },
  'content-creation': { src: clapper, area: [27.6, 44, 44.8, 29.8], ink: 'text-nova-400' },
  'digital-marketing': { src: billboard, area: [12.9, 22.3, 74.1, 41.5], ink: 'text-black' },
  'web-development': { src: monitor, area: [15.2, 22.4, 69.5, 31.6], ink: 'text-black' },
  'brand-strategy': { src: bag, area: [29.9, 39.7, 40.3, 37.2], ink: 'text-nova-400' },
  photography: { src: frame, area: [27.3, 26.8, 45.4, 44.3], ink: 'text-nova-400' },
};

const Cover = ({ name, category }) => {
  const { src, area, ink } = covers[objectName(category)];
  const words = String(name || '').split(/\s+/);
  const longest = Math.max(...words.map((word) => word.length), 1);
  return (
    <>
      <img src={src} alt="" width="1100" height="825" loading="lazy" decoding="async" className="h-full w-full object-cover" />
      <div
        className="absolute flex items-center justify-center [container-type:size]"
        style={{ left: `${area[0]}%`, top: `${area[1]}%`, width: `${area[2]}%`, height: `${area[3]}%` }}
        aria-hidden="true"
      >
        <p
          className={`display text-center !leading-[0.95] ${ink}`}
          style={{ fontSize: `min(${(150 / longest).toFixed(1)}cqw, ${(88 / words.length).toFixed(1)}cqh)` }}
        >
          {words.map((word, i) => (
            <span key={i} className="block">
              {word}
            </span>
          ))}
        </p>
      </div>
    </>
  );
};

export const WorkPicture = ({ item }) =>
  item.image ? (
    <img src={mediaUrl(item.image)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
  ) : (
    <Cover name={item.client_name || item.title} category={item.category} />
  );

const WorkTile = ({ item, dark = false, heading: Heading = 'h3' }) => {
  const quiet = dark ? 'text-neutral-300' : 'text-neutral-700';
  const concept = isConcept(item);
  const body = (
    <>
      <div className="relative aspect-[4/3] overflow-clip bg-neutral-200">
        <div className="h-full w-full transition-transform duration-700 ease-nova group-hover:scale-[1.04]">
          <WorkPicture item={item} />
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <Heading className="display text-2xl sm:text-3xl">{item.title}</Heading>
        <p className={quiet}>
          {concept && 'Concept, '}
          {concept ? categoryLabel(item.category).toLowerCase() : categoryLabel(item.category)}
          {item.client_name && !concept && ` for ${item.client_name}`}
        </p>
      </div>
      <p className={`mt-2 max-w-[52ch] ${quiet}`}>{item.description}</p>
    </>
  );

  return item.project_url ? (
    <a href={item.project_url} target="_blank" rel="noopener noreferrer" className="group block">
      {body}
      <span className="sr-only">Opens the project in a new tab</span>
    </a>
  ) : (
    <div className="group">{body}</div>
  );
};

export default WorkTile;
