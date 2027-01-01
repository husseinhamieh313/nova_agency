import React, { useRef, useState } from 'react';
import { Group } from 'three';
import { gsap, useGSAP, motionOk } from '../lib/gsap';
import { createModel } from './models';
import { poses } from './poses';
import { createStage } from './stage';

// One live object. Changing `name` swaps it with a half turn; `draggable` lets
// visitors spin it. The still image stays underneath until the first frame.
const ObjectViewer = ({ name, draggable = false, children }) => {
  const box = useRef(null);
  const canvas = useRef(null);
  const swap = useRef(null);
  const [ready, setReady] = useState(false);

  useGSAP(
    (context, contextSafe) => {
      let stage;
      try {
        stage = createStage(canvas.current, { unitsHigh: 3 });
      } catch (error) {
        return undefined; // no WebGL: the still image remains
      }

      const pivot = new Group();
      stage.scene.add(pivot);
      const state = { turn: 0, tilt: 0, dragX: 0, dragY: 0, scale: 1 };
      let current = null;
      let shown = null;

      const place = () => {
        const [rx, ry] = poses[shown];
        pivot.rotation.set(rx + state.tilt + state.dragY, ry + state.turn + state.dragX, 0);
        pivot.scale.setScalar(state.scale);
        stage.invalidate();
      };
      const load = (next) => {
        if (current) {
          pivot.remove(current);
          current.traverse((object) => object.geometry?.dispose());
        }
        current = createModel(next, stage.materials);
        shown = next;
        pivot.add(current);
      };

      load(name);
      place();

      swap.current = contextSafe((next) => {
        if (next === shown) return;
        gsap.killTweensOf(state);
        if (!motionOk()) {
          load(next);
          place();
          return;
        }
        gsap
          .timeline({ onUpdate: place })
          .to(state, { turn: 1.5, scale: 0.72, duration: 0.24, ease: 'power2.in' })
          .call(() => load(next))
          .set(state, { turn: -1.5 })
          .to(state, { turn: 0, tilt: 0, scale: 1, duration: 0.8, ease: 'back.out(1.4)' });
      });

      const resize = new ResizeObserver(([entry]) => {
        stage.resize(entry.contentRect.width, entry.contentRect.height);
      });
      resize.observe(box.current);
      stage
        .start()
        .then((started) => started && setReady(true))
        .catch(() => {}); // the still image remains

      const el = box.current;
      let last = null;
      const onDown = (event) => {
        last = { x: event.clientX, y: event.clientY, vx: 0 };
        gsap.killTweensOf(state);
        el.setPointerCapture(event.pointerId);
      };
      const onMove = contextSafe((event) => {
        if (last) {
          last.vx = event.clientX - last.x;
          state.dragX += last.vx * 0.011;
          state.dragY = gsap.utils.clamp(-0.6, 0.6, state.dragY + (event.clientY - last.y) * 0.006);
          last.x = event.clientX;
          last.y = event.clientY;
          place();
        } else if (event.pointerType !== 'touch' && motionOk() && state.scale === 1) {
          const rect = el.getBoundingClientRect();
          gsap.to(state, {
            turn: ((event.clientX - rect.left) / rect.width - 0.5) * 0.7,
            tilt: ((event.clientY - rect.top) / rect.height - 0.5) * 0.4,
            duration: 0.7,
            ease: 'power3.out',
            overwrite: 'auto',
            onUpdate: place,
          });
        }
      });
      const onUp = contextSafe(() => {
        if (!last) return;
        const spin = motionOk() ? last.vx * 0.09 : 0;
        last = null;
        // Glide, then settle on the nearest full turn so it always ends up facing out.
        const rest = Math.round((state.dragX + spin) / (Math.PI * 2)) * Math.PI * 2;
        gsap.to(state, { dragX: rest, dragY: 0, duration: motionOk() ? 1.5 : 0, ease: 'power3.out', onUpdate: place });
      });
      el.addEventListener('pointermove', onMove);
      if (draggable) {
        el.addEventListener('pointerdown', onDown);
        el.addEventListener('pointerup', onUp);
        el.addEventListener('pointercancel', onUp);
      }

      return () => {
        swap.current = null;
        resize.disconnect();
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerdown', onDown);
        el.removeEventListener('pointerup', onUp);
        el.removeEventListener('pointercancel', onUp);
        stage.dispose();
      };
    },
    { scope: box }
  );

  useGSAP(() => swap.current?.(name), { dependencies: [name] });

  return (
    <div
      ref={box}
      aria-hidden="true"
      className={`relative h-full w-full ${draggable ? 'cursor-grab touch-pan-y select-none active:cursor-grabbing' : ''}`}
    >
      {!ready && children}
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
    </div>
  );
};

export default ObjectViewer;
