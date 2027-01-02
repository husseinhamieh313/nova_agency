import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import useMeta from '../lib/useMeta';
import { useServices } from '../data/services';
import PhotoBand from '../components/PhotoBand';
import { pictureName } from '../lib/objectName';
import { servicePhotos } from '../data/photos';
import SceneHead from '../components/SceneHead';
import ServicePicture, { pictureFor } from '../components/ServicePicture';
import PageHead from '../components/PageHead';

const ServiceDetail = () => {
  const { slug } = useParams();
  const services = useServices();
  const fallback = services.find((s) => s.slug === slug);
  const [result, setResult] = useState({ slug: null, service: null, missing: false });

  useEffect(() => {
    const controller = new AbortController();
    axios
      .get(`/public/services/${encodeURIComponent(slug)}`, { signal: controller.signal })
      .then(({ data }) => setResult({ slug, service: data, missing: false }))
      .catch((error) => {
        if (axios.isCancel(error)) return;
        // Only a real 404 means the service is gone; otherwise keep the last known copy.
        setResult({ slug, service: null, missing: error.response?.status === 404 || !fallback });
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a refreshed list is no reason to ask again
  }, [slug]);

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
  const picture = pictureFor(pictureName(service));
  const others = services.filter((s) => s.slug !== slug).slice(0, 3);

  return (
    <React.Fragment key={slug}>
      <SceneHead picture={picture} tone={picture.tone} title={service.title}>
        {service.description}
      </SceneHead>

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
                <dd className="display mt-1 text-3xl text-nova-400">{service.price_range || 'Ask us'}</dd>
              </div>
              {service.delivery_time && (
                <div>
                  <dt className="text-neutral-300">Delivery</dt>
                  <dd className="mt-1 text-lg font-semibold">{service.delivery_time}</dd>
                </div>
              )}
            </dl>
            <Link to={`/contact?service=${encodeURIComponent(service.title)}`} className="btn btn-green mt-8 w-full">
              Ask about this service
            </Link>
          </div>
        </aside>
      </div>

      <PhotoBand photos={servicePhotos[pictureName(service)]} />

      <section className="shell py-20 lg:py-28">
        <h2 className="display text-3xl sm:text-4xl">Other services</h2>
        <ul className="mt-8 grid gap-8 sm:grid-cols-3">
          {others.map((other) => (
            <li key={other.slug}>
              <Link to={`/services/${other.slug}`} className="group block">
                <div className="overflow-clip">
                  <ServicePicture
                    slug={pictureName(other)}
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
