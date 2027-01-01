import React, { useImperativeHandle, useRef } from 'react';
import { Group } from 'three';
import { gsap, useGSAP, motionOk } from '../lib/gsap';
import { createModel } from './models';
import { poses } from './poses';
import { createStage } from './stage';

// Where each object rests: centre as a share of the hero, and its size in units
// (the hero is ten units tall).
const wide = {
  'web-development': [0.085, 0.56, 0.98],
  photography: [0.265, 0.64, 1.02],
  'content-creation': [0.47, 0.47, 0.86],
  'social-media': [0.665, 0.6, 1.08],
  'digital-marketing': [0.915, 0.55, 1.05],
};
const tall = {
  'web-development': [0.24, 0.57, 0.64],
  photography: [0.74, 0.58, 0.72],
  'content-creation': [0.74, 0.76, 0.58],
  'social-media': [0.26, 0.76, 0.72],
};

const HeroObjects = ({ handle }) => {
  const canvas = useRef(null);
  const blast = useRef(() => {});

  // The hero timeline calls this with 0 to 1 as the black panel opens.
  useImperativeHandle(handle, () => (amount) => blast.current(amount), []);

  useGSAP(
    (context, contextSafe) => {
      let stage;
      try {
        stage = createStage(canvas.current, { unitsHigh: 10, wall: -1.3 });
      } catch (error) {
        return undefined; // no WebGL: the hero stands on its type alone
      }
      let gone = false;

      const animate = motionOk();
      const state = { enter: animate ? 0 : 1, blast: 0, px: 0, py: 0 };
      const items = [];
      // One object per frame, so the headline keeps moving while they are built.
      const build = async () => {
        for (const [i, name] of Object.keys(wide).entries()) {
          await new Promise(requestAnimationFrame);
          if (gone) return false;
          const pivot = new Group();
          pivot.add(createModel(name, stage.materials));
          stage.scene.add(pivot);
          items.push({ name, pivot, show: animate ? 0 : 1, spin: i % 2 ? 1 : -1, depth: 0.5 + (i % 3) * 0.35 });
        }
        place();
        return stage.start();
      };

      const place = () => {
        if (state.blast >= 1) return; // the black panel covers everything
        const spots = stage.unitsWide > stage.unitsHigh ? wide : tall;
        items.forEach(({ name, pivot, show, spin, depth }) => {
          const spot = spots[name];
          pivot.visible = Boolean(spot) && show > 0.001;
          if (!pivot.visible) return;
          const x = (spot[0] - 0.5) * stage.unitsWide;
          const y = (0.5 - spot[1]) * stage.unitsHigh;
          // Blown outward from the O, toward the camera.
          const fromX = x - -0.06 * stage.unitsWide;
          const fromY = y + 2.4;
          const push = state.blast * state.blast * 2.6;
          pivot.position.set(x + fromX * push + state.px * depth * 0.3, y + fromY * push + state.py * depth * 0.2, push * 2.2);
          const [rx, ry] = poses[name];
          pivot.rotation.set(
            rx + state.py * 0.22 + state.blast * 1.6 * spin,
            ry + state.px * 0.38 + (1 - show) * 2.2 * spin,
            state.blast * 1.2 * spin
          );
          pivot.scale.setScalar(spot[2] * show);
        });
        stage.invalidate();
      };

      const resize = new ResizeObserver(([entry]) => {
        stage.resize(entry.contentRect.width, entry.contentRect.height);
        place();
      });
      resize.observe(canvas.current.parentElement);

      const enter = contextSafe(() =>
        gsap.to(items, { show: 1, duration: 1.1, stagger: 0.09, ease: 'back.out(1.5)', delay: 0.15, onUpdate: place })
      );
      build()
        .then((ready) => ready && !gone && animate && enter())
        .catch(() => {}); // no reflections: the hero stands on its type alone
      blast.current = (amount) => {
        state.blast = amount;
        place();
      };

      const onMove = contextSafe((event) => {
        if (event.pointerType === 'touch' || state.blast >= 1) return;
        gsap.to(state, {
          px: (event.clientX / window.innerWidth) * 2 - 1,
          py: (event.clientY / window.innerHeight) * 2 - 1,
          duration: 0.9,
          ease: 'power3.out',
          overwrite: 'auto',
          onUpdate: place,
        });
      });
      const area = canvas.current.closest('[data-flare-area]');
      if (animate) area.addEventListener('pointermove', onMove);

      return () => {
        gone = true;
        blast.current = () => {};
        area.removeEventListener('pointermove', onMove);
        resize.disconnect();
        stage.dispose();
      };
    },
    { scope: canvas }
  );

  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <canvas ref={canvas} className="h-full w-full" />
    </div>
  );
};

export default HeroObjects;
