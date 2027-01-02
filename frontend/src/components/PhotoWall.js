import React, { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '../lib/gsap';
import useNear from '../lib/useNear';
import { wall } from '../data/photos';

// Column and row of the eight outer photos, counted from the middle one.
const spots = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
const SMALL = 0.34; // size of the middle photo in the wall, as a share of the screen
const STEP = 35; // distance between photo centres, in percent of the screen

// A wall of photos. Scrolling moves in on the middle one until it fills the
// screen. Only transforms change.
const PhotoWall = () => {
  const root = useRef(null);
  useNear(root);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const middle = root.current.querySelector('.wall-middle');
        const outer = gsap.utils.toArray('.wall-photo');
        const view = { size: SMALL };
        const place = () => {
          const zoom = view.size / SMALL;
          middle.style.transform = `scale(${view.size.toFixed(4)})`;
          outer.forEach((el, i) => {
            const [col, row] = spots[i];
            el.style.transform = `translate3d(${(col * STEP * (zoom - 1)).toFixed(2)}vw, ${(row * STEP * (zoom - 1)).toFixed(2)}vh, 0) scale(${zoom.toFixed(3)})`;
          });
        };
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: true },
          })
          .to(view, { size: 1, duration: 1, ease: 'power1.in', onUpdate: place })
          .fromTo('.wall-line', { yPercent: 135 }, { yPercent: 0, duration: 0.35, stagger: 0.12, ease: 'power2.out' }, 0.85)
          .fromTo('.wall-shade', { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.8)
          .to({}, { duration: 0.15 });
        return () => {
          [middle, ...outer].forEach((el) => {
            el.style.transform = '';
          });
        };
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} className="wall bg-black text-nova-400">
      <div className="wall-frame">
        <div className="relative h-screen overflow-clip" aria-hidden="true">
          {wall.around.map((src, i) => (
            <img
              key={src}
              src={src}
              alt=""
              loading="lazy"
              decoding="async"
              className="wall-photo"
              style={{ left: `${50 + spots[i][0] * STEP - 17}%`, top: `${50 + spots[i][1] * STEP - 17}%` }}
            />
          ))}
          <img src={wall.middle} alt="" loading="lazy" decoding="async" className="wall-middle" />
          <div className="wall-shade absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/90 to-transparent opacity-0" />
        </div>
        <h2 className="wall-text shell display text-[clamp(3rem,10vw,10rem)]">
          <span className="block overflow-clip pb-[0.08em]">
            <span className="wall-line block">One shoot.</span>
          </span>
          <span className="block overflow-clip pb-[0.08em]">
            <span className="wall-line block">Every channel.</span>
          </span>
        </h2>
      </div>
    </section>
  );
};

export default PhotoWall;
