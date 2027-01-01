import React from 'react';
import ServiceObject from './ServiceObject';

export const categoryLabel = (category) => {
  const text = String(category || '').replace(/-/g, ' ').replace('web dev', 'web development');
  return text.charAt(0).toUpperCase() + text.slice(1);
};

// Cover used until a project has its own image: the client's name set large,
// with the object for that kind of work on top.
const covers = ['bg-nova-400 text-black', 'bg-neutral-200 text-black', 'bg-nova-200 text-black', 'bg-nova-400 text-black'];

const WorkTile = ({ item, index = 0, dark = false, heading: Heading = 'h3' }) => {
  const quiet = dark ? 'text-neutral-300' : 'text-neutral-700';
  const body = (
    <>
      <div className={`relative aspect-[4/3] overflow-hidden ${covers[index % covers.length]}`}>
        {item.image ? (
          <img
            src={item.image}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-nova group-hover:scale-[1.04]"
          />
        ) : (
          <>
            <p className="display absolute inset-x-5 top-5 text-[clamp(2.25rem,4.6vw,4.5rem)] !leading-[0.9] sm:inset-x-7 sm:top-7" aria-hidden="true">
              {item.client_name || item.title}
            </p>
            <ServiceObject
              name={item.category}
              className={`object-pop absolute -bottom-[8%] w-[66%] ${index % 2 ? 'left-[2%]' : 'right-[2%]'}`}
            />
          </>
        )}
      </div>
      <Heading className="display mt-5 text-2xl sm:text-3xl">{item.title}</Heading>
      <p className={`mt-2 max-w-[52ch] ${quiet}`}>{item.description}</p>
      <p className={`mt-2 text-sm ${quiet}`}>
        {categoryLabel(item.category)}
        {item.client_name && ` for ${item.client_name}`}
      </p>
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
