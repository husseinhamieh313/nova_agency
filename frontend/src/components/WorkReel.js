import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import useNear from '../lib/useNear';
import WorkTile, { isConcept } from './WorkTile';

// Projects side by side. On wide screens the page scroll carries them sideways;
// elsewhere, and under reduced motion, they are a plain grid.
const WorkReel = ({ items }) => {
  const root = useRef(null);
  useNear(root, items);

  useGSAP(
    () => {
      if (!items.length) return;
      gsap
        .matchMedia()
        .add('(prefers-reduced-motion: no-preference) and (min-width: 1024px) and (min-aspect-ratio: 7/5)', () => {
          const section = root.current;
          const strip = section.querySelector('.reel-strip');
          const travel = () => strip.scrollWidth - document.documentElement.clientWidth;
          const size = () => {
            section.style.height = `${window.innerHeight + travel()}px`;
          };
          size();
          ScrollTrigger.addEventListener('refreshInit', size);
          gsap.to(strip, {
            x: () => -travel(),
            ease: 'none',
            scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
          });
          return () => {
            ScrollTrigger.removeEventListener('refreshInit', size);
            section.style.height = '';
          };
        });
      ScrollTrigger.refresh();
    },
    { dependencies: [items], scope: root, revertOnUpdate: true }
  );

  // A tile that takes keyboard focus off screen is brought into view.
  const reveal = (event) => {
    const strip = root.current.querySelector('.reel-strip');
    if (!event.target.matches(':focus-visible') || !root.current.style.height) return;
    const tile = event.target.closest('li') || strip.firstChild;
    const top = root.current.getBoundingClientRect().top + window.scrollY;
    event.target.closest('.reel-frame').scrollLeft = 0;
    window.scrollTo(0, top + Math.min(tile.offsetLeft, root.current.offsetHeight - window.innerHeight));
  };

  if (!items.length) return null;
  const allConcepts = items.every(isConcept);

  return (
    <section ref={root} onFocus={reveal} className="reel bg-black text-white">
      <div className="reel-frame">
        <div className="reel-strip">
          <div className="reel-title">
            <h2 className="display text-[clamp(2.75rem,6vw,6rem)]">{allConcepts ? 'What we’d make for you.' : 'Recent work'}</h2>
            {allConcepts && (
              <p className="mt-5 max-w-[30ch] text-lg text-neutral-300 sm:text-xl">
                Concept projects for made-up clients, to show how we think.
              </p>
            )}
            <Link to="/portfolio" className="text-link mt-6 inline-block py-2 text-lg">
              All projects
            </Link>
          </div>
          <ul className="reel-list">
            {items.map((item) => (
              <li key={item.id} className="reel-item">
                <WorkTile item={item} dark />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default WorkReel;
