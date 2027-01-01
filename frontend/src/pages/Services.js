import React from 'react';
import { Link } from 'react-router-dom';
import useMeta from '../lib/useMeta';
import { useServices } from '../data/services';
import BlockScene from '../components/BlockScene';
import PageHead from '../components/PageHead';

const Services = () => {
  const services = useServices();
  useMeta(
    'Services and prices | NOVA Agency',
    'Social media management, content creation, digital marketing, web development, brand strategy and photography, with price ranges for each.'
  );

  return (
    <>
      <PageHead title="Pick one service, or hand us all of it.">
        <p>Every service has a price range, so you know where you stand before we talk.</p>
      </PageHead>

      <ul className="shell py-10 lg:py-16">
        {services.map((service) => (
          <li key={service.slug} className="border-b-2 border-black last:border-b-0">
            <Link
              to={`/services/${service.slug}`}
              className="group grid items-center gap-x-10 gap-y-5 py-10 sm:grid-cols-[180px_minmax(0,1fr)] lg:grid-cols-[240px_minmax(0,1fr)_220px] lg:py-12"
            >
              <div className="w-40 bg-nova-200 transition-colors duration-300 group-hover:bg-nova-400 sm:w-auto">
                <BlockScene
                  name={service.slug}
                  className="w-full transition-transform duration-500 ease-nova group-hover:scale-[1.06]"
                />
              </div>
              <div>
                <h2 className="display text-[clamp(2rem,4vw,3.75rem)]">{service.title}</h2>
                <p className="mt-3 max-w-[52ch] text-lg text-neutral-800">{service.description}</p>
              </div>
              <div className="sm:col-start-2 lg:col-start-auto lg:text-right">
                <p className="text-lg font-semibold">{service.price_range}</p>
                <p className="mt-1 underline decoration-2 underline-offset-4">See what’s included</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
};

export default Services;
