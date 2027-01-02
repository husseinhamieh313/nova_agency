import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { pictureName } from '../lib/objectName';
import ServicePicture, { pictureFor } from './ServicePicture';

// One full screen per service. On wide screens each panel sticks while the next
// slides over it; elsewhere the picture sits above the text and they scroll by.
const ServicePanels = ({ services }) => {
  const list = useRef(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      const panels = gsap.utils.toArray('.service-panel');

      media.add('(prefers-reduced-motion: no-preference)', () => {
        panels.forEach((panel) => {
          // Its own graphics layers only from just before it arrives until it is covered.
          ScrollTrigger.create({
            trigger: panel,
            start: 'top 175%',
            end: () => `top -${window.innerHeight + 10}px`,
            endTrigger: panel,
            toggleClass: 'is-near',
          });
          gsap.fromTo(
            panel.querySelector('.service-picture'),
            { scale: 1.18 },
            { scale: 1, ease: 'none', scrollTrigger: { trigger: panel, start: 'top bottom', end: 'top top', scrub: true } }
          );
        });
      });

      media.add(
        '(prefers-reduced-motion: no-preference) and (min-width: 1024px) and (min-aspect-ratio: 7/5)',
        () => {
          panels.forEach((panel, i) => {
            gsap.from(panel.querySelectorAll('.service-line'), {
              y: 70,
              opacity: 0,
              duration: 0.9,
              stagger: 0.07,
              scrollTrigger: { trigger: panel, start: 'top 45%', toggleActions: 'play none none reverse' },
            });
            const next = panels[i + 1];
            if (!next) return;
            // The covered panel sinks back and dims as the next one arrives.
            gsap.to(panel.querySelector('.service-inner'), {
              yPercent: -12,
              ease: 'none',
              scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true },
            });
            gsap.to(panel.querySelector('.service-shade'), {
              opacity: 0.55,
              ease: 'none',
              scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true },
            });
          });
        }
      );
    },
    { scope: list, dependencies: [services], revertOnUpdate: true }
  );

  // A covered panel can still take keyboard focus, so bring it back on screen.
  const reveal = (event, index) => {
    if (!event.target.matches(':focus-visible')) return;
    const panel = list.current.children[index];
    if (getComputedStyle(panel).position !== 'sticky') return;
    const top = list.current.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + index * panel.offsetHeight);
  };

  return (
    <section aria-label="Services">
      <ul ref={list}>
        {services.map((service, i) => {
          const features = Array.isArray(service.features) ? service.features : [];
          return (
            <li
              key={service.slug}
              onFocus={(event) => reveal(event, i)}
              className={`service-panel relative overflow-clip wide:sticky wide:top-0 wide:h-screen wide:min-h-[620px] ${pictureFor(pictureName(service)).tone}`}
            >
              <div className="service-inner wide:absolute wide:inset-0">
                <div className="picture-fade overflow-clip wide:absolute wide:inset-0">
                  <ServicePicture
                    slug={pictureName(service)}
                    wideWhen="(min-width: 768px)"
                    eager={i === 0}
                    className="service-picture aspect-square w-full object-cover md:aspect-[16/10] wide:aspect-auto wide:h-full wide:object-right"
                  />
                </div>
                <div className="shell relative flex flex-col justify-center pb-16 pt-8 wide:h-full wide:py-20">
                  <div className="wide:w-[41%]">
                    <h2 className="service-line display text-[clamp(2.75rem,5.5vw,5.25rem)]">{service.title}</h2>
                    <p className="service-line mt-6 max-w-[34ch] text-xl">{service.description}</p>
                    {features.length > 0 && (
                      <ul className="service-line mt-7 grid max-w-md grid-cols-2 gap-x-6 gap-y-2 font-medium">
                        {features.slice(0, 6).map((feature) => (
                          <li key={feature}>{feature}</li>
                        ))}
                      </ul>
                    )}
                    <div className="service-line mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
                      <Link
                        to={`/services/${service.slug}`}
                        aria-label={`See what’s included in ${service.title}`}
                        className={`btn ${pictureFor(pictureName(service)).tone.includes('text-white') ? 'btn-green' : 'btn-black'}`}
                      >
                        See what’s included
                      </Link>
                      <p className="text-lg font-semibold">{service.price_range}</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="service-shade pointer-events-none absolute inset-0 bg-black opacity-0" aria-hidden="true" />
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default ServicePanels;
