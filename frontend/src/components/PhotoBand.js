import React, { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '../lib/gsap';

// One photo, or a wide and a narrow one, edge to edge. They settle as they scroll in.
const PhotoBand = ({ photos }) => {
  const root = useRef(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.fromTo(
          '.band-photo',
          { scale: 1.2 },
          { scale: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom 60%', scrub: true } }
        );
      });
    },
    { scope: root, dependencies: [photos], revertOnUpdate: true }
  );

  return (
    <div ref={root} className="grid gap-2 bg-black sm:grid-cols-12" aria-hidden="true">
      {photos.map((src, i) => (
        <div
          key={src}
          className={`h-[62vw] overflow-clip sm:h-[min(46vw,78vh)] ${photos.length === 1 ? 'sm:col-span-12' : i ? 'sm:col-span-5' : 'sm:col-span-7'}`}
        >
          <img src={src} alt="" loading="lazy" decoding="async" className="band-photo h-full w-full object-cover will-change-transform" />
        </div>
      ))}
    </div>
  );
};

export default PhotoBand;
