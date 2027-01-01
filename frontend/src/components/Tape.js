import React, { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '../lib/gsap';

const Strip = ({ items, className }) => (
  <div className={`tape-strip flex w-max gap-10 whitespace-nowrap py-4 sm:gap-16 sm:py-6 ${className}`}>
    {[...items, ...items, ...items].map((item, i) => (
      <span key={i} className="display text-3xl sm:text-5xl">
        {item}
      </span>
    ))}
  </div>
);

// Two crossed bands of what the services cover. They only move with the scroll.
const Tape = ({ first, second }) => {
  const root = useRef(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const scrollTrigger = { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true };
        gsap.fromTo('.tape-a', { xPercent: -4 }, { xPercent: -32, ease: 'none', scrollTrigger });
        gsap.fromTo('.tape-b', { xPercent: -32 }, { xPercent: -4, ease: 'none', scrollTrigger });
      });
    },
    { scope: root, dependencies: [first, second], revertOnUpdate: true }
  );

  return (
    <div ref={root} aria-hidden="true" className="relative h-[300px] overflow-clip bg-white sm:h-[420px]">
      <div className="absolute inset-x-[-4%] top-1/2 -translate-y-1/2 rotate-[5deg] bg-black text-white">
        <Strip items={second} className="tape-b" />
      </div>
      <div className="absolute inset-x-[-4%] top-1/2 -translate-y-1/2 -rotate-[4deg] bg-nova-400 text-black shadow-[0_18px_30px_rgba(0,0,0,0.35)]">
        <Strip items={first} className="tape-a" />
      </div>
    </div>
  );
};

export default Tape;
