import React, { useImperativeHandle, useRef } from 'react';
import { gsap, useGSAP, motionOk } from '../lib/gsap';
import Prop from './Prop';

// Centre of each object as a share of the hero, its size, resting angle and
// depth (how far it follows the pointer). `small` is the phone layout, where
// an object without one stays hidden.
const items = [
  { name: 'laptop', at: [0.095, 0.58], size: 1.06, tilt: -6, depth: 0.7, small: [0.24, 0.57, 0.82] },
  { name: 'camera', at: [0.285, 0.67], size: 0.92, tilt: 5, depth: 1.2, small: [0.76, 0.58, 0.72] },
  { name: 'clapper', at: [0.475, 0.5], size: 0.8, tilt: -5, depth: 0.6, small: [0.77, 0.79, 0.66] },
  { name: 'phone', at: [0.675, 0.61], size: 1.08, tilt: 8, depth: 1, small: [0.25, 0.8, 0.86] },
  { name: 'megaphone', at: [0.9, 0.57], size: 1.08, tilt: -4, depth: 1.3 },
  { name: 'heart', at: [0.785, 0.5], size: 0.3, tilt: 10, depth: 1.9, small: [0.5, 0.66, 0.26] },
  { name: 'bubble', at: [0.185, 0.46], size: 0.32, tilt: -8, depth: 1.7 },
];

// Where the black panel opens from, so objects fly away from it.
const ORIGIN = [0.4, 0.78];

const HeroProps = ({ handle }) => {
  const root = useRef(null);
  const blast = useRef(() => {});

  // The hero timeline calls this with 0 to 1 as the black panel opens.
  useImperativeHandle(handle, () => (amount) => blast.current(amount), []);

  useGSAP(
    (context, contextSafe) => {
      if (!motionOk()) return undefined;
      const els = Array.from(root.current.children);
      const state = { blast: 0, px: 0, py: 0 };
      let width = 1;
      let height = 1;

      // Only transforms change, so the browser moves finished pictures around.
      const place = () => {
        if (state.blast >= 1) return; // the black panel covers everything
        const push = state.blast * state.blast * 1.5;
        els.forEach((el, i) => {
          const { at, tilt, depth } = items[i];
          const x = (at[0] - ORIGIN[0]) * width * push - state.px * depth * 16;
          const y = (at[1] - ORIGIN[1] - 0.12) * height * push * 1.6 - state.py * depth * 11;
          const turn = tilt + state.px * depth * 2.5 + push * (i % 2 ? 50 : -50);
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${turn.toFixed(2)}deg) scale(${(1 + push * 0.9).toFixed(3)})`;
        });
      };

      const resize = new ResizeObserver(([entry]) => {
        ({ width, height } = entry.contentRect);
        place();
      });
      resize.observe(root.current);

      gsap.from(els.map((el) => el.firstChild), {
        scale: 0,
        rotation: (i) => (i % 2 ? 70 : -70),
        duration: 1.1,
        stagger: 0.07,
        delay: 0.25,
        ease: 'back.out(1.5)',
      });

      blast.current = (amount) => {
        state.blast = amount;
        place();
      };

      const follow = contextSafe((event) => {
        if (event.pointerType === 'touch' || state.blast >= 1) return;
        gsap.to(state, {
          px: (event.clientX / width) * 2 - 1,
          py: (event.clientY / height) * 2 - 1,
          duration: 0.9,
          ease: 'power3.out',
          overwrite: true,
          onUpdate: place,
        });
      });
      const area = root.current.closest('[data-flare-area]');
      area.addEventListener('pointermove', follow);
      return () => {
        blast.current = () => {};
        area.removeEventListener('pointermove', follow);
        resize.disconnect();
      };
    },
    { scope: root }
  );

  return (
    <div ref={root} className="pointer-events-none absolute inset-0" aria-hidden="true">
      {items.map(({ name, at, size, tilt, small }) => (
        <div
          key={name}
          className={`hero-prop ${small ? '' : 'hidden sm:block'}`}
          style={{
            '--x': at[0],
            '--y': at[1],
            '--size': size,
            '--sx': small?.[0],
            '--sy': small?.[1],
            '--ssize': small?.[2],
            transform: `rotate(${tilt}deg)`,
          }}
        >
          <Prop name={name} eager className="h-full w-full object-contain" />
        </div>
      ))}
    </div>
  );
};

export default HeroProps;
