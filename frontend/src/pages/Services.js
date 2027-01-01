import React from 'react';
import { Link } from 'react-router-dom';
import useMeta from '../lib/useMeta';
import { useServices } from '../data/services';
import PageHead from '../components/PageHead';
import ServiceObject from '../components/ServiceObject';

// Cards alternate wide and narrow so no two rows match.
const layouts = [
  { span: 'lg:col-span-7', tone: 'bg-nova-400 text-black' },
  { span: 'lg:col-span-5', tone: 'bg-nova-200 text-black' },
  { span: 'lg:col-span-5', tone: 'bg-neutral-200 text-black' },
  { span: 'lg:col-span-7', tone: 'bg-nova-400 text-black' },
  { span: 'lg:col-span-7', tone: 'bg-black text-white' },
  { span: 'lg:col-span-5', tone: 'bg-nova-400 text-black' },
];

const Services = () => {
  const services = useServices();
  useMeta(
    'Services and prices | NOVA Agency',
    'Social media management, content creation, digital marketing, web development, brand strategy and photography, with price ranges for each.'
  );

  return (
    <>
      <PageHead tone="bg-white" title="Pick one service, or hand us all of it.">
        <p>Every service has a price range, so you know where you stand before we talk.</p>
      </PageHead>

      <ul className="shell grid gap-4 pb-16 lg:grid-cols-12 lg:gap-6 lg:pb-28">
        {services.map((service, i) => {
          const { span, tone } = layouts[i % layouts.length];
          return (
            <li key={service.slug} className={span}>
              <Link
                to={`/services/${service.slug}`}
                className={`group relative block h-full min-h-[520px] overflow-clip p-6 sm:p-8 lg:min-h-[600px] ${tone}`}
              >
                <div className="relative z-10">
                  <h2 className="display text-[clamp(2.25rem,4.2vw,4rem)]">{service.title}</h2>
                  <p className="mt-4 max-w-[36ch] text-lg">{service.description}</p>
                  <p className="mt-4 text-lg font-semibold">{service.price_range}</p>
                </div>
                <ServiceObject
                  name={service.slug}
                  className="object-pop absolute -bottom-[7%] -right-[5%] w-[min(80%,420px)]"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
};

export default Services;
