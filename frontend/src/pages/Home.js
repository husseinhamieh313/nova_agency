import React, { Suspense, lazy, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap, ScrollTrigger, SplitText, useGSAP, MOTION_OK } from '../lib/gsap';
import useMeta from '../lib/useMeta';
import { defaultServices, usePortfolio, useServices } from '../data/services';
import LiveObject, { Fallback } from '../components/LiveObject';
import ServiceObject from '../components/ServiceObject';
import Tape from '../components/Tape';
import FlareWord from '../components/FlareWord';
import RevealHeading from '../components/RevealHeading';
import WorkTile from '../components/WorkTile';

const HeroObjects = lazy(() => import('../three/HeroObjects'));

// Where the middle of the O sits inside its line box, as a share of the height.
const O_CENTRE = 0.416;

const Hero = () => {
  const track = useRef(null);
  const objects = useRef(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const burst = track.current.querySelector('.hero-burst');
        const sticky = track.current.querySelector('.hero-sticky');
        const split = SplitText.create('.hero-statement', { type: 'words' });
        const light = { r: 0 };

        // The black panel opens from inside the O, wherever the O is right now.
        const open = () => {
          objects.current?.(light.r);
          const o = track.current.querySelector('[data-letter="O"]').getBoundingClientRect();
          const box = sticky.getBoundingClientRect();
          const x = o.left - box.left + o.width / 2;
          const y = o.top - box.top + o.height * O_CENTRE;
          const reach = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
          burst.style.clipPath = `circle(${(light.r * reach).toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
        };

        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: track.current, start: 'top top', end: 'bottom bottom', scrub: 0.4 },
          })
          .to(light, { r: 1.02, duration: 1, ease: 'power2.in', onUpdate: open })
          .fromTo(split.words, { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.05 }, 0.85)
          .to({}, { duration: 0.25 });

        return () => {
          split.revert();
          burst.style.clipPath = '';
        };
      });
    },
    { scope: track }
  );

  return (
    <div ref={track} className="hero-track">
      <section className="hero-sticky" data-flare-area>
        <div className="relative flex h-[100svh] min-h-[540px] flex-col justify-between overflow-clip bg-nova-400 pt-16">
          <div className="shell grid items-end gap-6 pt-8 sm:gap-8 lg:grid-cols-12 lg:pt-14">
            <RevealHeading as="h1" className="text-[clamp(2.75rem,7vw,6.5rem)] lg:col-span-8">
              We make brands hard to miss.
            </RevealHeading>
            <div className="lg:col-span-4">
              <p className="mb-6 max-w-[38ch] text-lg sm:text-xl">
                Social, content, ads, websites, branding and photography from one team.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/contact" className="btn btn-black">
                  Start a project
                </Link>
                <Link to="/services" className="btn btn-line">
                  See services
                </Link>
              </div>
            </div>
          </div>
          <div className="shell">
            <FlareWord intro rest={1} className="pb-6 pt-8" />
          </div>
          <Fallback still={null}>
            <Suspense fallback={null}>
              <HeroObjects handle={objects} />
            </Suspense>
          </Fallback>
        </div>

        <div className="hero-burst">
          <p className="hero-statement display shell py-20 text-[clamp(2rem,5.6vw,5.25rem)] !leading-[1.06]">
            Your posts, your photos, your website and your ads should look like they came from the same place. Here, they do.
          </p>
        </div>
      </section>
    </div>
  );
};

const ServiceStage = ({ services }) => {
  const root = useRef(null);
  const [active, setActive] = useState(0);
  const current = services[active] || services[0];

  useGSAP(
    () => {
      gsap.utils.toArray('.service-step').forEach((step, i) => {
        ScrollTrigger.create({
          trigger: step,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => self.isActive && setActive(i),
        });
      });
    },
    { scope: root, dependencies: [services], revertOnUpdate: true }
  );

  return (
    <section ref={root} className="bg-white">
      <div className="shell grid gap-x-12 lg:grid-cols-12">
        <ul className="py-16 lg:col-span-6 lg:py-[18vh]">
          {services.map((service, i) => (
            <li
              key={service.slug}
              className="service-step flex flex-col justify-center border-t-2 border-black py-10 first:border-t-0 lg:min-h-[64vh] lg:border-t-0"
            >
              <div className="mb-6 bg-nova-400 lg:hidden">
                <ServiceObject name={service.slug} className="mx-auto w-full max-w-sm" />
              </div>
              <h2
                className={`display text-[clamp(2.25rem,4.6vw,4.5rem)] transition-colors duration-300 ${
                  i === active ? '' : 'lg:text-neutral-500'
                }`}
              >
                {service.title}
              </h2>
              <p className="mt-5 max-w-[46ch] text-lg text-neutral-800">{service.description}</p>
              <p className="mt-6">
                <Link to={`/services/${service.slug}`} className="text-link inline-block py-2">
                  What’s included in {service.title.toLowerCase()}
                </Link>
              </p>
            </li>
          ))}
        </ul>
        <div className="hidden lg:col-span-6 lg:block">
          <div className="sticky top-0 flex h-screen items-center py-20">
            <div className="flex h-full max-h-[720px] w-full items-center justify-center overflow-clip bg-nova-400">
              <LiveObject name={current.slug} className="aspect-square w-full max-w-full" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const Work = () => {
  const { items } = usePortfolio();
  const root = useRef(null);

  useGSAP(
    () => {
      if (items.length) ScrollTrigger.refresh();
    },
    { dependencies: [items], scope: root }
  );

  if (!items.length) return null;

  return (
    <section ref={root} className="bg-black text-white">
      <div className="shell py-20 lg:py-32">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6 lg:mb-20">
          <h2 className="display text-[clamp(2.5rem,6vw,5.5rem)]">Recent work</h2>
          <Link to="/portfolio" className="text-link py-2 text-lg">
            All projects
          </Link>
        </div>
        <div className="grid gap-x-10 gap-y-14 md:grid-cols-2">
          {items.slice(0, 4).map((item, i) => (
            <WorkTile key={item.id} item={item} index={i} dark />
          ))}
        </div>
      </div>
    </section>
  );
};

const stages = ['Pending', 'In progress', 'Review', 'Completed'];

const Portal = () => {
  const root = useRef(null);
  const [stage, setStage] = useState(stages.length - 1);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        setStage(0);
        gsap.fromTo(
          '.portal-fill',
          { scaleX: 0.02 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '.portal-track',
              start: 'top 85%',
              end: 'top 30%',
              scrub: true,
              onUpdate: ({ progress }) => setStage(Math.min(3, Math.floor(progress * 3.999))),
            },
          }
        );
        return () => setStage(stages.length - 1);
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} className="bg-white">
      <div className="shell py-20 lg:py-32">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <h2 className="display text-[clamp(2.5rem,6vw,5.5rem)] lg:col-span-7">Watch your project move.</h2>
          <div className="lg:col-span-5">
            <p className="max-w-[46ch] text-lg text-neutral-800">
              Every client gets an account. Sign in to see the stage and progress of each project, message the team, and
              request the next one.
            </p>
            <Link to="/register" className="text-link mt-4 inline-block py-2 text-lg">
              Create your account
            </Link>
          </div>
        </div>
        <div className="portal-track mt-14 lg:mt-20">
          <div className="h-16 overflow-hidden bg-nova-100 sm:h-24">
            <div className="portal-fill h-full origin-left bg-nova-400" />
          </div>
          <ol className="mt-4 grid grid-cols-2 gap-y-2 sm:grid-cols-4">
            {stages.map((name, i) => (
              <li
                key={name}
                className={`text-lg transition-colors duration-200 sm:text-xl ${
                  i <= stage ? 'font-semibold text-black' : 'text-neutral-500'
                }`}
              >
                {name}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

// Three things from each service, split over the two bands.
const tapeOne = defaultServices.slice(0, 3).flatMap((s) => s.features.slice(0, 3));
const tapeTwo = defaultServices.slice(3).flatMap((s) => s.features.slice(0, 3));

const Home = () => {
  const services = useServices();
  useMeta(
    'NOVA Agency | Social media, content, web and branding',
    'NOVA is a digital agency for social media, content, marketing, websites, branding and photography, with a client account to follow every project.'
  );

  return (
    <>
      <Hero />
      <Tape first={tapeOne} second={tapeTwo} />
      <ServiceStage services={services} />
      <Work />
      <Portal />
    </>
  );
};

export default Home;
