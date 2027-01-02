import React from 'react';
import useMeta from '../lib/useMeta';
import { useSite } from '../data/site';
import { aboutPhoto } from '../data/photos';
import PhotoBand from '../components/PhotoBand';
import LitText from '../components/LitText';
import SceneHead from '../components/SceneHead';
import cupsWide from '../assets/scenes/cups.webp';
import cupsSquare from '../assets/scenes/cups-square.webp';

const values = [
  { title: 'Results first', text: 'We agree on what the work has to achieve before we start, and we measure it after.' },
  { title: 'Part of your team', text: 'You talk to the people doing the work, in one thread, from brief to launch.' },
  { title: 'Finished properly', text: 'The small things get the same care as the big ones. Nothing ships half done.' },
  { title: 'Curious by habit', text: 'We try new formats and tools early, and keep the ones that help you.' },
];

const photos = [aboutPhoto];

const About = () => {
  const site = useSite();
  useMeta(
    'About | NOVA Agency',
    'NOVA is a new digital agency covering social, content, marketing, web, brand and photography.'
  );

  return (
    <>
      <SceneHead picture={{ wide: cupsWide, square: cupsSquare }} tone="bg-[#eef0ee] text-black" size="text-[clamp(2.75rem,5.2vw,4.5rem)]" title="Coffee first. Then your launch.">
        Nova is a new agency for brands that want to be noticed.
      </SceneHead>

      <section className="bg-nova-400">
        <div className="shell grid gap-10 py-20 lg:grid-cols-12 lg:py-32">
        <LitText className="text-[clamp(2rem,4.4vw,4.25rem)] !leading-[1.06] lg:col-span-7">
          The idea was simple: help businesses do well online, and make it look good.
        </LitText>
        <div className="space-y-5 text-lg lg:col-span-4 lg:col-start-9">
          <p>Social, content, marketing, web, brand and photography sit in one place, so nothing gets lost between five suppliers.</p>
          <p>We pair creative work with the numbers behind it. You see what we’re doing, why we’re doing it, and how it performs.</p>
        </div>
        </div>
      </section>

      {site.stats.length > 0 && (
        <section className="shell pb-16 lg:pb-28">
          <dl className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {site.stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse">
                <dt className="text-lg">{stat.label}</dt>
                <dd className="display text-6xl">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="bg-black text-white">
        <div className="shell py-20 lg:py-28">
          <h2 className="display text-[clamp(2.5rem,6vw,5.5rem)]">How we work</h2>
          <dl className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:mt-16">
            {values.map((value) => (
              <div key={value.title}>
                <dt className="display text-2xl text-nova-400 sm:text-3xl">{value.title}</dt>
                <dd className="mt-3 max-w-[46ch] text-lg text-neutral-200">{value.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <PhotoBand photos={photos} />

      <section className="shell py-20 lg:py-28">
        <h2 className="display text-[clamp(2.5rem,6vw,5.5rem)]">{site.team.length > 1 ? 'The team' : 'Who you’ll talk to'}</h2>
        <ul className="mt-10 lg:mt-14">
          {site.team.map((member) => (
            <li
              key={member.name}
              className="name-row flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 border-t-2 border-black py-6"
            >
              <h3 className="display text-[clamp(1.9rem,4.6vw,4.25rem)]">{member.name}</h3>
              <p className="text-lg text-neutral-800">{member.role}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
};

export default About;
