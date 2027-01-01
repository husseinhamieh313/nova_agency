import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import useMeta from '../lib/useMeta';
import { defaultServices } from '../data/services';
import RevealHeading from '../components/RevealHeading';
import ServicePicture, { pictureFor } from '../components/ServicePicture';
import PageHead from '../components/PageHead';

const ServiceDetail = () => {
  const { slug } = useParams();
  const fallback = defaultServices.find((s) => s.slug === slug);
  const [result, setResult] = useState({ slug: null, service: null, missing: false });

  useEffect(() => {
    const controller = new AbortController();
    axios
      .get(`/public/services/${encodeURIComponent(slug)}`, { signal: controller.signal })
      .then(({ data }) => setResult({ slug, service: data, missing: false }))
      .catch((error) => {
        if (axios.isCancel(error)) return;
        // Only a real 404 means the service is gone; otherwise keep the default copy.
        setResult({ slug, service: null, missing: error.response?.status === 404 || !fallback });
      });
    return () => controller.abort();
  }, [slug, fallback]);

  const fresh = result.slug === slug;
  const missing = fresh && result.missing;
  const service = missing ? null : (fresh && result.service) || fallback;

  useMeta(
    `${service?.title || 'Service'} | NOVA Agency`,
    service?.description || 'Services from NOVA Agency.'
  );

  if (missing) {
    return (
      <PageHead title="We don’t offer that one.">
        <p className="mb-6">This service may have been renamed or removed.</p>
        <Link to="/services" className="btn btn-black">
          See all services
        </Link>
      </PageHead>
    );
  }

  if (!service) return <div className="min-h-screen bg-nova-400" role="status" aria-label="Loading service" />;

  const features = Array.isArray(service.features) ? service.features : [];
  const others = defaultServices.filter((s) => s.slug !== slug).slice(0, 3);

  return (
    <React.Fragment key={slug}>
      <header className={`relative overflow-clip pt-16 wide:min-h-[min(100svh,860px)] ${pictureFor(slug).tone}`}>
        <div className="picture-fade wide:absolute wide:inset-0">
          <ServicePicture
            slug={slug}
            wideWhen="(min-width: 768px)"
            eager
            className="aspect-square w-full object-cover md:aspect-[16/10] wide:aspect-auto wide:h-full wide:object-right"
          />
        </div>
        <div className="shell relative flex flex-col justify-center pb-14 pt-8 wide:min-h-[calc(min(100svh,860px)-4rem)]">
          <div className="wide:w-[41%]">
            <RevealHeading as="h1" className="text-[clamp(2.75rem,5.5vw,5.25rem)]">
              {service.title}
            </RevealHeading>
            <p className="mt-6 max-w-[34ch] text-xl">{service.description}</p>
          </div>
        </div>
      </header>

      <div className="shell grid gap-14 py-16 lg:grid-cols-12 lg:py-24">
        <div className="lg:col-span-7">
          <p className="max-w-[58ch] text-xl leading-relaxed sm:text-2xl sm:leading-relaxed">
            {service.long_description || service.description}
          </p>
          {features.length > 0 && (
            <>
              <h2 className="display mt-14 text-3xl sm:text-4xl">What’s included</h2>
              <ul className="mt-6 grid gap-x-10 sm:grid-cols-2">
                {features.map((feature) => (
                  <li key={feature} className="border-b border-black py-4 text-lg font-medium">
                    {feature}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <aside className="lg:col-span-4 lg:col-start-9">
          <div className="bg-black p-8 text-white lg:sticky lg:top-24">
            <dl className="space-y-5">
              <div>
                <dt className="text-neutral-300">Price range</dt>
                <dd className="display mt-1 text-3xl text-nova-400">{service.price_range}</dd>
              </div>
              <div>
                <dt className="text-neutral-300">Delivery</dt>
                <dd className="mt-1 text-lg font-semibold">1 to 4 weeks</dd>
              </div>
              <div>
                <dt className="text-neutral-300">Team on your project</dt>
                <dd className="mt-1 text-lg font-semibold">2 to 5 people</dd>
              </div>
            </dl>
            <Link to={`/contact?service=${encodeURIComponent(service.title)}`} className="btn btn-green mt-8 w-full">
              Ask about this service
            </Link>
          </div>
        </aside>
      </div>

      <section className="shell pb-20 lg:pb-28">
        <h2 className="display text-3xl sm:text-4xl">Other services</h2>
        <ul className="mt-8 grid gap-8 sm:grid-cols-3">
          {others.map((other) => (
            <li key={other.slug}>
              <Link to={`/services/${other.slug}`} className="group block">
                <div className="overflow-clip">
                  <ServicePicture
                    slug={other.slug}
                    className="aspect-square w-full object-cover transition-transform duration-700 ease-nova group-hover:scale-[1.05]"
                  />
                </div>
                <span className="mt-3 block text-lg font-semibold underline-offset-4 group-hover:underline">{other.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </React.Fragment>
  );
};

export default ServiceDetail;
