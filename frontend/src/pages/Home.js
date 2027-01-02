import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap, SplitText, useGSAP, MOTION_OK } from '../lib/gsap';
import useMeta from '../lib/useMeta';
import { defaultServices, usePortfolio, useServices } from '../data/services';
import HeroProps from '../components/HeroProps';
import { Rocket } from '../components/Prop';
import ServicePanels from '../components/ServicePanels';
import Tape from '../components/Tape';
import FlareWord from '../components/FlareWord';
import RevealHeading from '../components/RevealHeading';
import PhotoWall from '../components/PhotoWall';
import WorkReel from '../components/WorkReel';

// Where the middle of the O sits inside its line box, as a share of the height.
const O_CENTRE = 0.416;

const Hero = () => {
  const track = useRef(null);
  const objects = useRef(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const sticky = track.current.querySelector('.hero-sticky');
        const split = SplitText.create('.hero-statement', { type: 'words' });
        const circle = track.current.querySelector('.hero-circle');
        const light = { r: 0 };

        // The black panel opens from inside the O, wherever the O is right now: a
        // disc that only changes transform, so nothing is redrawn while it grows.
        const open = () => {
          const o = track.current.querySelector('[data-letter="O"]').getBoundingClientRect();
          const box = sticky.getBoundingClientRect();
          const x = o.left - box.left + o.width / 2;
          const y = o.top - box.top + o.height * O_CENTRE;
          const reach = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
          const scale = (light.r * reach * 2) / circle.offsetWidth;
          circle.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(4)})`;
          sticky.toggleAttribute('data-covered', light.r >= 1); // nothing behind the panel needs to move or be drawn
          objects.current?.(light.r);
        };

        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: track.current, start: 'top top', end: 'bottom bottom', scrub: true },
          })
          .to(light, { r: 1.02, duration: 1, ease: 'power2.in', onUpdate: open })
          .fromTo(split.words, { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.05 }, 0.85)
          .to({}, { duration: 0.25 });

        return () => {
          split.revert();
          circle.style.transform = '';
          sticky.removeAttribute('data-covered');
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
          <div className="pointer-events-none relative flex grow flex-col justify-end">
            <div className="shell">
              <FlareWord intro rest={1} className="pb-6 pt-8" />
            </div>
            <HeroProps handle={objects} />
          </div>
        </div>

        <div className="hero-burst">
          <div className="hero-circle" aria-hidden="true" />
          <p className="hero-statement display shell relative py-20 text-[clamp(2rem,5.6vw,5.25rem)] !leading-[1.06]">
            Your posts, your photos, your website and your ads should look like they came from the same place. Here, they do.
          </p>
        </div>
      </section>
    </div>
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
        gsap
          .timeline({
            defaults: { ease: 'none', duration: 1 },
            scrollTrigger: {
              trigger: '.portal-track',
              start: 'top 85%',
              end: 'top 30%',
              scrub: true,
              invalidateOnRefresh: true,
              onUpdate: ({ progress }) => setStage(Math.min(3, Math.floor(progress * 3.999))),
            },
          })
          .fromTo('.portal-fill', { scaleX: 0.12 }, { scaleX: 0.94 }, 0)
          .fromTo('.portal-rocket', { x: () => -0.82 * root.current.querySelector('.portal-bar').offsetWidth }, { x: 0 }, 0);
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
          <div className="portal-bar relative h-16 bg-nova-100 sm:h-24" aria-hidden="true">
            <div className="portal-fill h-full origin-left scale-x-[0.94] bg-nova-400" />
            <div className="portal-rocket absolute right-0 top-1/2 will-change-transform">
              <Rocket className="relative -mr-2 h-32 -translate-y-1/2 rotate-90 sm:h-52" />
            </div>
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
  const portfolio = usePortfolio().items;
  const items = useMemo(() => portfolio.slice(0, 4), [portfolio]);
  useMeta(
    'NOVA Agency | Social media, content, web and branding',
    'NOVA is a digital agency for social media, content, marketing, websites, branding and photography, with a client account to follow every project.'
  );

  return (
    <>
      <Hero />
      <Tape first={tapeOne} second={tapeTwo} />
      <ServicePanels services={services} />
      <PhotoWall />
      <WorkReel items={items} />
      <Portal />
    </>
  );
};

export default Home;
