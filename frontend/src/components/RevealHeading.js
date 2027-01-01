import React, { useRef } from 'react';
import { gsap, SplitText, useGSAP, MOTION_OK } from '../lib/gsap';

// Headline whose lines rise out of a mask. Plays on load, or on scroll with `onScroll`.
const RevealHeading = ({ as: Tag = 'h2', className = '', onScroll = false, children }) => {
  const ref = useRef(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const split = SplitText.create(ref.current, {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 105,
              duration: 0.9,
              stagger: 0.08,
              scrollTrigger: onScroll ? { trigger: ref.current, start: 'top 85%', once: true } : undefined,
            }),
        });
        return () => split.revert();
      });
    },
    { scope: ref }
  );

  return (
    <Tag ref={ref} className={`display ${className}`}>
      {children}
    </Tag>
  );
};

export default RevealHeading;
