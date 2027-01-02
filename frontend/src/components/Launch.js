import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap, useGSAP, MOTION_OK } from '../lib/gsap';
import Prop, { Rocket } from './Prop';
import RevealHeading from './RevealHeading';

// Closing call to action. The rocket climbs out of its smoke with the scroll.
const Launch = () => {
  const root = useRef(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const scrollTrigger = { trigger: root.current, start: 'top 75%', end: 'bottom 35%', scrub: true };
        gsap.fromTo('.launch-rocket', { yPercent: 34 }, { yPercent: -125, ease: 'power2.in', scrollTrigger });
        gsap.fromTo('.launch-smoke', { scale: 0.55, yPercent: 30 }, { scale: 1.15, yPercent: 0, ease: 'power1.out', scrollTrigger });
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} className="relative overflow-clip bg-nova-400">
      <div className="pointer-events-none absolute inset-y-0 right-[-12%] w-[75%] sm:right-0 sm:w-[46%]" aria-hidden="true">
        <div className="launch-rocket absolute bottom-[2%] left-[64%] sm:left-1/2 h-[46%] -translate-x-1/2 will-change-transform sm:h-[84%]">
          <Rocket className="relative h-full" />
        </div>
        <Prop name="smoke" className="launch-smoke absolute aspect-[1360/353] bottom-[-6%] left-[-6%] w-[112%] max-w-none origin-bottom will-change-transform" />
      </div>
      <div className="shell relative pb-[300px] pt-20 sm:py-28 lg:py-44">
        <RevealHeading onScroll className="text-[clamp(2.75rem,8vw,7rem)] sm:w-[60%]">
          What are you launching?
        </RevealHeading>
        <p className="mb-7 mt-7 max-w-[36ch] text-lg sm:w-[50%] sm:text-xl">
          Tell us what it is and when it goes live. We reply within 24 hours.
        </p>
        <Link to="/contact" className="btn btn-black text-lg">
          Start a project
        </Link>
      </div>
    </section>
  );
};

export default Launch;
