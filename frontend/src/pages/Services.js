import React from 'react';
import { Link } from 'react-router-dom';
import useMeta from '../lib/useMeta';
import { useServices } from '../data/services';
import { pictureName } from '../lib/objectName';
import PageHead from '../components/PageHead';
import ServicePicture, { pictureFor } from '../components/ServicePicture';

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
        {services.map((service, i) => (
          // Wide and narrow cards alternate: 7/5, then 5/7.
          <li key={service.slug} className={i % 4 === 0 || i % 4 === 3 ? 'lg:col-span-7' : 'lg:col-span-5'}>
            <Link
              to={`/services/${service.slug}`}
              className={`group flex h-full flex-col ${pictureFor(pictureName(service)).tone}`}
            >
              <div className="picture-fade overflow-clip">
                <ServicePicture
                  slug={pictureName(service)}
                  wideWhen={
                    i % 4 === 0 || i % 4 === 3
                      ? '(min-width: 640px)'
                      : '(min-width: 640px) and (max-width: 1023px)'
                  }
                  eager={i < 2}
                  className="aspect-square w-full object-cover transition-transform duration-700 ease-nova group-hover:scale-[1.05] sm:aspect-[16/10] lg:aspect-auto lg:h-[440px]"
                />
              </div>
              <div className="relative flex grow flex-col justify-between gap-6 p-6 sm:p-8">
                <div>
                  <h2 className="display text-[clamp(2.25rem,3.8vw,3.75rem)]">{service.title}</h2>
                  <p className="mt-3 max-w-[44ch] text-lg">{service.description}</p>
                </div>
                <p className="text-lg font-semibold">{service.price_range}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
};

export default Services;
