import React, { useRef } from 'react';
import { gsap, useGSAP, motionOk } from '../lib/gsap';

const WIDTHS = [50, 75, 100, 125, 150];
const LETTERS = ['N', 'O', 'V', 'A'];
const EVEN = [100, 100, 100, 100];

// The wordmark as a light source: whichever letter the pointer is near swells
// along the font's width axis while the others give way, so the word always
// fills its container exactly.
const spread = (position) => {
  const pull = LETTERS.map((_, i) => Math.exp(-((i - position) ** 2) / 0.9));
  const total = pull.reduce((a, b) => a + b, 0);
  return pull.map((p) => Math.min(150, 58 + (p / total) * 168));
};

const FlareWord = ({ className = '', rest = 1, intro = false }) => {
  const box = useRef(null);
  const word = useRef(null);

  useGSAP(
    (context, contextSafe) => {
      const letters = Array.from(word.current.children);
      const state = { 0: 100, 1: 100, 2: 100, 3: 100 };
      let table = null;
      let base = 1;
      let left = 0;
      let width = 1;

      // Measure every letter at five widths once, then animate without layout reads.
      const measure = () => {
        gsap.set(word.current, { scaleX: 1, fontSize: 100 });
        table = letters.map((el) =>
          WIDTHS.map((wd) => {
            el.style.fontStretch = `${wd}%`;
            return el.getBoundingClientRect().width;
          })
        );
        base = table.reduce((sum, row) => sum + row[2], 0);
        gsap.set(word.current, { fontSize: (100 * box.current.clientWidth) / base });
        ({ left, width } = box.current.getBoundingClientRect());
        render();
      };

      const widthAt = (row, wd) => {
        const at = (gsap.utils.clamp(50, 150, wd) - 50) / 25;
        const i = Math.min(3, Math.floor(at));
        return row[i] + (row[i + 1] - row[i]) * (at - i);
      };

      const render = () => {
        if (!table) return;
        let total = 0;
        letters.forEach((el, i) => {
          el.style.fontStretch = `${state[i].toFixed(1)}%`;
          total += widthAt(table[i], state[i]);
        });
        gsap.set(word.current, { scaleX: base / total });
      };

      const flareTo = contextSafe((target, vars) =>
        gsap.to(state, { ...target, duration: 0.7, ease: 'power3.out', overwrite: true, onUpdate: render, ...vars })
      );

      let alive = true;
      document.fonts.load('900 100px "Anybody Variable"', 'NOVA').finally(() => {
        if (!alive) return;
        measure();
        if (!motionOk()) return;
        if (intro) {
          Object.assign(state, spread(-0.6));
          render();
          flareTo(spread(rest), { duration: 1.3, ease: 'expo.inOut' });
        } else {
          flareTo(spread(rest));
        }
      });

      const resize = new ResizeObserver(() => table && measure());
      resize.observe(box.current);

      const onMove = (event) => {
        if (event.pointerType === 'touch' || !motionOk()) return;
        if (!table || area.hasAttribute('data-covered')) return;
        flareTo(spread(((event.clientX - left) / width) * 4 - 0.5));
      };
      const onLeave = () => motionOk() && flareTo(spread(rest));

      // Listen on the whole panel so the word reacts before the pointer is on it.
      const area = box.current.closest('[data-flare-area]') || box.current;
      area.addEventListener('pointermove', onMove);
      area.addEventListener('pointerleave', onLeave);
      return () => {
        alive = false;
        resize.disconnect();
        area.removeEventListener('pointermove', onMove);
        area.removeEventListener('pointerleave', onLeave);
      };
    },
    { scope: box }
  );

  return (
    <div ref={box} className={className} aria-hidden="true">
      <div ref={word} className="flare" style={{ fontSize: '30vw' }}>
        {LETTERS.map((letter, i) => (
          <span key={letter} data-letter={letter} style={{ fontStretch: `${EVEN[i]}%` }}>
            {letter}
          </span>
        ))}
      </div>
    </div>
  );
};

export default FlareWord;
