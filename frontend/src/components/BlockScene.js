import React, { useRef } from 'react';
import { gsap, useGSAP, motionOk } from '../lib/gsap';
import { sceneFor } from './scenes';

const attrs = ([x, y, width, height, rx, fill]) => ({ x, y, width, height, rx, fill });

const BlockScene = ({ name, className = '' }) => {
  const svg = useRef(null);
  // React draws the first arrangement once; GSAP owns the attributes after that.
  const first = useRef(sceneFor(name)).current;
  const mounted = useRef(false);

  useGSAP(
    () => {
      if (!mounted.current) {
        mounted.current = true;
        return;
      }
      const next = sceneFor(name);
      gsap.to(svg.current.children, {
        attr: (i) => attrs(next[i]),
        duration: motionOk() ? 0.75 : 0,
        ease: 'expo.inOut',
        stagger: motionOk() ? 0.025 : 0,
        overwrite: true,
      });
    },
    { dependencies: [name], scope: svg }
  );

  return (
    <svg ref={svg} viewBox="0 0 400 400" className={className} aria-hidden="true" focusable="false">
      {first.map((row, i) => (
        <rect key={i} {...attrs(row)} />
      ))}
    </svg>
  );
};

export default BlockScene;
