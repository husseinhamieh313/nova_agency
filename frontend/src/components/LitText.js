import React, { useRef } from 'react';
import { gsap, SplitText, useGSAP, MOTION_OK } from '../lib/gsap';

// Large text whose words come up to full strength as it is scrolled into view.
const LitText = ({ className = '', children }) => {
  const ref = useRef(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const split = SplitText.create(ref.current, { type: 'words' });
        gsap.fromTo(
          split.words,
          { opacity: 0.2 },
          { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: ref.current, start: 'top 85%', end: 'bottom 55%', scrub: true } }
        );
        return () => split.revert();
      });
    },
    { scope: ref }
  );

  return (
    <p ref={ref} className={`display ${className}`}>
      {children}
    </p>
  );
};

export default LitText;
