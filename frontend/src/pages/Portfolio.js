import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flip, ScrollTrigger, gsap, motionOk, useGSAP } from '../lib/gsap';
import useMeta from '../lib/useMeta';
import { usePortfolio } from '../data/services';
import PageHead from '../components/PageHead';
import WorkTile, { categoryLabel, isConcept } from '../components/WorkTile';

const Portfolio = () => {
  const { items, loading } = usePortfolio();
  const [filter, setFilter] = useState('all');
  const grid = useRef(null);
  const before = useRef(null);
  useMeta('Portfolio | NOVA Agency', 'Branding, social media, web and marketing ideas by NOVA Agency.');

  const categories = [...new Set(items.map((item) => item.category).filter(Boolean))];

  const onlyConcepts = items.every(isConcept);

  const choose = (next) => {
    before.current = Flip.getState('[data-tile]');
    setFilter(next);
  };

  useGSAP(
    () => {
      if (before.current && motionOk()) {
        Flip.from(before.current, {
          duration: 0.6,
          ease: 'expo.out',
          onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.4 }),
        });
      }
      before.current = null;
      ScrollTrigger.refresh();
    },
    { scope: grid, dependencies: [filter, items] }
  );

  return (
    <>
      <PageHead tone="bg-black text-nova-400" title={onlyConcepts ? 'What we’d make for you.' : 'Work we’ve put out there.'}>
        {onlyConcepts && <p className="text-white">Concept projects for made-up clients, to show how we think.</p>}
      </PageHead>

      <div className="shell min-h-[50vh] py-12 lg:py-20">
        {loading && <p role="status" className="text-lg">Loading projects</p>}

        {!loading && items.length === 0 && (
          <div className="max-w-[50ch]">
            <h2 className="display text-3xl sm:text-4xl">Projects are on their way here.</h2>
            <p className="mb-6 mt-4 text-lg text-neutral-800">
              Ask us for examples in your industry and we’ll send them to you directly.
            </p>
            <Link to="/contact" className="btn btn-black btn-on-white">
              Ask for examples
            </Link>
          </div>
        )}

        {categories.length > 1 && (
          <div role="group" aria-label="Filter projects" className="mb-12 flex flex-wrap gap-2">
            {['all', ...categories].map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={filter === category}
                onClick={() => choose(category)}
                className={`min-h-[44px] rounded px-5 font-semibold transition-colors duration-200 ${
                  filter === category ? 'bg-black text-nova-400' : 'bg-nova-100 hover:bg-nova-300'
                }`}
              >
                {category === 'all' ? 'All' : categoryLabel(category)}
              </button>
            ))}
          </div>
        )}

        <div ref={grid} className="grid gap-x-10 gap-y-14 md:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              data-tile
              data-flip-id={item.id}
              style={{ display: filter === 'all' || filter === item.category ? undefined : 'none' }}
            >
              <WorkTile item={item} heading="h2" />
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default Portfolio;
