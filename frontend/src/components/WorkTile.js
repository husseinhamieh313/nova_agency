import React from 'react';
import BlockScene from './BlockScene';

const label = (category) => {
  const text = String(category || '').replace(/-/g, ' ').replace('web dev', 'web development');
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const WorkTile = ({ item, dark = false, heading: Heading = 'h3' }) => {
  const body = (
    <>
      <div className={`overflow-hidden ${dark ? 'bg-neutral-800' : 'bg-nova-200'}`}>
        {item.image ? (
          <img
            src={item.image}
            alt=""
            loading="lazy"
            className="aspect-[4/3] w-full object-cover transition-transform duration-500 ease-nova group-hover:scale-[1.04]"
          />
        ) : (
          <BlockScene
            name={item.category}
            className="mx-auto aspect-[4/3] w-full p-6 transition-transform duration-500 ease-nova group-hover:scale-[1.06]"
          />
        )}
      </div>
      <Heading className="display mt-5 text-2xl sm:text-3xl">{item.title}</Heading>
      <p className={`mt-2 max-w-[52ch] ${dark ? 'text-neutral-300' : 'text-neutral-700'}`}>{item.description}</p>
      <p className={`mt-2 text-sm ${dark ? 'text-neutral-300' : 'text-neutral-700'}`}>
        {label(item.category)}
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

export { label as categoryLabel };
export default WorkTile;
